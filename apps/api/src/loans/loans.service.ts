import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { type Loan, Prisma } from '@pooliva/db';
import { ownedAccount } from '../common/finance/relations.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { UpdateLoanDto } from './dto/update-loan.dto.js';

import {
  gregorianInstallmentDates,
  persianInstallmentDates,
} from './installment-dates.js';

const installments = { orderBy: { installmentNumber: 'asc' } } as const;

function schedule(loan: Loan) {
  const { startDate, monthlyDueDay, userId, numberOfInstallments } = loan;
  const dates =
    loan.installmentCalendar === 'PERSIAN'
      ? persianInstallmentDates(startDate, monthlyDueDay, numberOfInstallments)
      : gregorianInstallmentDates(
          startDate,
          monthlyDueDay,
          numberOfInstallments,
        );
  return dates.map((dueDate, index) => ({
    userId,
    loanId: loan.id,
    installmentNumber: index + 1,
    dueDate,
    amount: loan.installmentAmount,
    ...(loan.status === 'PAID' ? { status: 'PAID' as const } : {}),
  }));
}

@Injectable()
export class LoansService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.loan.findMany({
      where: { userId },
      include: { installments },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const loan = await this.prisma.loan.findFirst({
      where: { id, userId },
      include: { installments },
    });
    if (!loan) throw new NotFoundException('وام پیدا نشد');
    return loan;
  }

  create(userId: string, dto: CreateLoanDto) {
    return this.prisma.$transaction(async (tx) => {
      if (dto.paymentAccountId != null)
        await ownedAccount(tx, userId, dto.paymentAccountId);
      const loan = await tx.loan.create({
        data: { ...dto, userId, startDate: new Date(dto.startDate) },
      });
      await tx.loanInstallment.createMany({ data: schedule(loan) });
      return tx.loan.findUniqueOrThrow({
        where: { id: loan.id, userId },
        include: { installments },
      });
    });
  }

  update(userId: string, id: string, dto: UpdateLoanDto) {
    return this.prisma.$transaction(
      async (tx) => {
        if (dto.paymentAccountId != null)
          await ownedAccount(tx, userId, dto.paymentAccountId);
        const current = await tx.loan.findFirst({ where: { id, userId } });
        if (!current) throw new NotFoundException('وام پیدا نشد');
        const loan = await tx.loan.update({
          where: { id, userId },
          data: {
            ...dto,
            startDate: dto.startDate ? new Date(dto.startDate) : undefined,
          },
        });
        const where = { userId, loanId: id };
        if (
          !loan.installmentAmount.eq(current.installmentAmount) ||
          loan.monthlyDueDay !== current.monthlyDueDay ||
          loan.installmentCalendar !== current.installmentCalendar ||
          loan.startDate.getTime() !== current.startDate.getTime() ||
          loan.numberOfInstallments !== current.numberOfInstallments
        ) {
          if (
            await tx.loanInstallment.findFirst({
              where: {
                ...where,
                OR: [{ status: 'PAID' }, { transactionId: { not: null } }],
              },
            })
          ) {
            throw new BadRequestException(
              'برنامه اقساط پرداخت‌شده قابل بازنویسی نیست',
            );
          }
          await tx.loanInstallment.deleteMany({ where });
          await tx.loanInstallment.createMany({ data: schedule(loan) });
        } else if (dto.status === 'PAID') {
          await tx.loanInstallment.updateMany({
            where: { ...where, status: { not: 'PAID' } },
            data: { status: 'PAID', paidDate: new Date() },
          });
        }
        return loan;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.loan.delete({ where: { id, userId } });
    return { message: 'وام حذف شد' };
  }

  payInstallment(userId: string, id: string) {
    return this.prisma.$transaction(
      async (tx) => {
        const installment = await tx.loanInstallment.findFirst({
          where: { id, userId, loan: { userId, status: { not: 'CANCELLED' } } },
        });
        if (!installment) throw new NotFoundException('قسط موردنظر پیدا نشد');
        if (installment.status === 'PAID') return installment;
        const paid = await tx.loanInstallment.update({
          where: { id, userId },
          data: { status: 'PAID', paidDate: new Date() },
        });
        await tx.loan.updateMany({
          where: {
            userId,
            id: paid.loanId,
            installments: { none: { status: { not: 'PAID' } } },
          },
          data: { status: 'PAID' },
        });
        return paid;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }
}
