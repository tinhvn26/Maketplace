import type {
  AccountActionMessage,
  AccountActionMessageBuilder,
  AccountActionMessageInput,
} from '../../application/ports/account-action-message-builder.js';

export class PlainTextAccountActionMessageBuilder implements AccountActionMessageBuilder {
  constructor(private readonly publicAppUrl?: string) {}

  build({
    purpose,
    token,
    expiresInMinutes,
  }: AccountActionMessageInput): AccountActionMessage {
    const details = {
      VERIFY_EMAIL: {
        subject: 'Xác minh email Marketplate',
        path: 'verify-email',
        instruction: 'Xác minh địa chỉ email của bạn',
      },
      RESET_PASSWORD: {
        subject: 'Đặt lại mật khẩu Marketplate',
        path: 'reset-password',
        instruction: 'Đặt lại mật khẩu của bạn',
      },
      CHANGE_EMAIL: {
        subject: 'Xác nhận email mới cho Marketplate',
        path: 'change-email',
        instruction: 'Xác nhận địa chỉ email mới của bạn',
      },
    }[purpose];
    const destination =
      purpose === 'RESET_PASSWORD'
        ? `OTP: ${token}\nNhập mã gồm 6 chữ số này trong Marketplate để đặt mật khẩu mới.`
        : this.publicAppUrl
          ? `${this.publicAppUrl.replace(/\/+$/, '')}/${details.path}?token=${encodeURIComponent(token)}`
          : `Mã xác nhận: ${token}`;
    const lifetime =
      expiresInMinutes === 24 * 60 ? '24 giờ' : `${expiresInMinutes} phút`;

    return {
      subject: details.subject,
      text: `${details.instruction}:\n${destination}\n\nYêu cầu này hết hạn sau ${lifetime}. Nếu bạn không gửi yêu cầu này, hãy bỏ qua email.`,
    };
  }
}
