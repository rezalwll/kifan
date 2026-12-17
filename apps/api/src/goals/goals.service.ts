import { ownedAccount } from '../common/finance/relations.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';

@Injectable()
export class GoalsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const goal = await this.prisma.goal.findFirst({ where: { id, userId } });
    if (!goal) throw new NotFoundException('هدف مالی پیدا نشد');
    return goal;
  }

  async create(userId: string, dto: CreateGoalDto) {
    if (dto.linkedAccountId != null)
      await ownedAccount(this.prisma, userId, dto.linkedAccountId);
    return this.prisma.goal.create({
      data: {
        userId,
        ...dto,
        currentAmount: dto.currentAmount ?? '0',
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateGoalDto) {
    if (dto.linkedAccountId != null)
      await ownedAccount(this.prisma, userId, dto.linkedAccountId);
    await this.findOne(userId, id);
    return this.prisma.goal.update({
      where: { id, userId },
      data: {
        ...dto,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.goal.delete({ where: { id, userId } });
    return { message: 'هدف مالی حذف شد' };
  }
}
