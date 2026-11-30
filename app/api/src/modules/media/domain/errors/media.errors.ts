export class MediaValidationError extends Error {
  readonly code = 'INVALID_MEDIA_INPUT';
}

export class MediaNotFoundError extends Error {
  readonly code = 'MEDIA_NOT_FOUND';

  constructor(message = 'Không tìm thấy tệp media') {
    super(message);
  }
}

export class MediaForbiddenError extends Error {
  readonly code = 'MEDIA_FORBIDDEN';

  constructor(message = 'Tệp media không khả dụng cho cửa hàng này') {
    super(message);
  }
}

export class MediaInUseError extends Error {
  readonly code = 'MEDIA_IN_USE';

  constructor(message = 'Tệp media vẫn đang được sử dụng') {
    super(message);
  }
}
