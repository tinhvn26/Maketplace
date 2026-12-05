import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';

import { IdentityModule } from './modules/identity/identity.module.js';
import { CatalogModule } from './modules/catalog/catalog.module.js';
import { InventoryHttpModule } from './modules/inventory/inventory.http.module.js';
import { InventoryWorkerModule } from './modules/inventory/inventory.worker.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';

export const { ObserveModule, ObserveInstrument } =
  createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY,
      appSecret: process.env.OBSERVE_APP_SECRET,
      serviceId: 'marketplate-api',
    }),

    ConfigModule.forRoot(),
    IdentityModule,
    CatalogModule,
    InventoryHttpModule,
    OrdersModule,

    ...(process.env.INVENTORY_EMBEDDED_WORKER === 'false'
      ? []
      : [InventoryWorkerModule]),
  ],
})
export class AppModule {}