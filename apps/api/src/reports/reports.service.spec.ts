import { PrismaService } from '../prisma/prisma.service';
import { ReportsService } from './reports.service';

type FindMany = jest.Mock<Promise<unknown[]>, [unknown?]>;

function createPrismaMock() {
  const findMany = (): FindMany => jest.fn<Promise<unknown[]>, [unknown?]>();

  return {
    account: { findMany: findMany() },
    transaction: { findMany: findMany() },
    loanInstallment: { findMany: findMany() },
    debtRecord: { findMany: findMany() },
    asset: { findMany: findMany() },
  };
}

describe('ReportsService', () => {
  it('derives the financial overview from independently queried ledgers', async () => {
    const prisma = createPrismaMock();
    prisma.account.findMany.mockResolvedValue([
      { currentBalance: '1200000' },
      { currentBalance: '-200000' },
    ]);
    prisma.transaction.findMany.mockResolvedValue([
      { type: 'INCOME', amount: '800000' },
      { type: 'EXPENSE', amount: '250000' },
    ]);
    prisma.loanInstallment.findMany.mockResolvedValue([
      { status: 'PENDING', amount: '300000' },
      { status: 'PAID', amount: '900000' },
    ]);
    prisma.debtRecord.findMany.mockResolvedValue([
      { type: 'OWES_ME', amount: '500000', settledAmount: '100000' },
      { type: 'I_OWE', amount: '350000', settledAmount: '50000' },
    ]);
    prisma.asset.findMany.mockResolvedValue([{ totalValue: '2000000' }]);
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

    expect(prisma.account.findMany).toHaveBeenCalledWith({
      where: { userId: 'user-1' },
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
      where: { userId: 'user-2' },
      orderBy: { date: 'asc' },
    });
  });

  it('groups category totals and returns the largest amount first', async () => {
    const prisma = createPrismaMock();
    prisma.transaction.findMany.mockResolvedValue([
      {
        categoryId: 'food',
        category: { name: 'خوراک' },
        type: 'EXPENSE',
        amount: '150000',
      },
      {
        categoryId: 'food',
        category: { name: 'خوراک' },
        type: 'EXPENSE',
        amount: '70000',
      },
      {
        categoryId: 'salary',
        category: { name: 'حقوق' },
        type: 'INCOME',
        amount: '2000000',
      },
    ]);
    const service = new ReportsService(prisma as unknown as PrismaService);

    await expect(service.categories('user-3')).resolves.toEqual([
      { category: 'حقوق', amount: 2000000, type: 'INCOME' },
      { category: 'خوراک', amount: 220000, type: 'EXPENSE' },
    ]);
  });
});
