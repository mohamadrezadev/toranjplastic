import { describe, expect, it } from 'vitest';
import { QuotationPdfService } from './quotation-pdf.service.js';
import type { QuotationPdfRow, QuotationRow } from './quotation.mapper.js';

const now = new Date('2026-10-17T00:00:00.000Z');
const baseRow: QuotationRow = {
  id: 'q1',
  inquiryId: 'i1',
  quotationNumber: 'TP-I1',
  version: 1,
  editVersion: 1,
  status: 'SENT',
  subtotalRials: 2500n,
  discountRials: 100n,
  taxRials: 240n,
  additionalCostRials: 60n,
  totalRials: 2700n,
  validUntil: new Date('2026-11-17T00:00:00.000Z'),
  deliveryTerms: 'تحویل پس از تأیید',
  paymentTerms: 'پرداخت طبق توافق',
  notes: 'نمونه فارسی',
  sentAt: now,
  respondedAt: null,
  rejectionReason: null,
  createdAt: now,
  updatedAt: now,
  items: [
    {
      id: 'qi1',
      position: 1,
      description: 'قطعه پلاستیکی',
      quantity: '2.500',
      unit: 'عدد',
      unitPriceRials: 1000n,
      lineTotalRials: 2500n,
    },
  ],
};

const enriched = (
  type: QuotationPdfRow['inquiry']['type'],
  extra: Partial<QuotationPdfRow['inquiry']> = {},
): QuotationPdfRow => ({
  ...baseRow,
  inquiry: {
    trackingCode: 'TRJ-TEST01',
    type,
    catalogItemName: 'نظم‌دهنده یخچال',
    deliveryCity: 'تهران',
    approximateQuantity: '500',
    quantityUnit: 'عدد',
    requestedTiming: 'دو هفته',
    moldStatus: null,
    materialName: null,
    color: 'شفاف',
    polymerName: null,
    grade: null,
    brand: null,
    materialRequestKind: null,
    materialCondition: null,
    partDescription: null,
    owner: {
      displayName: 'علی رضایی',
      companyName: 'گروه صنعتی نمونه',
      mobile: '+989120000000',
    },
    ...extra,
  },
});

describe('QuotationPdfService', () => {
  it('renders a bounded valid PDF from a minimal immutable Persian snapshot', async () => {
    const buffer = await new QuotationPdfService().render(baseRow);
    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-');
    expect(buffer.length).toBeGreaterThan(1000);
    expect(buffer.length).toBeLessThan(1_000_000);
  });

  it('renders valid branded A4 PDFs for PRODUCT, INJECTION_SERVICE, and MATERIAL inquiries', async () => {
    const service = new QuotationPdfService();
    const cases: QuotationPdfRow[] = [
      enriched('PRODUCT'),
      enriched('INJECTION_SERVICE', {
        catalogItemName: 'تزریق کارمزدی',
        moldStatus: 'READY',
        materialName: 'PP',
      }),
      enriched('MATERIAL', {
        polymerName: 'پلی‌پروپیلن PP',
        grade: 'Z30S',
        brand: 'پتروشیمی',
        materialRequestKind: 'PRICE_QUOTE',
      }),
    ];
    for (const row of cases) {
      const buffer = await service.render(row);
      expect(buffer.subarray(0, 5).toString()).toBe('%PDF-');
      expect(buffer.length).toBeGreaterThan(2000);
      expect(buffer.length).toBeLessThan(1_000_000);
    }
  });
});
