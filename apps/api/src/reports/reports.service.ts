import { Injectable } from '@nestjs/common';
import { Prisma } from '@pooliva/db';
import { PrismaService } from '../prisma/prisma.service.js';

// Keep the existing numeric response for safe values, avoid rounding large totals.
function amount(value: Prisma.Decimal | null) {
  if (!value) return 0;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : value.toString();
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  private async currency(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { preferredCurrency: true },
    });
    return user.preferredCurrency;
  }

  async overview(userId: string) {
    const currency = await this.currency(userId);
    const [accounts, transactions, loans, debts, assets] =
      await this.prisma.$transaction(
        [
          this.prisma.account.aggregate({
            where: { userId, currency },
            _sum: { currentBalance: true },
          }),
          this.prisma.transaction.groupBy({
            by: ['type'],
            orderBy: { type: 'asc' },
            where: {
              userId,
              account: { userId, currency },
              type: { in: ['EXPENSE', 'INCOME'] },
            },
            _sum: { amount: true },
          }),
          this.prisma.loanInstallment.aggregate({
            where: {
              userId,
              status: { not: 'PAID' },
              loan: { userId, status: 'ACTIVE' },
            },
            _sum: { amount: true },
          }),
          this.prisma.debtRecord.groupBy({
            by: ['type'],
            orderBy: { type: 'asc' },
            where: { userId },
            _sum: { amount: true, settledAmount: true },
          }),
          this.prisma.asset.aggregate({
            where: { userId },
            _sum: { totalValue: true },
          }),
        ],
        { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
      );

    const totalBalance = accounts._sum.currentBalance ?? new Prisma.Decimal(0);
    const assetsValue = assets._sum.totalValue ?? new Prisma.Decimal(0);
    const outstanding = (type: 'I_OWE' | 'OWES_ME') => {
      const sums = debts.find((row) => row.type === type)?._sum;
      return new Prisma.Decimal(sums?.amount ?? 0).minus(
        sums?.settledAmount ?? 0,
      );
    };
    const receivables = outstanding('OWES_ME');
    const payables = outstanding('I_OWE');

    return {
      موجودی_کل: amount(totalBalance),
      درآمد: amount(
        transactions.find((row) => row.type === 'INCOME')?._sum?.amount ?? null,
      ),
      هزینه: amount(
        transactions.find((row) => row.type === 'EXPENSE')?._sum?.amount ??
          null,
      ),
      اقساط_باقی‌مانده: amount(loans._sum.amount),
      طلب: amount(receivables),
      بدهی: amount(payables),
      ارزش_دارایی: amount(assetsValue),
      ارزش_خالص: amount(
        totalBalance.plus(assetsValue).plus(receivables).minus(payables),
      ),
    };
  }

  async activity(userId: string) {
    const currency = await this.currency(userId);
    const where = { userId, account: { userId, currency } };
    const now = new Date();
    const since = new Date(now.getTime() - 31 * 86400000);
    const [accounts, recent, flow] = await this.prisma.$transaction([
      this.prisma.account.findMany({
        where: { userId, currency },
        orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
        select: { id: true, name: true, currentBalance: true },
      }),
      this.prisma.transaction.findMany({
        where,
        orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
        take: 5,
        select: {
          id: true,
          type: true,
          date: true,
          amount: true,
          description: true,
          account: { select: { name: true } },
          category: { select: { name: true } },
        },
      }),
      this.prisma.transaction.findMany({
        where: {
          ...where,
          type: { in: ['INCOME', 'EXPENSE'] },
          date: { gte: since, lte: now },
        },
        select: { type: true, amount: true, date: true },
      }),
    ]);
    return { accounts, recent, flow, asOf: now };
  }

  async cashflow(userId: string) {
    const currency = await this.currency(userId);
    const transactions = await this.prisma.transaction.findMany({
      where: { userId, account: { userId, currency } },
      select: { date: true, type: true, amount: true },
      orderBy: { date: 'asc' },
    });
    return transactions.map((item) => ({
      ...item,
      amount: amount(item.amount),
    }));
  }

  async categories(userId: string) {
    const currency = await this.currency(userId);
    const totals = await this.prisma.transaction.groupBy({
      by: ['categoryId', 'type'],
      where: { userId, category: { userId }, account: { userId, currency } },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
    });
    const categories = await this.prisma.category.findMany({
      where: { userId },
      select: { id: true, name: true },
    });
    const names = new Map(categories.map((item) => [item.id, item.name]));
    return totals.map((item) => ({
      category: names.get(item.categoryId!) ?? 'بدون دسته‌بندی',
      type: item.type,
      amount: amount(item._sum.amount),
    }));
  }
}
