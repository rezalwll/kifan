import { assetValue } from '../common/finance/validation.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAssetDto } from './dto/create-asset.dto.js';
import { UpdateAssetDto } from './dto/update-asset.dto.js';

@Injectable()
export class AssetsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.asset.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const asset = await this.prisma.asset.findFirst({ where: { id, userId } });
    if (!asset) throw new NotFoundException('دارایی پیدا نشد');
    return asset;
  }

  create(userId: string, dto: CreateAssetDto) {
    return this.prisma.asset.create({
      data: {
        userId,
        ...dto,
        totalValue: assetValue(dto.quantity, dto.unitValue),
        acquisitionDate: dto.acquisitionDate
          ? new Date(dto.acquisitionDate)
          : undefined,
      },
    });
  }

  async update(userId: string, id: string, dto: UpdateAssetDto) {
    const existing = await this.findOne(userId, id);
    return this.prisma.asset.update({
      where: { id, userId },
      data: {
        ...dto,
        totalValue: assetValue(
          dto.quantity ?? existing.quantity,
          dto.unitValue ?? existing.unitValue,
        ),
        acquisitionDate: dto.acquisitionDate
          ? new Date(dto.acquisitionDate)
          : undefined,
      },
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.asset.delete({ where: { id, userId } });
    return { message: 'دارایی حذف شد' };
  }
}
