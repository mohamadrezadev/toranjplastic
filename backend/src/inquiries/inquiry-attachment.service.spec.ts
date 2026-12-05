import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import {
  InquiryAttachmentService,
  detectAllowedAttachmentType,
  sanitizeAttachmentFilename,
} from './inquiry-attachment.service.js';

describe('InquiryAttachmentService security boundaries', () => {
  it('validates allowed magic bytes and rejects spoofed or executable files', () => {
    expect(detectAllowedAttachmentType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toEqual({
      mimeType: 'image/jpeg',
      ext: 'jpg',
    });
    expect(
      detectAllowedAttachmentType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    ).toEqual({ mimeType: 'image/png', ext: 'png' });
    expect(detectAllowedAttachmentType(Buffer.from('RIFFxxxxWEBP'))).toEqual({
      mimeType: 'image/webp',
      ext: 'webp',
    });
    expect(detectAllowedAttachmentType(Buffer.from('%PDF-1.7\n'))).toEqual({
      mimeType: 'application/pdf',
      ext: 'pdf',
    });
    expect(detectAllowedAttachmentType(Buffer.from('<html><script>alert(1)</script></html>'))).toBeNull();
    expect(detectAllowedAttachmentType(Buffer.from('MZ\x90\x00'))).toBeNull();
  });

  it('sanitizes filenames against path traversal and control characters', () => {
    expect(sanitizeAttachmentFilename('../../etc/passwd', 'pdf')).toBe('.._.._etc_passwd.pdf');
    expect(sanitizeAttachmentFilename('part-drawing.png', 'png')).toBe('part-drawing.png');
    expect(sanitizeAttachmentFilename('', 'jpg')).toBe('attachment.jpg');
  });

  it('rejects non-owner upload and download with NotFoundException (IDOR protection)', async () => {
    const prisma = {
      inquiry: { findFirst: vi.fn().mockResolvedValue(null) },
      inquiryAttachment: { findFirst: vi.fn().mockResolvedValue(null) },
    };
    const storage = { put: vi.fn(), open: vi.fn(), finalize: vi.fn(), delete: vi.fn() };
    const service = new InquiryAttachmentService(prisma as never, storage as never);

    await expect(service.uploadForOwner('other-user', 'inq-1', {} as never)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.openForOwner('other-user', 'inq-1', 'att-1')).rejects.toBeInstanceOf(NotFoundException);
    expect(storage.put).not.toHaveBeenCalled();
    expect(storage.open).not.toHaveBeenCalled();
  });
});
