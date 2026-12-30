import { describe, expect, it } from 'vitest';
import { CatalogPdfService } from './catalog-pdf.service.js';
import type { PublicProduct } from './content.types.js';

const sampleProducts: PublicProduct[] = [
  {
    id: 'p1',
    name: 'سبد آبکش آشپزخانه مدل ترنج',
    slug: 'toranj-kitchen-colander',
    summary: 'سبد آبکش مقاوم تولیدشده با مواد اولیه بهداشتی برای فروش عمده.',
    description: null,
    category: { id: 'c1', name: 'لوازم آشپزخانه', slug: 'kitchenware' },
    images: [],
    specifications: [
      { label: 'جنس', value: 'پلی‌پروپیلن (PP)' },
      { label: 'بسته‌بندی عمده', value: 'کارتن ۲۴ عددی' },
    ],
    featured: true,
    metaTitle: null,
    metaDescription: null,
    publishedAt: '2026-10-17T00:00:00.000Z',
  },
  {
    id: 'p2',
    name: 'جاروبرقی دستی پلاستیکی',
    slug: 'plastic-hand-sweeper',
    summary: null,
    description: null,
    category: { id: 'c2', name: 'نظافت و خانه', slug: 'cleaning' },
    images: [],
    specifications: [],
    featured: false,
    metaTitle: null,
    metaDescription: null,
    publishedAt: '2026-10-17T00:00:00.000Z',
  },
];

describe('CatalogPdfService', () => {
  const service = new CatalogPdfService();

  it('renders a valid Persian RTL A4 PDF for published products', async () => {
    const buffer = await service.render(sampleProducts, {
      generatedAt: new Date('2026-12-30T08:00:00.000Z'),
    });

    expect(buffer.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    expect(buffer.length).toBeGreaterThan(1500);
    const pageMatches = buffer.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g);
    expect(pageMatches).toHaveLength(1);
  });

  it('renders a valid PDF when filtered by category or empty', async () => {
    const filteredBuffer = await service.render([sampleProducts[0]], {
      categoryName: 'لوازم آشپزخانه',
      generatedAt: new Date('2026-12-30T08:00:00.000Z'),
    });
    expect(filteredBuffer.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    const emptyBuffer = await service.render([], {
      generatedAt: new Date('2026-12-30T08:00:00.000Z'),
    });
    expect(emptyBuffer.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  });
});
