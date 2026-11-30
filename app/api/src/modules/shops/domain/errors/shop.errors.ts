export class ShopValidationError extends Error {
  readonly code = 'INVALID_SHOP_INPUT';
  constructor(message = 'Dữ liệu cửa hàng không hợp lệ') {
    super(message);
    this.name = 'ShopValidationError';
  }
}

export class ShopNotFoundError extends Error {
  readonly code = 'SHOP_NOT_FOUND';
  constructor(message = 'Không tìm thấy cửa hàng') {
    super(message);
    this.name = 'ShopNotFoundError';
  }
}

export class ShopAccessDeniedError extends Error {
  readonly code = 'SHOP_ACCESS_DENIED';
  constructor(
    message = 'Cần tài khoản chủ cửa hàng hoặc quản trị viên đang hoạt động',
  ) {
    super(message);
    this.name = 'ShopAccessDeniedError';
  }
}

export class ShopConflictError extends Error {
  readonly code: string = 'SHOP_CONFLICT';
  constructor(message = 'Cửa hàng xung đột với dữ liệu đã có') {
    super(message);
    this.name = 'ShopConflictError';
  }
}

export class ShopVersionConflictError extends ShopConflictError {
  override readonly code = 'SHOP_VERSION_CONFLICT';
  constructor(message = 'Cửa hàng đã thay đổi; hãy tải lại trước khi thử lại') {
    super(message);
    this.name = 'ShopVersionConflictError';
  }
}

export class ShopUnavailableError extends ShopConflictError {
  override readonly code = 'SHOP_UNAVAILABLE';
  constructor(message = 'Cửa hàng không hoạt động hoặc không được phép bán') {
    super(message);
    this.name = 'ShopUnavailableError';
  }
}
