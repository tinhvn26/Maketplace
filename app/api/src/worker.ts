import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { InventoryWorkerModule } from './modules/inventory/inventory.worker.module.js';

@Module({ imports: [ConfigModule.forRoot(), InventoryWorkerModule] })
class WorkerModule {}

const app = await NestFactory.createApplicationContext(WorkerModule);
app.enableShutdownHooks();
