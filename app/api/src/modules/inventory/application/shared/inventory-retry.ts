import { InventoryVersionConflictError } from '../../domain/errors/inventory.errors.js';

export async function retryOnConflict<T>(
  operation: () => Promise<T>,
  attempts = 3,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (
        !(error instanceof InventoryVersionConflictError) ||
        attempt >= attempts
      )
        throw error;
    }
  }
}
