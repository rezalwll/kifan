import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength, ValidateIf } from 'class-validator';
import { CurrentUserDecorator } from '../common/decorators/current-user.decorator.js';
import { AdminGuard } from '../common/guards/admin.guard.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { CurrentUser } from '../common/interfaces/current-user.interface.js';
import { AdminService } from './admin.service.js';
import { SearchQuery } from './query.dto.js';

class UsageDto {
  @IsIn(['view', 'heartbeat'])
  type!: 'view' | 'heartbeat';

  @ValidateIf((dto: UsageDto) => dto.type === 'view')
  @IsString()
  @MaxLength(200)
  path?: string;
}

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly admin: AdminService) {}

  @Post('usage')
  @HttpCode(204)
  record(@CurrentUserDecorator() user: CurrentUser, @Body() dto: UsageDto) {
    return this.admin.record(user.sub, dto.type, dto.path);
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.dashboard();
  }

  @Get('users')
  users(@Query() query: SearchQuery) {
    return this.admin.users(query);
  }
}
