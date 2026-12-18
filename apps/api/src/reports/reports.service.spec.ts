import { vi } from 'vitest';
import { Prisma } from '@pooliva/db';
import { PrismaService } from '../prisma/prisma.service.js';
import { ReportsService } from './reports.service.js';

function createPrismaMock() {
  return {
    $transaction: (queries: Promise<unknown>[]) => Promise.all(queries),
    user: {
      findUniqueOrThrow: vi
        .fn()
        .mockResolvedValue({ preferredCurrency: 'TOMAN' }),
    },
    account: { aggregate: vi.fn() },
    transaction: { groupBy: vi.fn(), findMany: vi.fn() },
    loanInstallment: { aggregate: vi.fn() },
    debtRecord: { groupBy: vi.fn() },
    asset: { aggregate: vi.fn() },
    category: { findMany: vi.fn() },
  };
}
describe('ReportsService', () => {
  it('derives the financial overview from independently queried ledgers', async () => {
    const prisma = createPrismaMock();
    prisma.account.aggregate.mockResolvedValue({
      _sum: { currentBalance: new Prisma.Decimal(1000000) },
    });
    prisma.transaction.groupBy.mockResolvedValue([
      { type: 'INCOME', _sum: { amount: '800000' } },
      { type: 'EXPENSE', _sum: { amount: '250000' } },
    ]);
    prisma.loanInstallment.aggregate.mockResolvedValue({
      _sum: { amount: '300000' },
    });
    prisma.debtRecord.groupBy.mockResolvedValue([
      { type: 'OWES_ME', _sum: { amount: '500000', settledAmount: '100000' } },
      { type: 'I_OWE', _sum: { amount: '350000', settledAmount: '50000' } },
    ]);
    prisma.asset.aggregate.mockResolvedValue({
      _sum: { totalValue: new Prisma.Decimal(2000000) },
    });
    const service = new ReportsService(prisma as unknown as PrismaService);

    await expect(service.overview('user-1')).resolves.toEqual({
      موجودی_کل: 1000000,
      درآمد: 800000,
      هزینه: 250000,
      اقساط_باقی‌مانده: 300000,
      طلب: 400000,
      بدهی: 300000,
      ارزش_دارایی: 2000000,
      ارزش_خالص: 3100000,
    });

    expect(prisma.account.aggregate).toHaveBeenCalledWith({
      where: { userId: 'user-1', currency: 'TOMAN' },
      _sum: { currentBalance: true },
    });
  });

  it('keeps cashflow ordered by the persisted transaction date', async () => {
    const prisma = createPrismaMock();
    const date = new Date('2026-08-15T09:30:00Z');
    prisma.transaction.findMany.mockResolvedValue([
      { date, type: 'EXPENSE', amount: '42000' },
    ]);
    const service = new ReportsService(prisma as unknown as PrismaService);

    await expect(service.cashflow('user-2')).resolves.toEqual([
      { date, type: 'EXPENSE', amount: 42000 },
    ]);
    expect(prisma.transaction.findMany).toHaveBeenCalledWith({
      where: {
        userId: 'user-2',
        account: { userId: 'user-2', currency: 'TOMAN' },
      },
      select: { date: true, amount: true, type: true },
      orderBy: { date: 'asc' },
    });
  });

  it('groups category totals and returns the largest amount first', async () => {
    const prisma = createPrismaMock();
    prisma.transaction.groupBy.mockResolvedValue([
      { categoryId: 'salary', type: 'INCOME', _sum: { amount: '2000000' } },
      { categoryId: 'food', type: 'EXPENSE', _sum: { amount: '220000' } },
    ]);
    prisma.category.findMany.mockResolvedValue([
      { id: 'salary', name: 'حقوق' },
      { id: 'food', name: 'خوراک' },
    ]);
    const service = new ReportsService(prisma as unknown as PrismaService);

    await expect(service.categories('user-3')).resolves.toEqual([
      { category: 'حقوق', amount: 2000000, type: 'INCOME' },
      { category: 'خوراک', amount: 220000, type: 'EXPENSE' },
    ]);
  });
});
