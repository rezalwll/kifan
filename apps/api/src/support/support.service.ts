import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@pooliva/db';
import { pageSize } from '../admin/query.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateTicketDto,
  InboxQuery,
  UpdateTicketDto,
} from './support.dto.js';

const userProfile = { fullName: true, email: true } as const;
export const ticketPreview = {
  user: { select: userProfile },
  _count: { select: { messages: true } },
  messages: {
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: 1,
    select: { body: true, isStaff: true },
  },
} satisfies Prisma.SupportTicketInclude;
const ticketThread = {
  user: { select: userProfile },
  messages: {
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: { id: true, body: true, isStaff: true, createdAt: true },
  },
} satisfies Prisma.SupportTicketInclude;

@Injectable()
export class SupportService {
  constructor(private readonly db: PrismaService) {}

  private async list(where: Prisma.SupportTicketWhereInput, page: number) {
    const [items, total] = await this.db.$transaction([
      this.db.supportTicket.findMany({
        where,
        take: pageSize,
        skip: (page - 1) * pageSize,
        orderBy: [{ lastMessageAt: 'desc' }, { id: 'desc' }],
        include: ticketPreview,
      }),
      this.db.supportTicket.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  own(userId: string, page: number) {
    return this.list({ userId }, page);
  }

  inbox({ q, status, page }: InboxQuery) {
    const search = q
      ? { contains: q, mode: 'insensitive' as const }
      : undefined;
    return this.list(
      {
        status,
        OR: search
          ? [
              { subject: search },
              { user: { fullName: search } },
              { user: { email: search } },
            ]
          : undefined,
      },
      page,
    );
  }

  create(userId: string, dto: CreateTicketDto) {
    return this.db.supportTicket.create({
      data: {
        userId,
        category: dto.category,
        subject: dto.subject,
        messages: { create: { authorId: userId, body: dto.message } },
      },
      select: { id: true },
    });
  }

  async find(id: string, userId?: string) {
    const ticket = await this.db.supportTicket.findFirst({
      where: { id, userId },
      include: ticketThread,
    });
    if (!ticket) throw new NotFoundException('درخواست پشتیبانی پیدا نشد');
    return ticket;
  }

  async reply(id: string, authorId: string, body: string, isStaff: boolean) {
    const where = { id, userId: isStaff ? undefined : authorId };
    return this.db.$transaction(async (tx) => {
      const { count } = await tx.supportTicket.updateMany({
        where: { ...where, status: { not: 'CLOSED' } },
        data: {
          status: isStaff ? 'WAITING_ON_USER' : 'OPEN',
          lastMessageAt: new Date(),
        },
      });
      if (!count) {
        if (!(await tx.supportTicket.count({ where })))
          throw new NotFoundException('درخواست پشتیبانی پیدا نشد');
        throw new ConflictException('این گفت‌وگو بسته شده است');
      }

      await tx.supportMessage.create({
        data: { ticketId: id, authorId, body, isStaff },
      });
      return tx.supportTicket.findUniqueOrThrow({
        where: { id },
        include: ticketThread,
      });
    });
  }

  async resolve(id: string, userId: string) {
    const { count } = await this.db.supportTicket.updateMany({
      where: { id, userId, status: { not: 'CLOSED' } },
      data: { status: 'RESOLVED' },
    });
    if (!count) {
      await this.find(id, userId);
      throw new ConflictException('این گفت‌وگو بسته شده است');
    }
    return this.find(id, userId);
  }

  update(id: string, dto: UpdateTicketDto) {
    return this.db.supportTicket.update({
      where: { id },
      data: dto,
      include: ticketThread,
    });
  }
}
