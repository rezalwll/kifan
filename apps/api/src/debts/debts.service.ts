import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@pooliva/db';
import { ownedPerson } from '../common/finance/relations.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateDebtDto } from './dto/create-debt.dto.js';
import { UpdateDebtDto } from './dto/update-debt.dto.js';

@Injectable()
export class DebtsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.debtRecord.findMany({
      where: { userId },
      include: { person: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const debt = await this.prisma.debtRecord.findFirst({
      where: { id, userId },
    });
    if (!debt) throw new NotFoundException('رکورد بدهی پیدا نشد');
    return debt;
  }

  private settlement(
    amount: string | Prisma.Decimal,
    settled: string | Prisma.Decimal,
    requested?: string,
  ) {
    const paid = new Prisma.Decimal(settled);
    if (paid.gt(amount))
      throw new BadRequestException('مبلغ تسویه از مبلغ بدهی بیشتر است');
    const status = paid.eq(amount)
      ? 'SETTLED'
      : paid.isZero()
        ? 'OPEN'
        : 'PARTIAL';
    if (requested && requested !== status)
      throw new BadRequestException('وضعیت با مبلغ تسویه سازگار نیست');
    return status;
  }
  async create(userId: string, dto: CreateDebtDto) {
    await ownedPerson(this.prisma, userId, dto.personId);
    return this.prisma.debtRecord.create({
      data: {
        userId,
        personId: dto.personId,
        type: dto.type,
        amount: dto.amount,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        status: this.settlement(
          dto.amount,
          dto.settledAmount ?? '0',
          dto.status,
        ),
        settledAmount: dto.settledAmount ?? '0',
        note: dto.note,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateDebtDto) {
    await ownedPerson(this.prisma, userId, dto.personId);
    const existing = await this.findOne(userId, id);
    return this.prisma.debtRecord.update({
      where: { id, userId },
      data: {
        ...dto,
        status: this.settlement(
          dto.amount ?? existing.amount,
          dto.settledAmount ?? existing.settledAmount,
          dto.status,
        ),
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.debtRecord.delete({ where: { id, userId } });
    return { message: 'رکورد بدهی حذف شد' };
  }
}
