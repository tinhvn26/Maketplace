import type {
  CatalogPricing,
  CatalogQuoteRequest,
} from '../../contracts/catalog-pricing.api.js';
import type { CatalogPurchasingReader } from '../ports/catalog-purchasing.reader.js';
import type { CatalogClock } from '../ports/catalog-runtime.js';
import {
  CatalogConflictError,
  CatalogNotFoundError,
  CatalogValidationError,
} from '../../domain/errors/catalog.errors.js';

export class CatalogQuoteService implements CatalogPricing {
  constructor(
    private readonly reader: CatalogPurchasingReader,
    private readonly clock: CatalogClock,
  ) {}

  async quote(input: CatalogQuoteRequest) {
    if (
      !input ||
      !Array.isArray(input.lines) ||
      input.lines.length < 1 ||
      input.lines.length > 100
    )
      throw new CatalogValidationError(
        'Báo giá cần từ 1 đến 100 biến thể không trùng nhau',
      );
    const ids = new Set<string>();
    for (const line of input.lines) {
      if (
        !line ||
        typeof line.variantId !== 'string' ||
        !line.variantId.trim() ||
        line.variantId !== line.variantId.trim() ||
        ids.has(line.variantId) ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 999
      )
        throw new CatalogValidationError(
          'Dòng báo giá không hợp lệ hoặc biến thể bị trùng',
        );
      for (const value of [
        line.expectedProductVersion,
        line.expectedUnitPriceAmount,
      ]) {
        if (
          value !== undefined &&
          (!Number.isSafeInteger(value) || value < 0 || value > 2147483647)
        )
          throw new CatalogValidationError(
            'Giá dự kiến hoặc phiên bản sản phẩm không hợp lệ',
          );
      }
      ids.add(line.variantId);
    }

    const records = await this.reader.findPurchasableVariants([...ids]);
    const byId = new Map(records.map((record) => [record.variantId, record]));

    const lines = input.lines.map((line) => {
      const record = byId.get(line.variantId);
      if (!record)
        throw new CatalogNotFoundError(
          'Một biến thể được yêu cầu hiện không thể mua',
        );
      if (
        (line.expectedProductVersion !== undefined &&
          line.expectedProductVersion !== record.productVersion) ||
        (line.expectedUnitPriceAmount !== undefined &&
          line.expectedUnitPriceAmount !== record.unitPriceAmount)
      )
        throw new CatalogConflictError(
          'Giá hoặc sản phẩm đã thay đổi; hãy lấy lại báo giá',
        );
      return {
        ...record,
        quantity: line.quantity,
        lineTotalAmount: record.unitPriceAmount * line.quantity,
      };
    });

    const totalAmount = lines.reduce(
      (sum, line) => sum + line.lineTotalAmount,
      0,
    );

    if (!Number.isSafeInteger(totalAmount))
      throw new CatalogValidationError('Tổng báo giá quá lớn');

    return {
      lines,
      totalAmount,
      currency: 'VND' as const,
      quotedAt: this.clock.now(),
    };
  }
}
