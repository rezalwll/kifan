import { ConflictException } from '@nestjs/common';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePersonDto } from './dto/create-person.dto.js';
import { UpdatePersonDto } from './dto/update-person.dto.js';

@Injectable()
export class PeopleService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.person.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const person = await this.prisma.person.findFirst({
      where: { id, userId },
    });
    if (!person) throw new NotFoundException('فرد موردنظر پیدا نشد');
    return person;
  }

  create(userId: string, dto: CreatePersonDto) {
    return this.prisma.person.create({ data: { userId, ...dto } });
  }

  async update(userId: string, id: string, dto: UpdatePersonDto) {
    await this.findOne(userId, id);
    return this.prisma.person.update({ where: { id, userId }, data: dto });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    const result = await this.prisma.person.deleteMany({
      where: { id, userId, debts: { none: {} } },
    });
    if (!result.count)
      throw new ConflictException('این فرد سابقه بدهی یا طلب دارد');
    return { message: 'فرد با موفقیت حذف شد' };
  }
}
