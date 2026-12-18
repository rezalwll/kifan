import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TransactionType, type Transaction } from '@pooliva/db';
import { ownedAccount, ownedPerson } from '../common/finance/relations.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTransactionDto } from './dto/create-transaction.dto.js';
import { UpdateTransactionDto } from './dto/update-transaction.dto.js';

const relations = {
  account: true,
  toAccount: true,
  category: true,
  person: true,
};

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId },
      include: relations,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(userId: string, id: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { id, userId },
      include: relations,
    });
    if (!transaction) throw new NotFoundException('تراکنش موردنظر پیدا نشد');
    return transaction;
  }

  create(userId: string, dto: CreateTransactionDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.validateLinks(tx, userId, dto);
      const entry = await tx.transaction.create({
        data: {
          ...dto,
          userId,
          date: new Date(dto.date),
          tags: dto.tags ?? [],
        },
      });
      await this.post(tx, entry, 1);
      return entry;
    });
  }

  update(userId: string, id: string, dto: UpdateTransactionDto) {
    return this.prisma.$transaction(
      async (tx) => {
        const existing = await tx.transaction.findFirst({
          where: { id, userId },
        });
        if (!existing) throw new NotFoundException('تراکنش موردنظر پیدا نشد');
        const type = dto.type ?? existing.type;
        const toAccountId =
          dto.toAccountId === undefined && type === 'TRANSFER'
            ? existing.toAccountId
            : (dto.toAccountId ?? null);
        const categoryId =
          dto.categoryId === undefined && type === existing.type
            ? existing.categoryId
            : (dto.categoryId ?? null);
        await this.validateLinks(tx, userId, {
          ...existing,
          ...dto,
          type,
          toAccountId,
          categoryId,
        });

        // Match the version we read so concurrent edits cannot reverse the same posting twice.
        const updated = await tx.transaction.update({
          where: { id, userId, updatedAt: existing.updatedAt },
          data: {
            ...dto,
            toAccountId,
            categoryId,
            date: dto.date ? new Date(dto.date) : undefined,
          },
        });
        await this.post(tx, existing, -1);
        await this.post(tx, updated, 1);
        return updated;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
  }

  remove(userId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.transaction.delete({ where: { id, userId } });
      await this.post(tx, existing, -1);
      return { message: 'تراکنش با موفقیت حذف شد' };
    });
  }

  private async validateLinks(
    tx: Prisma.TransactionClient,
    userId: string,
    entry: {
      type: TransactionType;
      accountId: string;
      toAccountId?: string | null;
      categoryId?: string | null;
      personId?: string | null;
    },
  ) {
    const { type, accountId, toAccountId, categoryId, personId } = entry;
    const source = await ownedAccount(tx, userId, accountId);
    if (type === 'TRANSFER') {
      if (!toAccountId || accountId === toAccountId)
        throw new BadRequestException('برای انتقال دو حساب متفاوت انتخاب کنید');
      const target = await ownedAccount(tx, userId, toAccountId);
      if (source.currency !== target.currency)
        throw new BadRequestException('واحد پول دو حساب باید یکسان باشد');
    } else if (toAccountId != null)
      throw new BadRequestException('حساب مقصد فقط برای انتقال معتبر است');
    if (categoryId != null) {
      const category = await tx.category.findFirst({
        where: { id: categoryId, userId },
        select: { type: true },
      });
      if (!category) throw new NotFoundException('دسته‌بندی پیدا نشد');
      if (category.type !== type)
        throw new BadRequestException('نوع دسته‌بندی با تراکنش هماهنگ نیست');
    }
    await ownedPerson(tx, userId, personId);
  }

  private async post(
    tx: Prisma.TransactionClient,
    entry: Transaction,
    direction: 1 | -1,
  ) {
    const { type, userId, accountId, toAccountId, amount } = entry;
    const value = amount.times(direction);
    await tx.account.update({
      where: { id: accountId, userId },
      data: {
        currentBalance: {
          increment: type === 'INCOME' ? value : value.negated(),
        },
      },
    });
    if (type === 'TRANSFER' && toAccountId) {
      await tx.account.update({
        where: { id: toAccountId, userId },
        data: { currentBalance: { increment: value } },
      });
    }
  }
}
