import { BadGatewayException, ConflictException, ForbiddenException, HttpException, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import type { AccountStatus, UserRole } from '../generated/prisma/enums.js';
import type { Prisma } from '../generated/prisma/client.js';
import { recordAuditEvent } from '../audit/audit.js';
import { PrismaService } from '../database/prisma.service.js';
import { hashPassword, normalizeIranianMobile } from './identity.security.js';
import type { CreateStaffDto, StaffListQueryDto, SyncStaffStrapiDto } from './dto/staff.dto.js';

const staffRoles = ['ADMIN', 'SALES', 'OPERATOR'] as const;
const staffSelect = {
  id: true, mobile: true, email: true, displayName: true, role: true, status: true, version: true,
  createdAt: true, updatedAt: true, lastLoginAt: true,
} satisfies Prisma.UserSelect;

function fallbackStaffEmail(mobile: string): string {
  return `${mobile.replace(/[^0-9]/g, '')}@staff.toranjplastic.ir`;
}

const conflict = (code: string, message: string) => new ConflictException({ code, message });

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: StaffListQueryDto) {
    const where: Prisma.UserWhereInput = {
      role: query.role ?? { in: [...staffRoles] },
      ...(query.status ? { status: query.status } : {}),
    };
    const [total, items] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({ where, select: staffSelect, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (query.page - 1) * query.pageSize, take: query.pageSize }),
    ]);
    return { items, page: query.page, pageSize: query.pageSize, total, pageCount: Math.ceil(total / query.pageSize) };
  }

  listInquiryAssignees() {
    return this.prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'SALES'] }, status: 'ACTIVE' },
      orderBy: [{ displayName: 'asc' }, { id: 'asc' }],
      select: { id: true, displayName: true, mobile: true },
    });
  }

  async get(id: string) {
    const item = await this.prisma.user.findFirst({ where: { id, role: { in: [...staffRoles] } }, select: staffSelect });
    if (!item) throw new NotFoundException('کارمند پیدا نشد.');
    return item;
  }

  async create(input: CreateStaffDto, actorId: string) {
    const mobile = normalizeIranianMobile(input.mobile);
    const email = input.email?.trim().toLowerCase() || undefined;
    const passwordHash = await hashPassword(input.password);
    try {
      const created = await this.prisma.$transaction(async (transaction) => {
        const user = await transaction.user.create({
          data: { mobile, ...(email ? { email } : {}), displayName: input.displayName.trim(), role: input.role, status: 'ACTIVE', password: { create: { passwordHash } } },
          select: staffSelect,
        });
        await recordAuditEvent(transaction, 'STAFF_CREATED', actorId, { targetUserId: user.id, role: user.role, version: user.version });
        return user;
      });
      if (created.role === 'ADMIN' || created.role === 'OPERATOR') {
        await this.syncStrapiStaff({
          email: created.email ?? fallbackStaffEmail(created.mobile),
          displayName: created.displayName,
          password: input.password,
          role: created.role,
          status: created.status,
        });
      }
      return created;
    } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') throw conflict('STAFF_ACCOUNT_CONFLICT', 'امکان ایجاد حساب با اطلاعات واردشده وجود ندارد.');
      throw error;
    }
  }

  changeRole(id: string, role: UserRole, expectedVersion: number, actorId: string) {
    return this.mutate(id, { role }, expectedVersion, actorId, 'STAFF_ROLE_CHANGED');
  }

  changeStatus(id: string, status: AccountStatus, expectedVersion: number, actorId: string) {
    return this.mutate(id, { status }, expectedVersion, actorId, 'STAFF_STATUS_CHANGED');
  }

  async syncStrapiAccount(id: string, input: SyncStaffStrapiDto, actorId: string) {
    const email = input.email.trim().toLowerCase();
    try {
      const updated = await this.prisma.$transaction(async (transaction) => {
        const current = await transaction.user.findUnique({ where: { id }, select: staffSelect });
        if (!current || current.role === 'CUSTOMER') throw new NotFoundException('کارمند پیدا نشد.');
        if (current.version !== input.expectedVersion) throw conflict('STAFF_VERSION_CONFLICT', 'اطلاعات این کارمند تغییر کرده است.');
        const updatedCount = await transaction.user.updateMany({
          where: { id, version: input.expectedVersion },
          data: { email, version: { increment: 1 } },
        });
        if (updatedCount.count !== 1) throw conflict('STAFF_VERSION_CONFLICT', 'اطلاعات این کارمند تغییر کرده است.');
        const row = await transaction.user.findUniqueOrThrow({ where: { id }, select: staffSelect });
        await recordAuditEvent(transaction, 'STAFF_STRAPI_SYNCED', actorId, { targetUserId: id, version: row.version });
        return row;
      });
      await this.syncStrapiStaff({
        email,
        displayName: updated.displayName,
        ...(input.password ? { password: input.password } : {}),
        role: updated.role,
        status: updated.status,
      }, true);
      return updated;
    } catch (error) {
      if (typeof error === 'object' && error && 'code' in error && error.code === 'P2002') {
        throw conflict('STAFF_ACCOUNT_CONFLICT', 'امکان ثبت این ایمیل وجود ندارد.');
      }
      throw error;
    }
  }

  private async mutate(id: string, change: { role?: UserRole; status?: AccountStatus }, expectedVersion: number, actorId: string, action: string) {
    if (id === actorId) throw new ForbiddenException({ code: 'STAFF_SELF_CHANGE_FORBIDDEN', message: 'تغییر نقش یا وضعیت حساب جاری مجاز نیست.' });
    const updated = await this.prisma.$transaction(async (transaction) => {
      await transaction.$executeRawUnsafe('SELECT pg_advisory_xact_lock($1)', 20261015);
      const current = await transaction.user.findUnique({ where: { id }, select: staffSelect });
      if (!current || current.role === 'CUSTOMER') throw new NotFoundException('کارمند پیدا نشد.');
      if (current.version !== expectedVersion) throw conflict('STAFF_VERSION_CONFLICT', 'اطلاعات این کارمند تغییر کرده است.');
      const removesActiveAdmin = current.role === 'ADMIN' && current.status === 'ACTIVE' && (change.role && change.role !== 'ADMIN' || change.status && change.status !== 'ACTIVE');
      if (removesActiveAdmin && await transaction.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } }) <= 1) {
        throw conflict('STAFF_LAST_ADMIN_CONFLICT', 'آخرین مدیر فعال را نمی‌توان غیرفعال یا تنزل داد.');
      }
      const updatedCount = await transaction.user.updateMany({ where: { id, version: expectedVersion }, data: { ...change, version: { increment: 1 } } });
      if (updatedCount.count !== 1) throw conflict('STAFF_VERSION_CONFLICT', 'اطلاعات این کارمند تغییر کرده است.');
      await transaction.authSession.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } });
      const row = await transaction.user.findUniqueOrThrow({ where: { id }, select: staffSelect });
      if (change.role && current.role !== row.role) {
        await transaction.userRoleHistory.create({
          data: {
            targetUserId: id,
            actorId,
            previousRole: current.role,
            nextRole: row.role,
            resultingVersion: row.version,
          },
        });
      }
      await recordAuditEvent(transaction, action, actorId, {
        targetUserId: id,
        ...(change.role ? { previousRole: current.role, nextRole: row.role } : {}),
        ...(change.status ? { previousStatus: current.status, nextStatus: row.status } : {}),
        version: row.version,
      });
      return row;
    });
    await this.syncStrapiStaff({
      email: updated.email ?? fallbackStaffEmail(updated.mobile),
      displayName: updated.displayName,
      role: updated.role,
      status: updated.status,
    });
    return updated;
  }

  /** Synchronizes role/status changes to Strapi CMS without blocking user management when CMS is unconfigured or offline. */
  syncStrapiRoleBestEffort(user: {
    mobile: string;
    email: string | null;
    displayName: string;
    role: UserRole;
    status: AccountStatus;
  }): Promise<void> {
    return this.syncStrapiStaff({
      email: user.email ?? fallbackStaffEmail(user.mobile),
      displayName: user.displayName,
      role: user.role,
      status: user.status,
    });
  }

  private async syncStrapiStaff(payload: {
    email: string;
    displayName: string;
    password?: string;
    role: UserRole;
    status: AccountStatus;
  }, strict = false): Promise<void> {
    const strapiUrl = process.env.STRAPI_API_URL?.trim().replace(/\/+$/, '');
    const secret = process.env.STRAPI_SYNC_SECRET || process.env.STRAPI_REVALIDATE_SECRET;
    if (!strapiUrl || !secret) {
      if (strict) {
        throw new ServiceUnavailableException({
          code: 'STRAPI_SYNC_NOT_CONFIGURED',
          message: 'تنظیمات اتصال به Strapi (STRAPI_API_URL / STRAPI_SYNC_SECRET) کامل نیست.',
        });
      }
      return;
    }
    try {
      const response = await fetch(`${strapiUrl}/api/staff-sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-internal-secret': secret,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        const body = await response.text().catch(() => '');
        process.stderr.write(`Strapi staff sync failed (${response.status}): ${body.slice(0, 200)}\n`);
        if (strict) {
          throw new BadGatewayException({
            code: 'STRAPI_SYNC_FAILED',
            message: 'همگام‌سازی با Strapi ناموفق بود.',
          });
        }
      }
    } catch (error) {
      if (error instanceof HttpException) throw error;
      const message = error instanceof Error ? error.message : String(error);
      process.stderr.write(`Strapi staff sync warning: ${message}\n`);
      if (strict) {
        throw new BadGatewayException({
          code: 'STRAPI_SYNC_FAILED',
          message: 'اتصال به Strapi برقرار نشد.',
        });
      }
    }
  }
}
