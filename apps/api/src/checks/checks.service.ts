import { ownedPerson } from '../common/finance/relations.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCheckDto } from './dto/create-check.dto.js';
import { UpdateCheckDto } from './dto/update-check.dto.js';

@Injectable()
export class ChecksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.check.findMany({
      where: { userId },
      include: { person: true },
      orderBy: { dueDate: 'asc' },
    });
  }

  async findOne(userId: string, id: string) {
    const record = await this.prisma.check.findFirst({ where: { id, userId } });
    if (!record) throw new NotFoundException('چک موردنظر پیدا نشد');
    return record;
  }

  async create(userId: string, dto: CreateCheckDto) {
    await ownedPerson(this.prisma, userId, dto.personId);
    return this.prisma.check.create({
      data: {
        userId,
        type: dto.type,
        amount: dto.amount,
        checkNumber: dto.checkNumber,
        bankName: dto.bankName,
        personId: dto.personId,
        dueDate: new Date(dto.dueDate),
        status: dto.status,
        note: dto.note,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateCheckDto) {
    await ownedPerson(this.prisma, userId, dto.personId);
    await this.findOne(userId, id);
    return this.prisma.check.update({
      where: { id, userId },
      data: {
        ...dto,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.check.delete({ where: { id, userId } });
    return { message: 'چک حذف شد' };
  }
}
