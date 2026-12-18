import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUserDecorator } from '../common/decorators/current-user.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { CurrentUser } from '../common/interfaces/current-user.interface.js';
import { ReportsService } from './reports.service.js';

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('overview')
  overview(@CurrentUserDecorator() user: CurrentUser) {
    return this.reportsService.overview(user.sub);
  }

  @Get('cashflow')
  cashflow(@CurrentUserDecorator() user: CurrentUser) {
    return this.reportsService.cashflow(user.sub);
  }

  @Get('activity')
  activity(@CurrentUserDecorator() user: CurrentUser) {
    return this.reportsService.activity(user.sub);
  }

  @Get('categories')
  categories(@CurrentUserDecorator() user: CurrentUser) {
    return this.reportsService.categories(user.sub);
  }
}
