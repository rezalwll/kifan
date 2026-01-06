import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async overview(userId: string) {
    const [accounts, transactions, loans, debts, assets] = await Promise.all([
      this.prisma.account.findMany({ where: { userId } }),
      this.prisma.transaction.findMany({ where: { userId } }),
      this.prisma.loanInstallment.findMany({ where: { userId } }),
      this.prisma.debtRecord.findMany({ where: { userId } }),
      this.prisma.asset.findMany({ where: { userId } }),
    ]);

    const totalBalance = accounts.reduce(
      (sum, item) => sum + Number(item.currentBalance),
      0,
    );
    const income = transactions
      .filter((item) => item.type === 'INCOME')
      .reduce((sum, item) => sum + Number(item.amount), 0);
    const expense = transactions
      .filter((item) => item.type === 'EXPENSE')
      .reduce((sum, item) => sum + Number(item.amount), 0);
    const installmentDue = loans
      .filter((item) => item.status !== 'PAID')
      .reduce((sum, item) => sum + Number(item.amount), 0);
    const receivables = debts
      .filter((item) => item.type === 'OWES_ME')
      .reduce(
        (sum, item) => sum + Number(item.amount) - Number(item.settledAmount),
        0,
      );
    const payables = debts
      .filter((item) => item.type === 'I_OWE')
      .reduce(
        (sum, item) => sum + Number(item.amount) - Number(item.settledAmount),
        0,
      );
    const assetsValue = assets.reduce(
      (sum, item) => sum + Number(item.totalValue),
      0,
    );

    return {
      موجودی_کل: totalBalance,
      درآمد: income,
      هزینه: expense,
      اقساط_باقی‌مانده: installmentDue,
      طلب: receivables,
      بدهی: payables,
      ارزش_دارایی: assetsValue,
      ارزش_خالص: totalBalance + assetsValue + receivables - payables,
    };
  }

  async cashflow(userId: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'asc' },
    });

    return transactions.map((item) => ({
      date: item.date,
      type: item.type,
      amount: Number(item.amount),
    }));
  }

  async categories(userId: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId, categoryId: { not: null } },
      include: { category: true },
    });

    const summary = new Map<
      string,
      { category: string; amount: number; type: string }
    >();

    for (const item of transactions) {
      const key = item.categoryId!;
      const previous = summary.get(key) ?? {
        category: item.category?.name ?? 'بدون دسته‌بندی',
        amount: 0,
        type: item.type,
      };
      previous.amount += Number(item.amount);
      summary.set(key, previous);
    }

    return Array.from(summary.values()).sort((a, b) => b.amount - a.amount);
  }
}
