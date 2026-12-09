import { Body, Controller, HttpCode, Post, UseFilters } from '@nestjs/common';
import { AccountActionsService } from '../../../application/account-actions/account-actions.service.js';
import {
  AccountActionTokenRequest,
  AccountEmailRequest,
  ResetPasswordRequest,
} from '../dto/account-actions/account-action.request.js';
import { AccountActionsExceptionFilter } from '../filters/account-actions-exception.filter.js';
import { Throttle } from '@nestjs/throttler';

const ACCEPTED_MESSAGE =
  'Nếu tài khoản hợp lệ, một email hướng dẫn sẽ được gửi tới bạn';

@Controller()
@Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })
@UseFilters(AccountActionsExceptionFilter)
export class AccountActionsController {
  constructor(private readonly actions: AccountActionsService) {}

  @Post('auth/forgot-password')
  @HttpCode(202)
  async forgotPassword(
    @Body() body: AccountEmailRequest,
  ): Promise<{ message: string }> {
    await this.actions.requestPasswordReset(body.email);
    return { message: ACCEPTED_MESSAGE };
  }

  @Post('auth/reset-password')
  @HttpCode(204)
  async resetPassword(@Body() body: ResetPasswordRequest): Promise<void> {
    await this.actions.resetPassword(body.email, body.otp, body.newPassword);
  }

  @Post('auth/verification/request')
  @HttpCode(202)
  async requestVerification(
    @Body() body: AccountEmailRequest,
  ): Promise<{ message: string }> {
    await this.actions.requestVerification(body.email);
    return { message: ACCEPTED_MESSAGE };
  }

  @Post('auth/verification/confirm')
  @HttpCode(204)
  async verifyEmail(@Body() body: AccountActionTokenRequest): Promise<void> {
    await this.actions.verifyEmail(body.token);
  }

  @Post('auth/email-change/confirm')
  @HttpCode(204)
  async confirmEmailChange(
    @Body() body: AccountActionTokenRequest,
  ): Promise<void> {
    await this.actions.confirmEmailChange(body.token);
  }
}
