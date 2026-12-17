import { Global, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { PrismaFilter } from './prisma.filter.js';
import { PrismaService } from './prisma.service.js';

@Global()
@Module({
  providers: [PrismaService, { provide: APP_FILTER, useClass: PrismaFilter }],
  exports: [PrismaService],
})
export class PrismaModule {}
