import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../platform/database/prisma.service.js';
import type { CatalogPurchasingReader } from '../../application/ports/catalog-purchasing.reader.js';
import type { CatalogVariants } from '../../contracts/catalog-variants.api.js';
import { sellableShopWhere } from '../../../shops/contracts/shops.persistence.js';
import { coverImageUrl } from '../../domain/value-objects/product-image.js';
import { persistedImages } from './catalog-persistence.shared.js';

@Injectable()
export class PrismaCatalogPurchasingReader
  implements CatalogPurchasingReader, CatalogVariants
{
  constructor(private readonly prisma: PrismaService) {}

  async findVariantShops(ids: readonly string[]) {
    const rows = await this.prisma.catalogVariant.findMany({
      where: { id: { in: [...new Set(ids)] } },
      select: { id: true, product: { select: { shopId: true } } },
    });
    return rows.map((row) => ({
      variantId: row.id,
      shopId: row.product.shopId,
    }));
  }

  async findPurchasableVariants(ids: readonly string[]) {
    return this.prisma.$transaction(async (tx) => {
      const rows = await tx.catalogVariant.findMany({
        where: {
          id: { in: [...ids] },
          isActive: true,
          priceAmount: { gt: 0 },
          currency: 'VND',
          product: {
            status: 'PUBLISHED',
            OR: [{ shopId: null }, { shop: sellableShopWhere }],
          },
        },
        select: {
          id: true,
          name: true,
          sku: true,
          priceAmount: true,
          images: true,
          product: {
            select: {
              id: true,
              name: true,
              shopId: true,
              version: true,
              images: true,
            },
          },
        },
      });
      return rows.map((row) => ({
        variantId: row.id,
        productId: row.product.id,
        shopId: row.product.shopId,
        productName: row.product.name,
        variantName: row.name,
        sku: row.sku,
        imageUrl: coverImageUrl(
          persistedImages(row.images),
          persistedImages(row.product.images),
        ),
        unitPriceAmount: row.priceAmount,
        currency: 'VND' as const,
        productVersion: row.product.version,
      }));
    });
  }
}
