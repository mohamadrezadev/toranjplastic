import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CatalogPdfService } from './catalog-pdf.service.js';
import type { PublicProduct } from './content.types.js';
import type { PaginationQueryDto, ProductQueryDto } from './dto/content-query.dto.js';
import type { SlugParamDto } from './dto/slug-param.dto.js';
import {
  PUBLIC_CONTENT_REPOSITORY,
  type PublicContentRepository,
} from './public-content.repository.js';

@Injectable()
export class ContentService {
  constructor(
    @Inject(PUBLIC_CONTENT_REPOSITORY)
    private readonly repository: PublicContentRepository,
    private readonly catalogPdf: CatalogPdfService = new CatalogPdfService(),
  ) {}

  listCategories(query: PaginationQueryDto) {
    return this.repository.listCategories(query);
  }

  listProducts(query: ProductQueryDto) {
    return this.repository.listProducts(query);
  }

  async generateCatalogPdf(categorySlug?: string): Promise<Buffer> {
    const trimmedCategory = categorySlug?.trim() || undefined;
    const products: PublicProduct[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages && page <= 10) {
      const batch = await this.repository.listProducts({
        page,
        pageSize: 50,
      });
      products.push(...batch.items);
      totalPages = batch.pageInfo.totalPages;
      page += 1;
    }

    const filtered = trimmedCategory
      ? products.filter((item) => item.category?.slug === trimmedCategory)
      : products;

    if (trimmedCategory && filtered.length === 0) {
      throw new NotFoundException('محصول منتشرشده‌ای در این دسته‌بندی یافت نشد.');
    }

    const categoryName = trimmedCategory ? filtered[0]?.category?.name ?? null : null;
    return this.catalogPdf.render(filtered, { categoryName });
  }

  listServices(query: PaginationQueryDto) {
    return this.repository.listServices(query);
  }

  listMaterials(query: PaginationQueryDto) {
    return this.repository.listMaterials(query);
  }

  listArticles(query: PaginationQueryDto) {
    return this.repository.listArticles(query);
  }

  async getProduct({ slug }: SlugParamDto) {
    return this.requireContent(await this.repository.findProduct(slug));
  }

  async getService({ slug }: SlugParamDto) {
    return this.requireContent(await this.repository.findService(slug));
  }

  async getMaterial({ slug }: SlugParamDto) {
    return this.requireContent(await this.repository.findMaterial(slug));
  }

  async getArticle({ slug }: SlugParamDto) {
    return this.requireContent(await this.repository.findArticle(slug));
  }

  async getPage({ slug }: SlugParamDto) {
    return this.requireContent(await this.repository.findPage(slug));
  }

  private requireContent<T>(content: T | null): T {
    if (content === null) {
      throw new NotFoundException('محتوا یافت نشد.');
    }
    return content;
  }
}
