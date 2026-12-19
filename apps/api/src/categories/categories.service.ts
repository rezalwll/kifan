import { BadRequestException } from '@nestjs/common';
import { Injectable, NotFoundException } from '@nestjs/common';
import { starterCategories } from '../common/finance/starter-data.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.category.findMany({
      where: { userId },
      orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async addStarterCategories(userId: string) {
    const existing = await this.prisma.category.findMany({
      where: { userId },
      select: { name: true, type: true },
    });
    const categoryKey = ({ type, name }: { type: string; name: string }) =>
      type +
      ':' +
      name
        .trim()
        .replace(/ي/g, 'ی')
        .replace(/ك/g, 'ک')
        .replace(/[\s\u200c]+/g, '');
    const present = new Set(existing.map(categoryKey));
    const missing = starterCategories(userId).filter(
      (item) => !present.has(categoryKey(item)),
    );

    const { count } = await this.prisma.category.createMany({
      data: missing.map((category) => ({ ...category, userId })),
      skipDuplicates: true,
    });

    return { added: count, categories: await this.findAll(userId) };
  }

  async findOne(userId: string, id: string) {
    const category = await this.prisma.category.findFirst({
      where: { id, userId },
    });
    if (!category) {
      throw new NotFoundException('دسته‌بندی موردنظر پیدا نشد');
    }
    return category;
  }

  async create(userId: string, dto: CreateCategoryDto) {
    if (dto.parentId != null) await this.findOne(userId, dto.parentId);
    return this.prisma.category.create({
      data: {
        userId,
        name: dto.name,
        type: dto.type,
        parentId: dto.parentId,
        icon: dto.icon,
        color: dto.color,
        monthlyDefaultBudget: dto.monthlyDefaultBudget,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateCategoryDto) {
    if (dto.parentId != null) await this.findOne(userId, dto.parentId);
    if (dto.parentId === id)
      throw new BadRequestException('دسته‌بندی نمی‌تواند والد خودش باشد');
    await this.findOne(userId, id);
    return this.prisma.category.update({
      where: { id, userId },
      data: dto,
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.category.delete({ where: { id, userId } });
    return { message: 'دسته‌بندی با موفقیت حذف شد' };
  }
}
