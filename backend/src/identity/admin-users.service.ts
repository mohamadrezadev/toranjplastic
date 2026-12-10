import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import type { AccountStatus, UserRole } from '../generated/prisma/enums.js';
import { recordAuditEvent } from '../audit/audit.js';
import { PrismaService } from '../database/prisma.service.js';
import { capabilitiesForRole } from './capabilities.js';
import type { AdminUsersListQueryDto } from './dto/admin-users.dto.js';
import { StaffService } from './staff.service.js';

const adminUserSelect = {
  id: true,
  mobile: true,
  displayName: true,
  email: true,
  companyName: true,
  role: true,
  status: true,
  version: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

type AdminUserRow = Prisma.UserGetPayload<{ select: typeof adminUserSelect }>;

const roleHistorySelect = {
  id: true,
  previousRole: true,
  nextRole: true,
  resultingVersion: true,
  createdAt: true,
  actor: {
    select: {
      id: true,
      displayName: true,
      role: true,
    },
  },
} satisfies Prisma.UserRoleHistorySelect;

const conflict = (code: string, message: string) => new ConflictException({ code, message });

@Injectable()
export class AdminUsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly staffService: StaffService,
  ) {}

  toAdminUserDto(row: AdminUserRow) {
    return {
      ...row,
      capabilities: capabilitiesForRole(row.role),
    };
  }

  async list(query: AdminUsersListQueryDto) {
    const q = query.q?.trim();
    const altMobile = q && /^09\d*$/.test(q) ? `+98${q.slice(1)}` : undefined;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(q
        ? {
            OR: [
              { mobile: { contains: q, mode: 'insensitive' } },
              ...(altMobile ? [{ mobile: { contains: altMobile, mode: 'insensitive' as const } }] : []),
              { displayName: { contains: q, mode: 'insensitive' } },
              { companyName: { contains: q, mode: 'insensitive' } },
              { email: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rows] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: adminUserSelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      items: rows.map((row) => this.toAdminUserDto(row)),
      page,
      pageSize,
      total,
      pageCount: Math.ceil(total / pageSize),
    };
  }

  async get(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: adminUserSelect,
    });
    if (!user) throw new NotFoundException('کاربر پیدا نشد.');

    const roleHistory = await this.prisma.userRoleHistory.findMany({
      where: { targetUserId: id },
      select: roleHistorySelect,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 50,
    });

    return {
      ...this.toAdminUserDto(user),
      roleHistory,
    };
  }

  async getRoleHistory(id: string) {
    const exists = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('کاربر پیدا نشد.');

    return this.prisma.userRoleHistory.findMany({
      where: { targetUserId: id },
      select: roleHistorySelect,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 50,
    });
  }

  changeRole(id: string, role: UserRole, expectedVersion: number, actorId: string) {
    return this.mutate(id, { role }, expectedVersion, actorId, 'USER_ROLE_CHANGED');
  }

  changeStatus(id: string, status: AccountStatus, expectedVersion: number, actorId: string) {
    return this.mutate(id, { status }, expectedVersion, actorId, 'USER_STATUS_CHANGED');
  }

  private async mutate(
    id: string,
    change: { role?: UserRole; status?: AccountStatus },
    expectedVersion: number,
    actorId: string,
    action: string,
  ) {
    if (id === actorId) {
      throw new ForbiddenException({
        code: 'USER_SELF_CHANGE_FORBIDDEN',
        message: 'تغییر نقش یا وضعیت حساب جاری مجاز نیست.',
      });
    }

    const { previous, updated } = await this.prisma.$transaction(async (transaction) => {
      await transaction.$executeRawUnsafe('SELECT pg_advisory_xact_lock($1)', 20261015);
      const current = await transaction.user.findUnique({
        where: { id },
        select: adminUserSelect,
      });
      if (!current) throw new NotFoundException('کاربر پیدا نشد.');
      if (current.version !== expectedVersion) {
        throw conflict('USER_VERSION_CONFLICT', 'اطلاعات این کاربر تغییر کرده است.');
      }

      if (change.role && current.role === change.role) {
        throw new BadRequestException({
          code: 'USER_ROLE_UNCHANGED',
          message: 'نقش انتخاب‌شده با نقش فعلی کاربر یکسان است.',
        });
      }
      if (change.status && current.status === change.status) {
        throw new BadRequestException({
          code: 'USER_STATUS_UNCHANGED',
          message: 'وضعیت انتخاب‌شده با وضعیت فعلی کاربر یکسان است.',
        });
      }

      const removesActiveAdmin =
        current.role === 'ADMIN' &&
        current.status === 'ACTIVE' &&
        ((change.role !== undefined && change.role !== 'ADMIN') ||
          (change.status !== undefined && change.status !== 'ACTIVE'));

      if (
        removesActiveAdmin &&
        (await transaction.user.count({ where: { role: 'ADMIN', status: 'ACTIVE' } })) <= 1
      ) {
        throw conflict(
          'USER_LAST_ADMIN_CONFLICT',
          'آخرین مدیر فعال را نمی‌توان غیرفعال یا تنزل داد.',
        );
      }

      const updatedCount = await transaction.user.updateMany({
        where: { id, version: expectedVersion },
        data: { ...change, version: { increment: 1 } },
      });
      if (updatedCount.count !== 1) {
        throw conflict('USER_VERSION_CONFLICT', 'اطلاعات این کاربر تغییر کرده است.');
      }

      await transaction.authSession.updateMany({
        where: { userId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      });

      const row = await transaction.user.findUniqueOrThrow({
        where: { id },
        select: adminUserSelect,
      });

      if (change.role) {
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

      return { previous: current, updated: row };
    });

    if (
      previous.role === 'ADMIN' ||
      previous.role === 'OPERATOR' ||
      updated.role === 'ADMIN' ||
      updated.role === 'OPERATOR'
    ) {
      await this.staffService.syncStrapiRoleBestEffort({
        mobile: updated.mobile,
        email: updated.email,
        displayName: updated.displayName,
        role: updated.role,
        status: updated.status,
      });
    }

    return this.toAdminUserDto(updated);
  }
}
