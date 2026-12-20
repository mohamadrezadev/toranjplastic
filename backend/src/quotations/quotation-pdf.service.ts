import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'node:url';
import type { QuotationPdfRow, QuotationRow } from './quotation.mapper.js';

type RenderableQuotation = QuotationRow & {
  inquiry?: QuotationPdfRow['inquiry'];
};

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

// Exact dot coordinates from frontend/public/branding/toranj-symbol-dots.svg (200x200 viewBox)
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
  zebra: '#fbf9f5',
  line: '#dcd6ca',
  lineSoft: '#ebe6dc',
  ink: '#1f2c2d',
  muted: '#5a6666',
  discount: '#9f2d2d',
  white: '#ffffff',
} as const;

const PAGE_W = 595.28; // A4 pt
const PAGE_H = 841.89;
const M = 32;
const CW = PAGE_W - M * 2;

const SELLER = {
  name: 'صنایع پلاستیک ترنج',
  sub: 'تولید قطعات کاتالوگ، خدمات تزریق کارمزدی و تأمین مواد اولیه پلیمری',
  address:
    'تهران، کهریزک، احمدآباد، خیابان باغ، خیابان جهان‌آرا، خیابان سرو، کوچه اقاقیا، پلاک ۲۲',
  phones: '0913 207 5925  ·  0912 200 9515',
  email: 'info@toranjplastic.com · toranjplastic@gmail.com',
  website: 'toranjplastic.ir',
} as const;

const INQUIRY_TYPE_META: Record<
  string,
  { badge: string; specsTitle: string; tag: string }
> = {
  PRODUCT: {
    badge: 'محصولات کاتالوگ',
    specsTitle: 'مشخصات استعلام محصولات کاتالوگ',
    tag: 'PRODUCT',
  },
  INJECTION_SERVICE: {
    badge: 'خدمات تزریق کارمزدی',
    specsTitle: 'مشخصات فنی استعلام تزریق کارمزدی',
    tag: 'INJECTION_SERVICE',
  },
  MATERIAL: {
    badge: 'مواد اولیه و پلیمرها',
    specsTitle: 'مشخصات فنی استعلام مواد اولیه پلیمری',
    tag: 'MATERIAL',
  },
  GENERAL_CONTACT: {
    badge: 'درخواست عمومی',
    specsTitle: 'مشخصات درخواست',
    tag: 'GENERAL_CONTACT',
  },
};

const MOLD_STATUS_LABELS: Record<string, string> = {
  READY: 'قالب آماده تحویل',
  NEEDS_REVIEW: 'نیازمند بررسی فنی',
  DESIGNING: 'در حال طراحی / ساخت',
};

const MATERIAL_KIND_LABELS: Record<string, string> = {
  PRICE_QUOTE: 'استعلام قیمت',
  SUPPLY_REQUEST: 'درخواست تأمین',
  AVAILABILITY_REVIEW: 'بررسی موجودی',
};

const HAS_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const LTR_RUN_RE =
  /[A-Za-z0-9\u06F0-\u06F9\u0660-\u0669]+(?:[._:/+\-\u066C, ]*[A-Za-z0-9\u06F0-\u06F9\u0660-\u0669]+)*/g;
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

/**
 * pdfkit + fontkit reverses any line containing Arabic/Persian characters
 * as a single RTL run when `features` is provided (preventing word-order
 * reversal). Pre-reversing embedded LTR/numeric runs and mirroring brackets
 * restores correct BiDi visual order while preserving glyph shaping.
 */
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

const rial = (value: bigint): string =>
  `${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬')} ریال`;

const numOnly = (value: bigint): string =>
  value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬');

const jalaliDate = (date: Date | null | undefined): string => {
  if (!date) return '—';
  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
};

function drawToranjLogo(
  doc: PDFKit.PDFDocument,
  x: number,
  y: number,
  size: number,
) {
  doc
    .save()
    .roundedRect(x, y, size, size, 10)
    .fillAndStroke(COLORS.paperWarm, COLORS.lineSoft);
  const pad = size * 0.08;
  const scale = (size - pad * 2) / 200;
  doc.fillColor(COLORS.brand);
  for (const [cx, cy, r] of TORANJ_DOTS) {
    doc.circle(x + pad + cx * scale, y + pad + cy * scale, r * scale).fill();
  }
  doc.restore();
}

function buildSpecs(inquiry: QuotationPdfRow['inquiry'] | undefined): Array<[string, string]> {
  if (!inquiry) return [];
  const specs: Array<[string, string]> = [];
  if (inquiry.type === 'PRODUCT') {
    if (inquiry.catalogItemName) specs.push(['محصول', inquiry.catalogItemName]);
    if (inquiry.approximateQuantity) {
      specs.push([
        'مقدار تقریبی',
        [inquiry.approximateQuantity, inquiry.quantityUnit].filter(Boolean).join(' '),
      ]);
    }
    if (inquiry.color) specs.push(['رنگ درخواستی', inquiry.color]);
    if (inquiry.deliveryCity) specs.push(['شهر تحویل', inquiry.deliveryCity]);
  } else if (inquiry.type === 'INJECTION_SERVICE') {
    if (inquiry.catalogItemName) specs.push(['خدمت', inquiry.catalogItemName]);
    if (inquiry.moldStatus) {
      specs.push(['وضعیت قالب', MOLD_STATUS_LABELS[inquiry.moldStatus] ?? inquiry.moldStatus]);
    }
    if (inquiry.materialName) specs.push(['ماده مصرفی', inquiry.materialName]);
    if (inquiry.approximateQuantity) {
      specs.push([
        'تیراژ تقریبی',
        [inquiry.approximateQuantity, inquiry.quantityUnit].filter(Boolean).join(' '),
      ]);
    }
  } else if (inquiry.type === 'MATERIAL') {
    if (inquiry.polymerName || inquiry.catalogItemName) {
      specs.push(['پلیمر / ماده', inquiry.polymerName ?? inquiry.catalogItemName ?? '']);
    }
    if (inquiry.grade) specs.push(['گرید', inquiry.grade]);
    if (inquiry.brand) specs.push(['برند', inquiry.brand]);
    if (inquiry.materialRequestKind) {
      specs.push([
        'نوع درخواست',
        MATERIAL_KIND_LABELS[inquiry.materialRequestKind] ?? inquiry.materialRequestKind,
      ]);
    } else if (inquiry.approximateQuantity) {
      specs.push([
        'مقدار تقریبی',
        [inquiry.approximateQuantity, inquiry.quantityUnit].filter(Boolean).join(' '),
      ]);
    }
  } else {
    if (inquiry.deliveryCity) specs.push(['شهر تحویل', inquiry.deliveryCity]);
    if (inquiry.requestedTiming) specs.push(['زمان موردنیاز', inquiry.requestedTiming]);
  }
  return specs.slice(0, 4);
}

@Injectable()
export class QuotationPdfService {
  render(row: RenderableQuotation): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 0,
        bufferPages: true,
        info: {
          Title: `Quotation ${row.quotationNumber} v${row.version}`,
          Author: 'Toranj Plastic',
          Subject: 'پیش‌فاکتور / پیشنهاد قیمت',
        },
      });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      doc.registerFont('Vazir', regularFontPath);
      doc.registerFont('Vazir-Bold', boldFontPath);

      const typeMeta =
        INQUIRY_TYPE_META[row.inquiry?.type ?? 'GENERAL_CONTACT'] ??
        INQUIRY_TYPE_META.GENERAL_CONTACT;

      // Top brand accent bar
      doc.rect(0, 0, PAGE_W, 6).fill(COLORS.brand);

      // Header: Brand (right side) & Meta Card (left side)
      let y = 26;
      const logoSize = 48;
      const logoX = PAGE_W - M - logoSize;
      drawToranjLogo(doc, logoX, y, logoSize);

      const brandTextX = M + 242;
      const brandTextW = logoX - brandTextX - 12;
      doc.font('Vazir-Bold').fontSize(15).fillColor(COLORS.brand);
      drawText(doc, SELLER.name, brandTextX, y + 1, { width: brandTextW, align: 'right' });
      doc.font('Vazir').fontSize(7.5).fillColor(COLORS.muted);
      drawText(doc, SELLER.sub, brandTextX, y + 23, { width: brandTextW, align: 'right' });
      doc.font('Vazir').fontSize(7.5).fillColor('#7c8787');
      drawText(doc, 'TORANJ PLASTIC · toranjplastic.ir', brandTextX, y + 36, {
        width: brandTextW,
        align: 'right',
      });

      // Meta Card (left side)
      const metaW = 230;
      const metaH = 82;
      doc
        .roundedRect(M, y - 2, metaW, metaH, 8)
        .fillAndStroke(COLORS.paperWarm, COLORS.line);

      // Title + badge inside meta card
      doc
        .roundedRect(M + 10, y + 7, 74, 15, 7)
        .fill(COLORS.brand);
      doc.font('Vazir-Bold').fontSize(6.8).fillColor(COLORS.white);
      drawText(doc, typeMeta.badge, M + 10, y + 10.5, { width: 74, align: 'center' });
      doc.font('Vazir-Bold').fontSize(9).fillColor(COLORS.brand);
      drawText(doc, 'پیش‌فاکتور / پیشنهاد قیمت', M + 88, y + 8, {
        width: metaW - 98,
        align: 'right',
      });
      doc
        .moveTo(M + 10, y + 27)
        .lineTo(M + metaW - 10, y + 27)
        .lineWidth(0.5)
        .dash(3, { space: 2 })
        .strokeColor(COLORS.line)
        .stroke()
        .undash();

      const metaRows: Array<[string, string]> = [
        ['شماره سند:', row.quotationNumber],
        ['نسخه:', `نسخه ${row.version.toLocaleString('fa-IR')}`],
        ['تاریخ صدور:', jalaliDate(row.sentAt ?? row.createdAt)],
        ['اعتبار تا:', jalaliDate(row.validUntil)],
      ];
      let my = y + 32;
      for (const [k, v] of metaRows) {
        const valFontSize = v.length > 22 ? 6.5 : 7.6;
        doc.font('Vazir-Bold').fontSize(valFontSize).fillColor(COLORS.ink);
        drawText(doc, v, M + 10, my + (7.6 - valFontSize) * 0.5, {
          width: 146,
          align: 'left',
          lineBreak: false,
          ellipsis: true,
        });
        doc.font('Vazir').fontSize(7.6).fillColor(COLORS.muted);
        drawText(doc, k, M + 156, my, { width: metaW - 166, align: 'right' });
        my += 12;
      }

      // Header divider
      y = y + metaH + 10;
      doc
        .moveTo(M, y)
        .lineTo(PAGE_W - M, y)
        .lineWidth(1.2)
        .strokeColor(COLORS.brand)
        .stroke();
      y += 12;

      // Parties: Seller (right) & Buyer (left)
      const gap = 10;
      const partyW = (CW - gap) / 2;
      const partyH = 88;
      const sellerX = M + partyW + gap;
      const buyerX = M;

      const drawPartyBox = (
        x: number,
        title: string,
        sub: string,
        rows: Array<[string, string]>,
      ) => {
        doc
          .roundedRect(x, y, partyW, partyH, 7)
          .fillAndStroke(COLORS.white, COLORS.line);
        doc
          .save()
          .roundedRect(x, y, partyW, 20, 7)
          .clip()
          .rect(x, y, partyW, 20)
          .fill(COLORS.accentSoft)
          .restore();
        doc
          .moveTo(x, y + 20)
          .lineTo(x + partyW, y + 20)
          .lineWidth(0.5)
          .strokeColor(COLORS.lineSoft)
          .stroke();
        doc.font('Vazir').fontSize(6.8).fillColor(COLORS.muted);
        drawText(doc, sub, x + 9, y + 5.5, { width: 110, align: 'left' });
        doc.font('Vazir-Bold').fontSize(8).fillColor(COLORS.brand);
        drawText(doc, title, x + 120, y + 5, { width: partyW - 129, align: 'right' });

        let ry = y + 26;
        for (const [label, value] of rows) {
          doc.font('Vazir').fontSize(7.2).fillColor(COLORS.muted);
          drawText(doc, label, x + partyW - 64, ry, { width: 55, align: 'right' });
          doc.font('Vazir-Bold').fontSize(label === 'ایمیل:' ? 6.2 : 7.2).fillColor(COLORS.ink);
          drawText(doc, value, x + 9, ry, { width: partyW - 76, align: 'right', lineGap: 1 });
          ry += label === 'نشانی:' ? 22 : 13;
        }
      };

      drawPartyBox(sellerX, 'مشخصات فروشنده', 'صادرکننده پیشنهاد', [
        ['نام مجموعه:', SELLER.name],
        ['نشانی:', SELLER.address],
        ['تلفن فروش:', SELLER.phones],
        ['ایمیل:', SELLER.email],
      ]);

      const owner = row.inquiry?.owner;
      const buyerRows: Array<[string, string]> = [
        ['خریدار:', owner?.companyName || owner?.displayName || 'مشتری ترنج پلاستیک'],
        ['نام رابط:', owner?.displayName || '—'],
        ['شماره تماس:', owner?.mobile || '—'],
        ['شهر تحویل:', row.inquiry?.deliveryCity || 'طبق توافق'],
      ];
      const buyerSub = row.inquiry?.trackingCode
        ? `کد پیگیری: ${row.inquiry.trackingCode}`
        : `شماره: ${row.quotationNumber}`;
      drawPartyBox(buyerX, 'مشخصات خریدار', buyerSub, buyerRows);

      y += partyH + 10;

      // Dynamic technical specs strip
      const specs = buildSpecs(row.inquiry);
      if (specs.length > 0) {
        const specsH = 44;
        doc
          .roundedRect(M, y, CW, specsH, 6)
          .fillAndStroke(COLORS.paperWarm, COLORS.line);
        doc.rect(PAGE_W - M - 4, y, 4, specsH).fill(COLORS.brand);
        doc.font('Vazir').fontSize(6.6).fillColor(COLORS.muted);
        drawText(doc, typeMeta.tag, M + 10, y + 6.5, { width: 130, align: 'left' });
        doc.font('Vazir-Bold').fontSize(7.8).fillColor(COLORS.brand);
        drawText(doc, typeMeta.specsTitle, M + 140, y + 6, { width: CW - 154, align: 'right' });

        const colW = (CW - 24) / Math.max(specs.length, 1);
        specs.forEach(([k, v], idx) => {
          const sx = PAGE_W - M - 14 - (idx + 1) * colW;
          doc.font('Vazir').fontSize(6.6).fillColor(COLORS.muted);
          drawText(doc, k, sx, y + 20, { width: colW - 6, align: 'right' });
          doc.font('Vazir-Bold').fontSize(7.6).fillColor(COLORS.ink);
          drawText(doc, v, sx, y + 29, { width: colW - 6, align: 'right', ellipsis: true });
        });
        y += specsH + 12;
      } else {
        y += 4;
      }

      // Items table section title
      doc.font('Vazir-Bold').fontSize(8.8).fillColor(COLORS.brand);
      drawText(doc, 'شرح اقلام و محاسبات مالی (مبالغ به ریال)', M, y, {
        width: CW,
        align: 'right',
      });
      y += 16;

      // Table column layout (LTR x coordinates, ordered visually RTL)
      const cols = {
        lineTotal: { x: M, w: 94 },
        unitPrice: { x: M + 94, w: 86 },
        unit: { x: M + 180, w: 54 },
        qty: { x: M + 234, w: 56 },
        desc: { x: M + 290, w: CW - 324 },
        pos: { x: M + CW - 34, w: 34 },
      };

      const drawTableHeader = (topY: number) => {
        doc.rect(M, topY, CW, 24).fill(COLORS.brand);
        doc.font('Vazir-Bold').fontSize(7.6).fillColor(COLORS.white);
        drawText(doc, 'مبلغ کل (ریال)', cols.lineTotal.x + 6, topY + 7, {
          width: cols.lineTotal.w - 12,
          align: 'left',
        });
        drawText(doc, 'بهای واحد (ریال)', cols.unitPrice.x + 6, topY + 7, {
          width: cols.unitPrice.w - 12,
          align: 'left',
        });
        drawText(doc, 'واحد', cols.unit.x, topY + 7, { width: cols.unit.w, align: 'center' });
        drawText(doc, 'مقدار', cols.qty.x, topY + 7, { width: cols.qty.w, align: 'center' });
        drawText(doc, 'شرح کالا / خدمت', cols.desc.x + 6, topY + 7, {
          width: cols.desc.w - 12,
          align: 'right',
        });
        drawText(doc, 'ردیف', cols.pos.x, topY + 7, { width: cols.pos.w, align: 'center' });
      };

      drawTableHeader(y);
      y += 24;

      const bottomLimit = PAGE_H - 190;
      row.items.forEach((item, index) => {
        doc.font('Vazir-Bold').fontSize(7.8);
        const descH = measureTextHeight(doc, item.description, {
          width: cols.desc.w - 12,
          align: 'right',
        });
        const rowH = Math.max(26, descH + 12);

        if (y + rowH > bottomLimit) {
          doc.addPage({ size: 'A4', margin: 0 });
          doc.rect(0, 0, PAGE_W, 6).fill(COLORS.brand);
          y = 32;
          drawTableHeader(y);
          y += 24;
        }

        doc
          .rect(M, y, CW, rowH)
          .fill(index % 2 === 1 ? COLORS.zebra : COLORS.white);
        doc
          .moveTo(M, y + rowH)
          .lineTo(PAGE_W - M, y + rowH)
          .lineWidth(0.5)
          .strokeColor(COLORS.lineSoft)
          .stroke();

        // Outer side borders
        doc
          .moveTo(M, y)
          .lineTo(M, y + rowH)
          .lineWidth(0.5)
          .strokeColor(COLORS.line)
          .stroke();
        doc
          .moveTo(PAGE_W - M, y)
          .lineTo(PAGE_W - M, y + rowH)
          .stroke();

        const textY = y + Math.max(6, (rowH - 11) / 2);
        doc.font('Vazir-Bold').fontSize(7.8).fillColor(COLORS.ink);
        drawText(doc, numOnly(item.lineTotalRials), cols.lineTotal.x + 6, textY, {
          width: cols.lineTotal.w - 12,
          align: 'left',
        });
        doc.font('Vazir').fontSize(7.6).fillColor(COLORS.ink);
        drawText(doc, numOnly(item.unitPriceRials), cols.unitPrice.x + 6, textY, {
          width: cols.unitPrice.w - 12,
          align: 'left',
        });
        drawText(doc, item.unit, cols.unit.x, textY, { width: cols.unit.w, align: 'center' });
        drawText(doc, String(item.quantity), cols.qty.x, textY, {
          width: cols.qty.w,
          align: 'center',
        });
        doc.font('Vazir-Bold').fontSize(7.8);
        drawText(doc, item.description, cols.desc.x + 6, y + 6, {
          width: cols.desc.w - 12,
          align: 'right',
        });
        doc.font('Vazir').fontSize(7.6).fillColor(COLORS.muted);
        drawText(doc, item.position.toLocaleString('fa-IR'), cols.pos.x, textY, {
          width: cols.pos.w,
          align: 'center',
        });

        y += rowH;
      });

      y += 14;

      // Ensure summary + signatures fit together
      if (y + 185 > PAGE_H - 42) {
        doc.addPage({ size: 'A4', margin: 0 });
        doc.rect(0, 0, PAGE_W, 6).fill(COLORS.brand);
        y = 36;
      }

      // Summary row: Totals (left) + Terms (right)
      const totalsW = 224;
      const termsW = CW - totalsW - 12;
      const totalsX = M;
      const termsX = M + totalsW + 12;

      const totalRows: Array<[string, string, boolean]> = [
        ['جمع اقلام', rial(row.subtotalRials), false],
        ['تخفیف', row.discountRials > 0n ? `− ${rial(row.discountRials)}` : rial(0n), row.discountRials > 0n],
        ['هزینه‌های جانبی', rial(row.additionalCostRials), false],
        ['مالیات و عوارض', rial(row.taxRials), false],
      ];

      const totalsH = totalRows.length * 21 + 32;
      doc
        .roundedRect(totalsX, y, totalsW, totalsH, 7)
        .fillAndStroke(COLORS.paperWarm, COLORS.line);

      let ty = y + 6;
      for (const [label, val, isDiscount] of totalRows) {
        doc
          .font('Vazir-Bold')
          .fontSize(7.6)
          .fillColor(isDiscount ? COLORS.discount : COLORS.ink);
        drawText(doc, val, totalsX + 10, ty + 2, { width: 112, align: 'left' });
        doc.font('Vazir').fontSize(7.5).fillColor(COLORS.muted);
        drawText(doc, label, totalsX + 122, ty + 2, { width: totalsW - 132, align: 'right' });
        ty += 20;
        doc
          .moveTo(totalsX, ty)
          .lineTo(totalsX + totalsW, ty)
          .lineWidth(0.5)
          .strokeColor(COLORS.lineSoft)
          .stroke();
      }

      // Grand total bar
      doc.rect(totalsX, y + totalsH - 32, totalsW, 32).fill(COLORS.brand);
      doc.font('Vazir-Bold').fontSize(10.5).fillColor(COLORS.white);
      drawText(doc, rial(row.totalRials), totalsX + 10, y + totalsH - 23, {
        width: 132,
        align: 'left',
      });
      doc.font('Vazir-Bold').fontSize(8.2).fillColor(COLORS.white);
      drawText(doc, 'مبلغ نهایی', totalsX + 142, y + totalsH - 22, {
        width: totalsW - 152,
        align: 'right',
      });

      // Terms box (right)
      const termLines = [
        `شرایط تحویل: ${row.deliveryTerms}`,
        `شرایط پرداخت: ${row.paymentTerms}`,
        ...(row.notes ? [`توضیحات: ${row.notes}`] : []),
      ];
      doc.font('Vazir').fontSize(7.6);
      const termsInnerH = termLines.reduce(
        (acc, line) => acc + measureTextHeight(doc, line, { width: termsW - 22, lineGap: 2 }) + 6,
        34,
      );
      const termsH = Math.max(totalsH, termsInnerH);
      doc
        .roundedRect(termsX, y, termsW, termsH, 7)
        .fillAndStroke(COLORS.white, COLORS.line);
      doc.font('Vazir-Bold').fontSize(8.2).fillColor(COLORS.brand);
      drawText(doc, 'شرایط تجاری و توضیحات', termsX + 10, y + 8, {
        width: termsW - 20,
        align: 'right',
      });
      doc
        .moveTo(termsX + 10, y + 23)
        .lineTo(termsX + termsW - 10, y + 23)
        .lineWidth(0.5)
        .strokeColor(COLORS.lineSoft)
        .stroke();

      let termY = y + 29;
      for (const line of termLines) {
        doc.font('Vazir').fontSize(7.5).fillColor(COLORS.ink);
        drawText(doc, line, termsX + 10, termY, {
          width: termsW - 20,
          align: 'right',
          lineGap: 2,
        });
        termY += measureTextHeight(doc, line, { width: termsW - 20, lineGap: 2 }) + 6;
      }

      // Signatures near bottom
      const sigY = PAGE_H - 108;
      const sigW = (CW - 12) / 2;
      const sigH = 52;
      doc
        .roundedRect(M + sigW + 12, sigY, sigW, sigH, 7)
        .dash(3, { space: 2 })
        .fillAndStroke(COLORS.white, COLORS.line)
        .undash();
      doc.font('Vazir-Bold').fontSize(7.6).fillColor(COLORS.brand);
      drawText(doc, 'مهر و امضای فروشنده', M + sigW + 22, sigY + 9, {
        width: sigW - 20,
        align: 'right',
      });
      doc.font('Vazir').fontSize(7).fillColor(COLORS.muted);
      drawText(doc, SELLER.name, M + sigW + 22, sigY + 9, { width: sigW - 20, align: 'left' });

      doc
        .roundedRect(M, sigY, sigW, sigH, 7)
        .dash(3, { space: 2 })
        .fillAndStroke(COLORS.white, COLORS.line)
        .undash();
      doc.font('Vazir-Bold').fontSize(7.6).fillColor(COLORS.brand);
      drawText(doc, 'تأیید و امضای خریدار', M + 10, sigY + 9, {
        width: sigW - 20,
        align: 'right',
      });
      doc.font('Vazir').fontSize(7).fillColor(COLORS.muted);
      drawText(doc, 'تاریخ و امضا', M + 10, sigY + 9, { width: sigW - 20, align: 'left' });

      // Footer on every page
      const range = doc.bufferedPageRange();
      for (let i = range.start; i < range.start + range.count; i += 1) {
        doc.switchToPage(i);
        doc
          .rect(0, PAGE_H - 36, PAGE_W, 36)
          .fill(COLORS.paperWarm);
        doc
          .moveTo(0, PAGE_H - 36)
          .lineTo(PAGE_W, PAGE_H - 36)
          .lineWidth(0.6)
          .strokeColor(COLORS.line)
          .stroke();
        doc.font('Vazir-Bold').fontSize(7).fillColor(COLORS.brand);
        drawText(
          doc,
          'این سند پیش‌فاکتور / پیشنهاد قیمت است و صورتحساب مالیاتی محسوب نمی‌شود.',
          M,
          PAGE_H - 23,
          { width: CW - 110, align: 'right' },
        );
        doc.font('Vazir').fontSize(6.8).fillColor(COLORS.muted);
        drawText(
          doc,
          `صفحه ${(i + 1).toLocaleString('fa-IR')} از ${range.count.toLocaleString('fa-IR')}  ·  ${SELLER.website}`,
          M,
          PAGE_H - 23,
          { width: 140, align: 'left' },
        );
      }

      doc.end();
    });
  }
}
