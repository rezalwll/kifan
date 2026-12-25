import { Module } from '@nestjs/common';
import { AdminGuard } from '../common/guards/admin.guard.js';
import {
  AdminSupportController,
  SupportController,
} from '../support/support.controller.js';
import { SupportService } from '../support/support.service.js';
import { AdminController, AnalyticsController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

@Module({
  controllers: [
    AdminController,
    AnalyticsController,
    SupportController,
    AdminSupportController,
  ],
  providers: [AdminGuard, AdminService, SupportService],
})
export class AdminModule {}
