import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { loadEnvironment } from '../config/environment.js';
import { PrismaService } from '../database/prisma.service.js';
import type { Prisma } from '../generated/prisma/client.js';
import { MediaService } from './media.service.js';

interface LegacyImageItem {
  url?: string;
  alt?: string;
  width?: number;
  height?: number;
}

function resolveCatalogDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), '../frontend/public/catalog'),
    path.resolve(process.cwd(), 'frontend/public/catalog'),
    '/app/frontend/public/catalog',
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

const catalogDir = resolveCatalogDir();
if (!catalogDir) {
  process.stdout.write('Catalog directory not found; skipping catalog media bootstrap.\n');
  process.exit(0);
}

const app = await NestFactory.createApplicationContext(AppModule, {
  abortOnError: false,
  logger: ['error'],
});

try {
  const prisma = app.get(PrismaService);
  const mediaService = app.get(MediaService);
  const publicOrigin = loadEnvironment(process.env).media.publicOrigin;

  await prisma.product.count();

  const admin = await prisma.user.findFirst({
    where: { role: 'ADMIN' },
    orderBy: { createdAt: 'asc' },
    select: { id: true },
  });

  if (!admin) {
    process.stdout.write('No admin user found yet; skipping catalog media bootstrap.\n');
    process.exit(0);
  }

  const products = await prisma.product.findMany({
    select: { id: true, name: true, images: true },
  });

  const legacyProducts = products.filter((product) => {
    const images = Array.isArray(product.images) ? (product.images as LegacyImageItem[]) : [];
    return images.some((image) => typeof image?.url === 'string' && image.url.startsWith('/catalog/'));
  });

  if (legacyProducts.length === 0) {
    process.stdout.write('All product catalog images are already managed.\n');
    process.exit(0);
  }

  const uploadedByPath = new Map<string, { id: string; width: number; height: number }>();
  let migratedProducts = 0;

  for (const product of legacyProducts) {
    const rawImages = Array.isArray(product.images) ? (product.images as LegacyImageItem[]) : [];
    const nextImages: Array<{ url: string; alt: string; width: number; height: number }> = [];
    const nextReferences: Array<{ mediaAssetId: string; alt: string; position: number }> = [];
    let changed = false;

    for (let index = 0; index < rawImages.length; index += 1) {
      const image = rawImages[index];
      const url = typeof image?.url === 'string' ? image.url : '';
      const alt = (typeof image?.alt === 'string' && image.alt.trim()) || product.name;

      if (!url.startsWith('/catalog/')) {
        if (url) {
          nextImages.push({
            url,
            alt,
            width: typeof image?.width === 'number' ? image.width : 1200,
            height: typeof image?.height === 'number' ? image.height : 1200,
          });
        }
        continue;
      }

      const fileName = path.basename(url);
      const filePath = path.join(catalogDir, fileName);
      if (!existsSync(filePath)) {
        nextImages.push({
          url,
          alt,
          width: typeof image?.width === 'number' ? image.width : 1200,
          height: typeof image?.height === 'number' ? image.height : 1200,
        });
        continue;
      }

      let uploaded = uploadedByPath.get(filePath);
      if (!uploaded) {
        const asset = await mediaService.upload(createReadStream(filePath), Promise.resolve(alt), admin.id);
        const detail = asset.variants.find((variant) => variant.name === 'detail') ?? asset.variants[0];
        uploaded = {
          id: asset.id,
          width: detail?.width ?? 1200,
          height: detail?.height ?? 1200,
        };
        uploadedByPath.set(filePath, uploaded);
      }

      nextImages.push({
        url: `${publicOrigin}/api/v1/media/public/${uploaded.id}/detail`,
        alt,
        width: uploaded.width,
        height: uploaded.height,
      });
      nextReferences.push({
        mediaAssetId: uploaded.id,
        alt,
        position: index,
      });
      changed = true;
    }

    if (!changed) continue;

    await prisma.$transaction(async (tx) => {
      await tx.mediaReference.deleteMany({ where: { productId: product.id } });
      if (nextReferences.length > 0) {
        await tx.mediaReference.createMany({
          data: nextReferences.map((reference) => ({
            ...reference,
            productId: product.id,
            usage: 'PRODUCT_GALLERY' as const,
          })),
        });
      }
      await tx.product.update({
        where: { id: product.id },
        data: { images: nextImages as unknown as Prisma.InputJsonValue },
      });
    });

    migratedProducts += 1;
  }

  process.stdout.write(`Catalog media bootstrap complete (migrated products: ${migratedProducts}).\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`Catalog media bootstrap warning (continuing startup): ${message}\n`);
} finally {
  await app.close();
}
