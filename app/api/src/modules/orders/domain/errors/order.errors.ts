export class OrderValidationError extends Error {
  readonly code = 'ORDER_INVALID_INPUT';
  constructor(message = 'Dữ liệu đơn hàng không hợp lệ') {
    super(message);
    this.name = 'OrderValidationError';
  }
}

export class OrderNotFoundError extends Error {
  readonly code = 'ORDER_NOT_FOUND';
  constructor(message = 'Không tìm thấy đơn hàng') {
    super(message);
    this.name = 'OrderNotFoundError';
  }
}

export class OrderAccessDeniedError extends Error {
  readonly code = 'ORDER_ACCESS_DENIED';
  constructor(message = 'Bạn không có quyền truy cập đơn hàng này') {
    super(message);
    this.name = 'OrderAccessDeniedError';
  }
}

export class OrderConflictError extends Error {
  readonly code: string = 'ORDER_CONFLICT';
  constructor(message = 'Đơn hàng xung đột với dữ liệu đã có') {
    super(message);
    this.name = 'OrderConflictError';
  }
}

export class OrderVersionConflictError extends OrderConflictError {
  override readonly code = 'ORDER_VERSION_CONFLICT';
  constructor(message = 'Đơn hàng đã thay đổi; hãy tải lại trước khi thử lại') {
    super(message);
    this.name = 'OrderVersionConflictError';
  }
}

export class OrderStateError extends OrderConflictError {
  override readonly code = 'ORDER_STATE_CONFLICT';
  constructor(message = 'Trạng thái đơn hàng không cho phép thay đổi này') {
    super(message);
    this.name = 'OrderStateError';
  }
}

export class OrderIdempotencyConflictError extends OrderConflictError {
  override readonly code = 'ORDER_IDEMPOTENCY_CONFLICT';
  constructor(message = 'Khoá idempotency đã được dùng cho một yêu cầu khác') {
    super(message);
    this.name = 'OrderIdempotencyConflictError';
  }
}

export class OrderPriceChangedError extends OrderConflictError {
  override readonly code = 'ORDER_PRICE_CHANGED';
  constructor(message = 'Giá một sản phẩm đã thay đổi; hãy xem lại giỏ hàng') {
    super(message);
    this.name = 'OrderPriceChangedError';
  }
}

export class OrderItemUnavailableError extends OrderConflictError {
  override readonly code = 'ORDER_ITEM_UNAVAILABLE';
  constructor(message = 'Một sản phẩm không còn được bán') {
    super(message);
    this.name = 'OrderItemUnavailableError';
  }
}

export class OrderOutOfStockError extends OrderConflictError {
  override readonly code = 'ORDER_OUT_OF_STOCK';
  constructor(message = 'Một sản phẩm không đủ hàng') {
    super(message);
    this.name = 'OrderOutOfStockError';
  }
}

export class OrderStockExpiredError extends OrderConflictError {
  override readonly code = 'ORDER_STOCK_EXPIRED';
  constructor(message = 'Thời gian giữ hàng của đơn này đã hết') {
    super(message);
    this.name = 'OrderStockExpiredError';
  }
}

export class OrderAlreadyReviewedError extends OrderConflictError {
  override readonly code = 'ORDER_ALREADY_REVIEWED';
  constructor(message = 'Bạn đã đánh giá sản phẩm này') {
    super(message);
    this.name = 'OrderAlreadyReviewedError';
  }
}
