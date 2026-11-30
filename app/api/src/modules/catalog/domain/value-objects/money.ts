import { CatalogValidationError } from '../errors/catalog.errors.js';

export class Money {
  readonly currency = 'VND' as const;

  private constructor(readonly amount: number) {
    Object.freeze(this);
  }

  static vnd(amount: number): Money {
    if (!Number.isInteger(amount) || amount < 0 || amount > 2_147_483_647) {
      throw new CatalogValidationError(
        'Giá VND phải là số nguyên từ 0 đến 2147483647',
      );
    }
    return new Money(amount);
  }
}
