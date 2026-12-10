import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseFilters,
  UseGuards,
} from '@nestjs/common';
import { AdminRoleGuard } from '../../../../identity/contracts/identity.http.js';
import { ShopsService } from '../../../application/shops.service.js';
import type { ShopActor } from '../../../contracts/shops.api.js';
import { CurrentShopActor } from '../decorators/shop-actor.decorator.js';
import {
  ListShopsRequest,
  UpdateShopStatusRequest,
} from '../dto/shops.requests.js';
import { ShopsExceptionFilter } from '../filters/shops-exception.filter.js';
import { ShopsAuthenticatedGuard } from '../guards/shops-authenticated.guard.js';

@Controller('admin/shops')
@UseGuards(ShopsAuthenticatedGuard, AdminRoleGuard)
@UseFilters(ShopsExceptionFilter)
export class AdminShopsController {
  constructor(private readonly shops: ShopsService) {}
  @Get()
  list(@Query() query: ListShopsRequest, @CurrentShopActor() actor: ShopActor) {
    return this.shops.listForAdmin(query, actor);
  }
  @Patch(':id/status')
  status(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() input: UpdateShopStatusRequest,
    @CurrentShopActor() actor: ShopActor,
  ) {
    return this.shops.setStatus(id, input, actor);
  }
}
