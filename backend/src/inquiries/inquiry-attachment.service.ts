import { BadRequestException, Inject, Injectable, NotFoundException, Optional } from '@nestjs/common';
import Busboy from 'busboy';
import type { Request } from 'express';
import { randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';
import type { AppEnvironment } from '../config/environment.js';
import { PrismaService } from '../database/prisma.service.js';
import { MEDIA_CONFIG } from '../media/media.tokens.js';
import { MEDIA_STORAGE, type MediaStorage } from '../media/storage/media-storage.js';
import type { InquiryAttachmentItem } from './inquiry.types.js';

const MAX_ATTACHMENTS_PER_INQUIRY = 5;
const HARD_MAX_BYTES = 10 * 1024 * 1024;

export interface DetectedAttachmentType {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  ext: 'jpg' | 'png' | 'webp' | 'pdf';
}

export function detectAllowedAttachmentType(header: Buffer): DetectedAttachmentType | null {
  if (header.length >= 3 && header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  if (
    header.length >= 8 &&
    header[0] === 0x89 &&
    header[1] === 0x50 &&
    header[2] === 0x4e &&
    header[3] === 0x47 &&
    header[4] === 0x0d &&
    header[5] === 0x0a &&
    header[6] === 0x1a &&
    header[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  if (
    header.length >= 12 &&
    header.subarray(0, 4).toString('ascii') === 'RIFF' &&
    header.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: 'webp' };
  }
  if (header.length >= 5 && header.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { mimeType: 'application/pdf', ext: 'pdf' };
  }
  return null;
}

export function sanitizeAttachmentFilename(raw: string | undefined, ext: string): string {
  const base = (raw ?? '')
    .replace(/[/\\]/g, '_')
    .replace(/[\x00-\x1f\x7f<>:"|?*]/g, '')
    .trim()
    .slice(0, 160);
  if (!base) return `attachment.${ext}`;
  return base.toLowerCase().endsWith(`.${ext}`) ? base : `${base}.${ext}`;
}

async function readMagicHeader(stream: Readable, maxBytes = 16): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of stream) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    const remaining = maxBytes - total;
    if (remaining > 0) {
      chunks.push(buf.subarray(0, remaining));
      total += Math.min(buf.length, remaining);
    }
    if (total >= maxBytes) {
      stream.destroy();
      break;
    }
  }
  return Buffer.concat(chunks);
}

function parseSingleAttachment(request: Request, maxBytes: number): Promise<{ stream: Readable; filename: string }> {
  return new Promise((resolve, reject) => {
    let seen = false;
    let settled = false;
    const fail = (err: Error) => {
      if (!settled) {
        settled = true;
        reject(err);
      }
    };
    let parser: ReturnType<typeof Busboy>;
    try {
      parser = Busboy({
        headers: request.headers,
        limits: { files: 1, fields: 4, parts: 5, fileSize: maxBytes },
      });
    } catch {
      fail(new BadRequestException('فرمت ارسال فایل نامعتبر است.'));
      return;
    }
    parser.on('file', (fieldName, stream, info) => {
      if (fieldName !== 'file' || seen) {
        stream.resume();
        fail(new BadRequestException('فقط ارسال یک فایل با نام file مجاز است.'));
        return;
      }
      seen = true;
      stream.once('limit', () =>
        stream.destroy(Object.assign(new Error('ATTACHMENT_TOO_LARGE'), { code: 'ATTACHMENT_TOO_LARGE' })),
      );
      settled = true;
      resolve({ stream, filename: info.filename || '' });
    });
    parser.once('filesLimit', () => fail(new BadRequestException('حداکثر یک فایل در هر درخواست مجاز است.')));
    parser.once('error', () => fail(new BadRequestException('خطا در خواندن فایل ارسالی.')));
    parser.once('finish', () => {
      if (!seen) fail(new BadRequestException('فایلی برای بارگذاری ارسال نشده است.'));
    });
    request.pipe(parser);
  });
}

@Injectable()
export class InquiryAttachmentService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() @Inject(MEDIA_STORAGE) private readonly storage?: MediaStorage,
    @Optional() @Inject(MEDIA_CONFIG) private readonly config?: AppEnvironment['media'],
  ) {}

  private maxBytes(): number {
    return Math.min(this.config?.maxUploadBytes ?? HARD_MAX_BYTES, HARD_MAX_BYTES);
  }

  async uploadForOwner(ownerId: string, inquiryId: string, request: Request): Promise<InquiryAttachmentItem> {
    if (!this.storage) {
      throw new BadRequestException('سرویس ذخیره‌سازی فایل پیکربندی نشده است.');
    }
    const inquiry = await this.prisma.inquiry.findFirst({
      where: { id: inquiryId, ownerId },
      select: { id: true, _count: { select: { attachments: true } } },
    });
    if (!inquiry) {
      throw new NotFoundException('درخواست پیدا نشد.');
    }
    if (inquiry._count.attachments >= MAX_ATTACHMENTS_PER_INQUIRY) {
      throw new BadRequestException(`حداکثر ${MAX_ATTACHMENTS_PER_INQUIRY} فایل پیوست برای هر درخواست مجاز است.`);
    }

    const { stream, filename } = await parseSingleAttachment(request, this.maxBytes());
    let temp: { key: string; bytesWritten: number; checksumSha256: string };
    try {
      temp = await this.storage.put(stream);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'ATTACHMENT_TOO_LARGE') {
        throw new BadRequestException('حجم فایل بیش از حد مجاز (۱۰ مگابایت) است.');
      }
      throw new BadRequestException('ذخیره‌سازی فایل انجام نشد.');
    }

    if (temp.bytesWritten <= 0) {
      await this.storage.delete(temp.key).catch(() => undefined);
      throw new BadRequestException('فایل ارسالی خالی است.');
    }

    let detected: DetectedAttachmentType | null = null;
    try {
      const headerStream = await this.storage.open(temp.key);
      const header = await readMagicHeader(headerStream);
      detected = detectAllowedAttachmentType(header);
    } catch {
      await this.storage.delete(temp.key).catch(() => undefined);
      throw new BadRequestException('امکان بررسی نوع فایل وجود ندارد.');
    }

    if (!detected) {
      await this.storage.delete(temp.key).catch(() => undefined);
      throw new BadRequestException('فقط فایل‌های تصویری (JPG، PNG، WebP) یا PDF مجاز هستند.');
    }

    const id = randomUUID().replace(/-/g, '');
    const storageKey = `inquiries/${inquiry.id}/${id}.${detected.ext}`;
    const originalName = sanitizeAttachmentFilename(filename, detected.ext);

    try {
      await this.storage.finalize(temp.key, storageKey);
    } catch {
      await this.storage.delete(temp.key).catch(() => undefined);
      throw new BadRequestException('ذخیره‌سازی نهایی فایل انجام نشد.');
    }

    const created = await this.prisma.inquiryAttachment.create({
      data: {
        inquiryId: inquiry.id,
        uploadedById: ownerId,
        originalName,
        mimeType: detected.mimeType,
        sizeBytes: temp.bytesWritten,
        storageKey,
        checksumSha256: temp.checksumSha256,
      },
      select: { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true },
    });

    return {
      id: created.id,
      originalName: created.originalName,
      mimeType: created.mimeType,
      sizeBytes: created.sizeBytes,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async openForOwner(ownerId: string, inquiryId: string, attachmentId: string) {
    if (!this.storage) throw new NotFoundException('فایل پیدا نشد.');
    const row = await this.prisma.inquiryAttachment.findFirst({
      where: { id: attachmentId, inquiryId, inquiry: { ownerId } },
      select: { storageKey: true, mimeType: true, originalName: true, sizeBytes: true },
    });
    if (!row) throw new NotFoundException('فایل پیدا نشد.');
    return {
      stream: await this.storage.open(row.storageKey),
      mimeType: row.mimeType,
      originalName: row.originalName,
      sizeBytes: row.sizeBytes,
    };
  }

  async openForAdmin(inquiryId: string, attachmentId: string) {
    if (!this.storage) throw new NotFoundException('فایل پیدا نشد.');
    const row = await this.prisma.inquiryAttachment.findFirst({
      where: { id: attachmentId, inquiryId },
      select: { storageKey: true, mimeType: true, originalName: true, sizeBytes: true },
    });
    if (!row) throw new NotFoundException('فایل پیدا نشد.');
    return {
      stream: await this.storage.open(row.storageKey),
      mimeType: row.mimeType,
      originalName: row.originalName,
      sizeBytes: row.sizeBytes,
    };
  }
}
