import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { databaseAdapter, PrismaClient } from '@pooliva/db';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({ adapter: databaseAdapter() });
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
  async onModuleInit() {
    await this.$connect();
  }
}
