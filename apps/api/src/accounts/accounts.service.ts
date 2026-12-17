import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAccountDto } from './dto/create-account.dto.js';
import { UpdateAccountDto } from './dto/update-account.dto.js';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.account.findMany({
      where: { userId },
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(userId: string, id: string) {
    const account = await this.prisma.account.findFirst({
      where: { id, userId },
    });
    if (!account) {
      throw new NotFoundException('حساب موردنظر پیدا نشد');
    }
    return account;
  }

  async create(userId: string, dto: CreateAccountDto) {
    return this.prisma.account.create({
      data: {
        userId,
        name: dto.name,
        type: dto.type,
        initialBalance: dto.initialBalance,
        currentBalance: dto.initialBalance,
        currency:
          dto.currency ??
          (
            await this.prisma.user.findUniqueOrThrow({
              where: { id: userId },
              select: { preferredCurrency: true },
            })
          ).preferredCurrency,
        color: dto.color,
        icon: dto.icon,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateAccountDto) {
    const existing = await this.findOne(userId, id);
    return this.prisma.account.update({
      where: { id, userId, initialBalance: existing.initialBalance },
      data: dto.initialBalance
        ? {
            ...dto,
            currentBalance: {
              decrement: existing.initialBalance.minus(dto.initialBalance),
            },
          }
        : dto,
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    const result = await this.prisma.account.deleteMany({
      where: {
        id,
        userId,
        transactions: { none: {} },
        transfersTo: { none: {} },
        recurringRules: { none: {} },
        loans: { none: {} },
        goals: { none: {} },
      },
    });
    if (!result.count)
      throw new ConflictException('حساب هنوز به سوابق مالی متصل است');
    return { message: 'حساب با موفقیت حذف شد' };
  }
}
