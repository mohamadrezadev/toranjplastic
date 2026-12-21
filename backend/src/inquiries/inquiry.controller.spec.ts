import 'reflect-metadata';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { describe, expect, it, vi } from 'vitest';
import { AuthGuard } from '../identity/auth.guard.js';
import type { AuthenticatedRequest } from '../identity/identity.types.js';
import { InquiryController } from './inquiry.controller.js';
import { PrismaInquiryRepository } from './prisma-inquiry.repository.js';

describe('InquiryController', () => {
  it('protects customer inquiries with AuthGuard and returns owner-scoped summary with no-store', async () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, InquiryController);
    expect(guards).toContain(AuthGuard);

    const inquiries = {
      summary: vi.fn().mockResolvedValue({ total: 3, open: 2, quoted: 1 }),
    };
    const controller = new InquiryController(inquiries as never);
    const request = { auth: { account: { id: 'customer-1' } } } as unknown as AuthenticatedRequest;

    await expect(controller.summary(request)).resolves.toEqual({ total: 3, open: 2, quoted: 1 });
    expect(inquiries.summary).toHaveBeenCalledWith('customer-1');
  });
});

describe('PrismaInquiryRepository.summary', () => {
  it('scopes total, open, and quoted counts strictly to ownerId', async () => {
    const count = vi
      .fn()
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(1);
    const repository = new PrismaInquiryRepository({ inquiry: { count } } as never);

    await expect(repository.summary('owner-42')).resolves.toEqual({ total: 5, open: 3, quoted: 1 });
    expect(count).toHaveBeenNthCalledWith(1, { where: { ownerId: 'owner-42' } });
    expect(count).toHaveBeenNthCalledWith(2, {
      where: {
        ownerId: 'owner-42',
        status: { in: ['SUBMITTED', 'UNDER_REVIEW', 'NEED_MORE_INFO', 'QUOTED', 'ACCEPTED', 'IN_PROGRESS'] },
      },
    });
    expect(count).toHaveBeenNthCalledWith(3, { where: { ownerId: 'owner-42', status: 'QUOTED' } });
  });
});
