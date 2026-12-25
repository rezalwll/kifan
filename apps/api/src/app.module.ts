import { AssetsModule } from './assets/assets.module.js';
import { Module } from '@nestjs/common';
import { ChecksModule } from './checks/checks.module.js';
import { ConfigModule } from '@nestjs/config';
import { DebtsModule } from './debts/debts.module.js';
import { GoalsModule } from './goals/goals.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AccountsModule } from './accounts/accounts.module.js';
import { AdminModule } from './admin/admin.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { HealthModule } from './health/health.module.js';
import { LoansModule } from './loans/loans.module.js';
import { PeopleModule } from './people/people.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { TransactionsModule } from './transactions/transactions.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    PrismaModule,
    AuthModule,
    HealthModule,
    AccountsModule,
    AdminModule,
    CategoriesModule,
    TransactionsModule,
    ReportsModule,
    PeopleModule,
    DebtsModule,
    ChecksModule,
    AssetsModule,
    GoalsModule,
    LoansModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
