export class CatalogValidationError extends Error {
  readonly code = 'INVALID_CATALOG_INPUT';

  constructor(message = 'Dữ liệu sản phẩm không hợp lệ') {
    super(message);
    this.name = 'CatalogValidationError';
  }
}

export class CatalogNotFoundError extends Error {
  readonly code = 'CATALOG_NOT_FOUND';

  constructor(message = 'Không tìm thấy dữ liệu') {
    super(message);
    this.name = 'CatalogNotFoundError';
  }
}

export class CatalogConflictError extends Error {
  readonly code: string = 'CATALOG_CONFLICT';

  constructor(
    message = 'Dữ liệu xung đột với dữ liệu đã có',
  ) {
    super(message);
    this.name = 'CatalogConflictError';
  }
}

export class CatalogVersionConflictError extends CatalogConflictError {
  override readonly code = 'CATALOG_VERSION_CONFLICT';

  constructor(message = 'Dữ liệu đã thay đổi; hãy tải lại trước khi thử lại') {
    super(message);
    this.name = 'CatalogVersionConflictError';
  }
}

export class CatalogStateError extends CatalogConflictError {
  override readonly code = 'CATALOG_INVALID_STATE';

  constructor(
    message = 'Không thể thực hiện thao tác ở trạng thái hiện tại của sản phẩm',
  ) {
    super(message);
    this.name = 'CatalogStateError';
  }
}
