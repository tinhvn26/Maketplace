import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
  StreamableFile,
  UnauthorizedException,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsUUID, ValidateIf } from 'class-validator';
import type { Response } from 'express';
import { MediaService } from '../../../application/media.service.js';
import type { MediaActor } from '../../../contracts/media.api.js';
import { MEDIA_MAX_BYTES } from '../../../domain/entities/media-asset.js';
import { MediaValidationError } from '../../../domain/errors/media.errors.js';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedRequest } from '../../../../identity/contracts/identity.http.js';
import { MediaAuthenticatedGuard } from '../guards/media-authenticated.guard.js';
import { MediaExceptionFilter } from '../filters/media-exception.filter.js';
import { isUserRole } from '../../../../identity/contracts/identity.roles.js';

class UploadMediaRequest {
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID('4', { message: 'shopId phải là UUID phiên bản 4 hợp lệ.' })
  shopId?: string;
}

interface UploadedImage {
  buffer: Buffer;
}

@Controller('media/assets')
@UseGuards(MediaAuthenticatedGuard)
@UseFilters(MediaExceptionFilter)
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post()
  @Throttle({ default: { limit: 30 } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MEDIA_MAX_BYTES, files: 1, fields: 1, parts: 2 },
    }),
  )
  async upload(
    @Req() request: AuthenticatedRequest,
    @Body() body: UploadMediaRequest,
    @UploadedFile() file?: UploadedImage,
  ) {
    if (!file) throw new MediaValidationError('Cần tệp ảnh');
    return this.media.upload(
      body.shopId ?? null,
      this.actor(request),
      file.buffer,
    );
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<void> {
    await this.media.delete(id, this.actor(request));
  }

  private actor(request: AuthenticatedRequest): MediaActor {
    if (!request.userId || !isUserRole(request.role))
      throw new UnauthorizedException();
    return { userId: request.userId, role: request.role };
  }
}

@Controller('media/assets')
@UseFilters(MediaExceptionFilter)
export class MediaPublicController {
  constructor(private readonly media: MediaService) {}

  @Get(':id/original')
  async original(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.file(id, false, response);
  }

  @Get(':id/thumbnail')
  async thumbnail(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.file(id, true, response);
  }

  private async file(id: string, thumbnail: boolean, response: Response) {
    const image = await this.media.read(id, thumbnail);
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'public, max-age=300');
    return new StreamableFile(Buffer.from(image.bytes), {
      type: image.mimeType,
      length: image.bytes.byteLength,
    });
  }
}
