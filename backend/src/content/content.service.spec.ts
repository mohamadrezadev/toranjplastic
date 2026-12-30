import { NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ContentService } from './content.service.js';
import type {
  PageResult,
  PublicArticle,
  PublicCategory,
  PublicInjectionService,
  PublicMaterial,
  PublicProduct,
} from './content.types.js';
import type { PublicContentRepository } from './public-content.repository.js';

function repository(overrides: Partial<PublicContentRepository> = {}): PublicContentRepository {
  const empty = <T>(): PageResult<T> => ({
    items: [],
    pageInfo: { page: 1, pageSize: 12, total: 0, totalPages: 0 },
  });
  return {
    listCategories: vi.fn(async () => empty<PublicCategory>()),
    listProducts: vi.fn(async () => empty<PublicProduct>()),
    findProduct: vi.fn(async () => null),
    listServices: vi.fn(async () => empty<PublicInjectionService>()),
    findService: vi.fn(async () => null),
    listMaterials: vi.fn(async () => empty<PublicMaterial>()),
    findMaterial: vi.fn(async () => null),
    listArticles: vi.fn(async () => empty<PublicArticle>()),
    findArticle: vi.fn(async () => null),
    findPage: vi.fn(async () => null),
    ...overrides,
  };
}

describe('ContentService', () => {
  it('delegates bounded pagination to the public repository', async () => {
    const listProducts = vi.fn<PublicContentRepository['listProducts']>(async () =>
      ({ items: [], pageInfo: { page: 2, pageSize: 12, total: 0, totalPages: 0 } }),
    );
    const contentRepository = repository({ listProducts });
    const service = new ContentService(contentRepository);
    await service.listProducts({ page: 2, pageSize: 12, featured: true });
    expect(listProducts).toHaveBeenCalledWith({
      page: 2,
      pageSize: 12,
      featured: true,
    });
  });

  it.each([
    ['product', (service: ContentService) => service.getProduct({ slug: 'hidden' })],
    ['service', (service: ContentService) => service.getService({ slug: 'hidden' })],
    ['material', (service: ContentService) => service.getMaterial({ slug: 'hidden' })],
    ['article', (service: ContentService) => service.getArticle({ slug: 'hidden' })],
    ['page', (service: ContentService) => service.getPage({ slug: 'hidden' })],
  ])('returns the same not-found policy for a missing or hidden %s', async (_type, action) => {
    const service = new ContentService(repository());
    await expect(action(service)).rejects.toEqual(
      new NotFoundException('محتوا یافت نشد.'),
    );
  });

  it('generates a PDF catalog and filters by category slug when provided', async () => {
    const productA: PublicProduct = {
      id: 'p1',
      name: 'سبد آبکش',
      slug: 'colander',
      summary: 'خلاصه محصول',
      description: null,
      category: { id: 'c1', name: 'لوازم آشپزخانه', slug: 'kitchenware' },
      images: [],
      specifications: [],
      featured: false,
      metaTitle: null,
      metaDescription: null,
      publishedAt: '2026-10-17T00:00:00.000Z',
    };
    const productB: PublicProduct = {
      ...productA,
      id: 'p2',
      name: 'تی زمین‌شوی',
      slug: 'floor-mop',
      category: { id: 'c2', name: 'نظافت', slug: 'cleaning' },
    };
    const service = new ContentService(
      repository({
        listProducts: vi.fn(async () => ({
          items: [productA, productB],
          pageInfo: { page: 1, pageSize: 50, total: 2, totalPages: 1 },
        })),
      }),
    );

    const allPdf = await service.generateCatalogPdf();
    expect(allPdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    const catPdf = await service.generateCatalogPdf('kitchenware');
    expect(catPdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    await expect(service.generateCatalogPdf('missing-cat')).rejects.toEqual(
      new NotFoundException('محصول منتشرشده‌ای در این دسته‌بندی یافت نشد.'),
    );
  });
});
