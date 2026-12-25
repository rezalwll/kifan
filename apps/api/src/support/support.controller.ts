import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PageQuery } from '../admin/query.dto.js';
import { CurrentUserDecorator } from '../common/decorators/current-user.decorator.js';
import { AdminGuard } from '../common/guards/admin.guard.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { CurrentUser } from '../common/interfaces/current-user.interface.js';
import { notifySupportReply } from './support-email.js';
import {
  CreateTicketDto,
  InboxQuery,
  ReplyDto,
  UpdateTicketDto,
} from './support.dto.js';
import { SupportService } from './support.service.js';

@ApiTags('support')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('support/tickets')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get()
  list(@CurrentUserDecorator() user: CurrentUser, @Query() query: PageQuery) {
    return this.support.own(user.sub, query.page);
  }

  @Post()
  create(
    @CurrentUserDecorator() user: CurrentUser,
    @Body() dto: CreateTicketDto,
  ) {
    return this.support.create(user.sub, dto);
  }

  @Get(':id')
  find(@CurrentUserDecorator() user: CurrentUser, @Param('id') id: string) {
    return this.support.find(id, user.sub);
  }

  @Post(':id/replies')
  reply(
    @CurrentUserDecorator() user: CurrentUser,
    @Param('id') id: string,
    @Body() dto: ReplyDto,
  ) {
    return this.support.reply(id, user.sub, dto.message, false);
  }

  @Patch(':id/resolve')
  resolve(@CurrentUserDecorator() user: CurrentUser, @Param('id') id: string) {
    return this.support.resolve(id, user.sub);
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('admin/support')
export class AdminSupportController {
  constructor(private readonly support: SupportService) {}

  @Get()
  list(@Query() query: InboxQuery) {
    return this.support.inbox(query);
  }

  @Get(':id')
  find(@Param('id') id: string) {
    return this.support.find(id);
  }

  @Post(':id/replies')
  async reply(
    @CurrentUserDecorator() user: CurrentUser,
    @Param('id') id: string,
    @Body() dto: ReplyDto,
  ) {
    const ticket = await this.support.reply(id, user.sub, dto.message, true);
    void notifySupportReply(ticket);
    return ticket;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
    return this.support.update(id, dto);
  }
}
