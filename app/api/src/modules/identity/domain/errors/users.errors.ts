export class UserUnavailableError extends Error {
  readonly code = 'USER_UNAVAILABLE';
  constructor() {
    super('Tài khoản không tồn tại hoặc không còn hoạt động');
    this.name = 'UserUnavailableError';
  }
}

export class EmptyProfileUpdateError extends Error {
  readonly code = 'EMPTY_PROFILE_UPDATE';
  constructor() {
    super('Cần cung cấp ít nhất một trường để cập nhật hồ sơ');
    this.name = 'EmptyProfileUpdateError';
  }
}

export class InvalidAccountInputError extends Error {
  readonly code = 'INVALID_ACCOUNT_INPUT';
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAccountInputError';
  }
}

export class IncorrectPasswordError extends Error {
  readonly code = 'INCORRECT_PASSWORD';
  constructor() {
    super('Mật khẩu hiện tại không đúng');
    this.name = 'IncorrectPasswordError';
  }
}

export class AccountChangedError extends Error {
  readonly code = 'ACCOUNT_CHANGED';
  constructor() {
    super('Tài khoản đã thay đổi trong lúc xử lý; hãy đăng nhập lại rồi thử lại');
    this.name = 'AccountChangedError';
  }
}

export class UserNotFoundError extends Error {
  readonly code = 'USER_NOT_FOUND';
  constructor() {
    super('Không tìm thấy người dùng');
    this.name = 'UserNotFoundError';
  }
}

export class AdminRequiredError extends Error {
  readonly code = 'ADMIN_REQUIRED';
  constructor() {
    super('Cần tài khoản quản trị viên đang hoạt động');
    this.name = 'AdminRequiredError';
  }
}

export class LastAdminError extends Error {
  readonly code = 'LAST_ACTIVE_ADMIN';
  constructor() {
    super('Không thể khoá, hạ quyền hoặc xoá quản trị viên đang hoạt động cuối cùng');
    this.name = 'LastAdminError';
  }
}
