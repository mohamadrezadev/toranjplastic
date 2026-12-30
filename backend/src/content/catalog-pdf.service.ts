import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import type { PublicProduct } from './content.types.js';

const regularFontPath = fileURLToPath(
  new URL(
    '../../node_modules/vazirmatn/fonts/ttf/Vazirmatn-Regular.ttf',
    import.meta.url,
  ),
);
const boldFontPath = fileURLToPath(
  new URL(
    '../../node_modules/vazirmatn/fonts/ttf/Vazirmatn-Bold.ttf',
    import.meta.url,
  ),
);

const TORANJ_DOTS: ReadonlyArray<readonly [number, number, number]> = [
  [92.25, 32.88, 3.04],
  [107.75, 32.88, 2.82],
  [123.25, 32.88, 2.32],
  [53.5, 46.31, 2.18],
  [69, 46.31, 3.49],
  [84.5, 46.31, 4.3],
  [100, 46.31, 4.29],
  [115.5, 46.31, 4.11],
  [131, 46.31, 3.67],
  [45.75, 59.73, 2.88],
  [61.25, 59.73, 4.4],
  [76.75, 59.73, 5.43],
  [92.25, 59.73, 5.61],
  [107.75, 59.73, 5.49],
  [123.25, 59.73, 5.45],
  [138.75, 59.73, 4.08],
  [154.25, 59.73, 3.12],
  [38, 73.15, 2.9],
  [53.5, 73.15, 4.33],
  [69, 73.15, 5.29],
  [84.5, 73.15, 6.1],
  [100, 73.15, 6.79],
  [115.5, 73.15, 6],
  [131, 73.15, 5.62],
  [146.5, 73.15, 4.61],
  [162, 73.15, 2.93],
  [45.75, 86.58, 4.09],
  [61.25, 86.58, 5.35],
  [76.75, 86.58, 6.68],
  [92.25, 86.58, 7.15],
  [107.75, 86.58, 7.05],
  [123.25, 86.58, 6.6],
  [138.75, 86.58, 5.53],
  [154.25, 86.58, 4.22],
  [169.75, 86.58, 2.4],
  [38, 100, 3.58],
  [53.5, 100, 5.19],
  [69, 100, 6.28],
  [84.5, 100, 7.56],
  [100, 100, 8.32],
  [115.5, 100, 7.02],
  [131, 100, 6.64],
  [146.5, 100, 4.89],
  [162, 100, 3.67],
  [45.75, 113.42, 4.33],
  [61.25, 113.42, 5.23],
  [76.75, 113.42, 6.67],
  [92.25, 113.42, 7.46],
  [107.75, 113.42, 7.29],
  [123.25, 113.42, 6.84],
  [138.75, 113.42, 5.43],
  [154.25, 113.42, 4.44],
  [169.75, 113.42, 2.34],
  [38, 126.85, 2.97],
  [53.5, 126.85, 4.73],
  [69, 126.85, 5.87],
  [84.5, 126.85, 6.24],
  [100, 126.85, 6.66],
  [115.5, 126.85, 5.9],
  [131, 126.85, 5.7],
  [146.5, 126.85, 4.62],
  [162, 126.85, 3.17],
  [45.75, 140.27, 3.1],
  [61.25, 140.27, 4.21],
  [76.75, 140.27, 5.06],
  [92.25, 140.27, 5.68],
  [107.75, 140.27, 5.22],
  [123.25, 140.27, 5.11],
  [138.75, 140.27, 4.15],
  [154.25, 140.27, 2.84],
  [53.5, 153.69, 2.18],
  [69, 153.69, 3.53],
  [84.5, 153.69, 4.19],
  [100, 153.69, 4.47],
  [115.5, 153.69, 4.54],
  [131, 153.69, 3.51],
  [146.5, 153.69, 2.29],
  [76.75, 167.12, 2.42],
  [92.25, 167.12, 3.12],
  [107.75, 167.12, 2.9],
  [123.25, 167.12, 2.28],
];

const COLORS = {
  brand: '#244146',
  brandSoft: '#e6efed',
  accentSoft: '#edf3f2',
  paperWarm: '#fcfaf6',
  line: '#dcd6ca',
  lineSoft: '#ebe6dc',
  ink: '#1f2c2d',
  muted: '#5a6666',
  white: '#ffffff',
} as const;

const HAS_ARABIC_RE = /[\u0600-\u06FF]/;
const LTR_RUN_RE =
  /[A-Za-z0-9\u06F0-\u06F9\u0660-\u0669][A-Za-z0-9\u06F0-\u06F9\u0660-\u0669.,:/\-_+%@#&]*/g;
const MIRROR_CHARS: Record<string, string> = {
  '(': ')',
  ')': '(',
  '[': ']',
  ']': '[',
  '{': '}',
  '}': '{',
  '«': '»',
  '»': '«',
};

function rtlText(text: string): string {
  if (!HAS_ARABIC_RE.test(text)) return text;
  const mirrored = text.replace(/[()[\]{}«»]/g, (ch) => MIRROR_CHARS[ch] ?? ch);
  return mirrored.replace(LTR_RUN_RE, (run) => [...run].reverse().join(''));
}

const PDF_TEXT_FEATURES: PDFKit.Mixins.TextOptions['features'] = [];

function drawText(
  doc: PDFKit.PDFDocument,
  text: string,
  x: number,
  y: number,
  options: PDFKit.Mixins.TextOptions = {},
): PDFKit.PDFDocument {
  return doc.text(rtlText(text), x, y, {
    features: PDF_TEXT_FEATURES,
    ...options,
  });
}

function measureTextHeight(
  doc: PDFKit.PDFDocument,
  text: string,
  options: PDFKit.Mixins.TextOptions = {},
): number {
  return doc.heightOfString(rtlText(text), {
    features: PDF_TEXT_FEATURES,
    ...options,
  });
}

function jalaliDate(date: Date): string {
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

function drawToranjSymbol(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  const scale = size / 200;
  doc.save();
  doc.fillColor(color);
  for (const [cx, cy, r] of TORANJ_DOTS) {
    doc.circle(x + cx * scale, y + cy * scale, r * scale).fill();
  }
  doc.restore();
}

export interface CatalogPdfOptions {
  categoryName?: string | null;
  generatedAt?: Date;
}

const IMAGE_FETCH_TIMEOUT_MS = 8000;
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const THUMB_SIZE = 82;

async function fetchImageBuffer(targetUrl: string): Promise<Buffer | null> {
  try {
    const response = await fetch(targetUrl, {
      signal: AbortSignal.timeout(IMAGE_FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      return null;
    }
    return await sharp(Buffer.from(arrayBuffer))
      .resize(240, 240, { fit: 'cover' })
      .jpeg({ quality: 84 })
      .toBuffer();
  } catch {
    return null;
  }
}

async function loadProductThumbnail(url: string | undefined): Promise<Buffer | null> {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith('/api/v1/media/public/')) {
      const port = process.env.BACKEND_PORT ?? process.env.PORT ?? '3001';
      const localUrl = `http://127.0.0.1:${port}${parsed.pathname}`;
      const localResult = await fetchImageBuffer(localUrl);
      if (localResult) return localResult;
    }
  } catch {
    // Fall through to remote fetch
  }
  return fetchImageBuffer(url);
}

@Injectable()
export class CatalogPdfService {
  async render(
    products: readonly PublicProduct[],
    options: CatalogPdfOptions = {},
  ): Promise<Buffer> {
    const thumbnails: Array<Buffer | null> = [];
    for (let i = 0; i < products.length; i += 4) {
      const batch = products.slice(i, i + 4);
      const batchThumbs = await Promise.all(
        batch.map((product) => loadProductThumbnail(product.images[0]?.url)),
      );
      thumbnails.push(...batchThumbs);
    }

    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 40, bottom: 20, left: 40, right: 40 },
      bufferPages: true,
      info: {
        Title: 'کاتالوگ محصولات پلاسکو ترنج پلاستیک',
        Author: 'ترنج پلاستیک',
        Subject: 'کاتالوگ معرفی محصولات پلاستیکی و لوازم آشپزخانه (بدون قیمت — فروش عمده)',
      },
    });

    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    const finished = new Promise<Buffer>((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
    });

    doc.registerFont('Vazirmatn', regularFontPath);
    doc.registerFont('Vazirmatn-Bold', boldFontPath);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = 40;
    const contentWidth = pageWidth - margin * 2;
    const bottomLimit = pageHeight - 54;
    const generatedAt = options.generatedAt ?? new Date();

    // Top brand header
    const headerHeight = 84;
    doc.save();
    doc
      .roundedRect(margin, margin, contentWidth, headerHeight, 8)
      .fill(COLORS.brand);
    doc.restore();

    drawToranjSymbol(doc, pageWidth - margin - 66, margin + 12, 58, COLORS.white);

    const titleText = options.categoryName
      ? `کاتالوگ محصولات ترنج پلاستیک — ${options.categoryName}`
      : 'کاتالوگ محصولات پلاسکو ترنج پلاستیک';

    doc.font('Vazirmatn-Bold').fontSize(15).fillColor(COLORS.white);
    drawText(doc, titleText, margin + 16, margin + 16, {
      width: contentWidth - 96,
      align: 'right',
    });

    doc.font('Vazirmatn').fontSize(9.5).fillColor(COLORS.brandSoft);
    drawText(
      doc,
      'فروش عمده مستقیم از کارخانه • ویژه بنکداران و پخش‌کننده‌ها',
      margin + 16,
      margin + 42,
      { width: contentWidth - 96, align: 'right' },
    );

    doc.font('Vazirmatn').fontSize(8.5).fillColor(COLORS.brandSoft);
    drawText(
      doc,
      `تاریخ تنظیم: ${jalaliDate(generatedAt)}  |  تعداد اقلام: ${products.length}`,
      margin + 16,
      margin + 60,
      { width: contentWidth - 96, align: 'right' },
    );

    let cursorY = margin + headerHeight + 12;

    // Inquiry-only pricing notice box (non-ecommerce rule)
    const noticeText =
      'توجه: این کاتالوگ جهت معرفی محصولات منتشرشده است و فاقد قیمت می‌باشد. برای دریافت قیمت روز، حداقل تیراژ و ثبت سفارش عمده به نشانی toranjplastic.ir/inquiry/product مراجعه نمایید.';
    doc.font('Vazirmatn').fontSize(8.5);
    const noticeTextHeight = measureTextHeight(doc, noticeText, {
      width: contentWidth - 24,
      align: 'right',
    });
    const noticeHeight = noticeTextHeight + 16;

    doc.save();
    doc
      .roundedRect(margin, cursorY, contentWidth, noticeHeight, 6)
      .fillAndStroke(COLORS.brandSoft, COLORS.line);
    doc.restore();

    doc.fillColor(COLORS.brand);
    drawText(doc, noticeText, margin + 12, cursorY + 8, {
      width: contentWidth - 24,
      align: 'right',
    });

    cursorY += noticeHeight + 14;

    if (products.length === 0) {
      doc.save();
      doc
        .roundedRect(margin, cursorY, contentWidth, 64, 6)
        .fillAndStroke(COLORS.paperWarm, COLORS.line);
      doc.restore();
      doc.font('Vazirmatn').fontSize(10).fillColor(COLORS.muted);
      drawText(
        doc,
        'در حال حاضر محصول منتشرشده‌ای در این کاتالوگ ثبت نشده است.',
        margin + 16,
        cursorY + 22,
        { width: contentWidth - 32, align: 'center' },
      );
    } else {
      for (let index = 0; index < products.length; index += 1) {
        const product = products[index];
        const thumbnail = thumbnails[index] ?? null;
        const specs = product.specifications.slice(0, 6);
        const summaryText = product.summary?.trim() || '';
        const textWidth = thumbnail
          ? contentWidth - THUMB_SIZE - 36
          : contentWidth - 24;
        const textX = thumbnail ? margin + THUMB_SIZE + 24 : margin + 12;

        doc.font('Vazirmatn-Bold').fontSize(11);
        const nameHeight = measureTextHeight(doc, product.name, {
          width: textWidth,
          align: 'right',
        });

        doc.font('Vazirmatn').fontSize(9);
        const summaryHeight = summaryText
          ? measureTextHeight(doc, summaryText, {
              width: textWidth,
              align: 'right',
            }) + 6
          : 0;

        const specRows = Math.ceil(specs.length / 2);
        const specsHeight = specRows > 0 ? specRows * 16 + 8 : 0;
        const cardHeaderHeight = nameHeight + 24;
        const cardFooterHeight = 22;
        const bodyContentHeight = Math.max(
          summaryHeight + specsHeight,
          thumbnail ? THUMB_SIZE - 12 : 0,
        );
        const cardHeight = Math.max(
          cardHeaderHeight + bodyContentHeight + cardFooterHeight + 14,
          thumbnail ? THUMB_SIZE + cardFooterHeight + 28 : 0,
        );

        if (cursorY + cardHeight > bottomLimit) {
          doc.addPage();
          cursorY = margin;
        }

        // Card container
        doc.save();
        doc
          .roundedRect(margin, cursorY, contentWidth, cardHeight, 6)
          .fillAndStroke(COLORS.white, COLORS.line);
        doc
          .roundedRect(margin, cursorY, contentWidth, cardHeaderHeight, 6)
          .fill(COLORS.paperWarm);
        doc.restore();

        // Product thumbnail on the left side of the RTL card
        if (thumbnail) {
          const thumbX = margin + 12;
          const thumbY = cursorY + 10;
          doc.save();
          doc
            .roundedRect(thumbX, thumbY, THUMB_SIZE, THUMB_SIZE, 5)
            .clip();
          doc.image(thumbnail, thumbX, thumbY, {
            width: THUMB_SIZE,
            height: THUMB_SIZE,
          });
          doc.restore();
          doc.save();
          doc
            .roundedRect(thumbX, thumbY, THUMB_SIZE, THUMB_SIZE, 5)
            .strokeColor(COLORS.line)
            .lineWidth(0.75)
            .stroke();
          doc.restore();
        }

        // Product name
        doc.font('Vazirmatn-Bold').fontSize(11).fillColor(COLORS.brand);
        drawText(doc, product.name, textX, cursorY + 8, {
          width: textWidth,
          align: 'right',
        });

        // Category + slug meta
        const metaParts = [
          product.category ? `دسته: ${product.category.name}` : null,
          `شناسه: ${product.slug}`,
        ].filter(Boolean);
        doc.font('Vazirmatn').fontSize(8).fillColor(COLORS.muted);
        drawText(
          doc,
          metaParts.join('  •  '),
          textX,
          cursorY + nameHeight + 10,
          { width: textWidth, align: 'right' },
        );

        let innerY = cursorY + cardHeaderHeight + 8;

        if (summaryText) {
          doc.font('Vazirmatn').fontSize(9).fillColor(COLORS.ink);
          drawText(doc, summaryText, textX, innerY, {
            width: textWidth,
            align: 'right',
          });
          innerY += summaryHeight;
        }

        if (specs.length > 0) {
          const halfWidth = (textWidth - 12) / 2;
          doc.font('Vazirmatn').fontSize(8.2);
          for (let i = 0; i < specs.length; i += 2) {
            const rightSpec = specs[i];
            const leftSpec = specs[i + 1];
            if (rightSpec) {
              doc.fillColor(COLORS.ink);
              drawText(
                doc,
                `${rightSpec.label}: ${rightSpec.value}`,
                textX + halfWidth + 12,
                innerY,
                { width: halfWidth, align: 'right' },
              );
            }
            if (leftSpec) {
              doc.fillColor(COLORS.ink);
              drawText(
                doc,
                `${leftSpec.label}: ${leftSpec.value}`,
                textX,
                innerY,
                { width: halfWidth, align: 'right' },
              );
            }
            innerY += 16;
          }
        }

        // Card footer line
        doc.save();
        doc
          .moveTo(margin + 12, cursorY + cardHeight - cardFooterHeight)
          .lineTo(margin + contentWidth - 12, cursorY + cardHeight - cardFooterHeight)
          .strokeColor(COLORS.lineSoft)
          .lineWidth(0.75)
          .stroke();
        doc.restore();

        doc.font('Vazirmatn').fontSize(8).fillColor(COLORS.brand);
        drawText(
          doc,
          `استعلام قیمت عمده: toranjplastic.ir/products/${product.slug}`,
          margin + 12,
          cursorY + cardHeight - cardFooterHeight + 6,
          { width: contentWidth - 24, align: 'right' },
        );

        cursorY += cardHeight + 10;
      }
    }

    // Add page footers across all buffered pages
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i += 1) {
      doc.switchToPage(range.start + i);
      const footerY = pageHeight - 48;
      doc.save();
      doc
        .moveTo(margin, footerY - 6)
        .lineTo(pageWidth - margin, footerY - 6)
        .strokeColor(COLORS.line)
        .lineWidth(0.75)
        .stroke();
      doc.restore();

      doc.font('Vazirmatn').fontSize(8).fillColor(COLORS.muted);
      drawText(
        doc,
        `صفحه ${i + 1} از ${range.count}`,
        margin,
        footerY,
        { width: 120, align: 'left', lineBreak: false },
      );
      drawText(
        doc,
        'ترنج پلاستیک  |  toranjplastic.ir  |  استعلام قیمت: toranjplastic.ir/inquiry/product',
        margin + 120,
        footerY,
        { width: contentWidth - 120, align: 'right', lineBreak: false },
      );
    }

    doc.end();
    return finished;
  }
}
