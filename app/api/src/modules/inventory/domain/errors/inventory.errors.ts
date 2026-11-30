export class InventoryValidationError extends Error {
  readonly code = 'INVALID_INVENTORY_INPUT';
  constructor(message = 'Dữ liệu tồn kho không hợp lệ') {
    super(message);
    this.name = 'InventoryValidationError';
  }
}

export class InventoryNotFoundError extends Error {
  readonly code = 'INVENTORY_NOT_FOUND';
  constructor(message = 'Không tìm thấy dữ liệu tồn kho') {
    super(message);
    this.name = 'InventoryNotFoundError';
  }
}

export class InventoryAccessDeniedError extends Error {
  readonly code = 'INVENTORY_ACCESS_DENIED';
  constructor(message = 'Cần quyền quản trị viên') {
    super(message);
    this.name = 'InventoryAccessDeniedError';
  }
}

export class InventoryConflictError extends Error {
  readonly code: string = 'INVENTORY_CONFLICT';
  constructor(message = 'Dữ liệu tồn kho xung đột với dữ liệu đã có') {
    super(message);
    this.name = 'InventoryConflictError';
  }
}

/** Optimistic-lock loss; callers retry the whole unit of work. */
export class InventoryVersionConflictError extends InventoryConflictError {
  override readonly code = 'INVENTORY_VERSION_CONFLICT';
  constructor(message = 'Tồn kho đã thay đổi; hãy tải lại trước khi thử lại') {
    super(message);
    this.name = 'InventoryVersionConflictError';
  }
}

/** The client sent an outdated version; retrying the same request cannot succeed. */
export class InventoryStaleVersionError extends InventoryConflictError {
  override readonly code = 'INVENTORY_STALE_VERSION';
  constructor(message = 'Tồn kho đã thay đổi; hãy tải lại trước khi thử lại') {
    super(message);
    this.name = 'InventoryStaleVersionError';
  }
}

export class InsufficientStockError extends InventoryConflictError {
  override readonly code = 'INSUFFICIENT_STOCK';
  constructor(message = 'Không đủ hàng trong kho') {
    super(message);
    this.name = 'InsufficientStockError';
  }
}

export class ReservationStateError extends InventoryConflictError {
  override readonly code = 'INVALID_RESERVATION_STATE';
  constructor(message = 'Không thể thay đổi lượt giữ hàng ở trạng thái hiện tại') {
    super(message);
    this.name = 'ReservationStateError';
  }
}

export class IdempotencyConflictError extends InventoryConflictError {
  override readonly code = 'IDEMPOTENCY_CONFLICT';
  constructor(
    message = 'Khoá idempotency đã được dùng cho một yêu cầu khác',
  ) {
    super(message);
    this.name = 'IdempotencyConflictError';
  }
}
