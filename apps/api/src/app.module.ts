import { AssetsModule } from './assets/assets.module';
import { Module } from '@nestjs/common';
import { ChecksModule } from './checks/checks.module';
import { ConfigModule } from '@nestjs/config';
import { DebtsModule } from './debts/debts.module';
import { GoalsModule } from './goals/goals.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AccountsModule } from './accounts/accounts.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { HealthModule } from './health/health.module';
import { LoansModule } from './loans/loans.module';
import { PeopleModule } from './people/people.module';
import { PrismaModule } from './prisma/prisma.module';
import { ReportsModule } from './reports/reports.module';
import { TransactionsModule } from './transactions/transactions.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    HealthModule,
    AccountsModule,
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
