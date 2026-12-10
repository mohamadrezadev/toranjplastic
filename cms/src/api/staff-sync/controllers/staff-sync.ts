import { timingSafeEqual } from 'node:crypto';

interface StaffSyncBody {
  email?: string;
  displayName?: string;
  password?: string;
  role?: 'ADMIN' | 'OPERATOR' | 'SALES' | 'CUSTOMER';
  status?: 'ACTIVE' | 'DISABLED' | 'SUSPENDED';
}

function constantTimeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

const roleCodeMap: Record<string, string> = {
  ADMIN: 'strapi-super-admin',
  OPERATOR: 'strapi-editor',
};

export default {
  async sync(ctx: any) {
    const expectedSecret = process.env.STRAPI_SYNC_SECRET || process.env.STRAPI_REVALIDATE_SECRET || '';
    const providedSecret = String(ctx.request.headers['x-internal-secret'] || '');
    if (!expectedSecret || !constantTimeEquals(providedSecret, expectedSecret)) {
      ctx.status = 401;
      ctx.body = { error: 'Unauthorized' };
      return;
    }

    const body = (ctx.request.body || {}) as StaffSyncBody;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const displayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
    const roleCode = body.role ? roleCodeMap[body.role] : undefined;

    if (!email || !email.includes('@')) {
      ctx.status = 400;
      ctx.body = { error: 'Valid email is required' };
      return;
    }

    const existing = await strapi.db.query('admin::user').findOne({ where: { email } });

    if (!roleCode || body.status === 'DISABLED' || body.status === 'SUSPENDED') {
      if (existing) {
        await strapi.db.query('admin::user').update({
          where: { id: existing.id },
          data: { isActive: false, blocked: true },
        });
      }
      ctx.body = { ok: true, synced: Boolean(existing), active: false };
      return;
    }

    const targetRole = await strapi.db.query('admin::role').findOne({ where: { code: roleCode } });
    if (!targetRole) {
      ctx.status = 500;
      ctx.body = { error: `Strapi admin role ${roleCode} not found` };
      return;
    }

    const isActive = true;
    const data: Record<string, unknown> = {
      email,
      firstname: displayName || email.split('@')[0],
      lastname: 'ترنج',
      isActive,
      blocked: false,
      roles: [targetRole.id],
    };

    if (typeof body.password === 'string' && body.password.length >= 8) {
      data.password = await strapi.service('admin::auth').hashPassword(body.password);
    }

    if (existing) {
      await strapi.db.query('admin::user').update({
        where: { id: existing.id },
        data,
      });
    } else {
      if (!data.password) {
        ctx.status = 400;
        ctx.body = { error: 'Password is required to create Strapi admin user' };
        return;
      }
      await strapi.db.query('admin::user').create({
        data: {
          ...data,
          username: email.split('@')[0],
        },
      });
    }

    ctx.body = { ok: true, synced: true, active: isActive, email, roleCode };
  },
};
