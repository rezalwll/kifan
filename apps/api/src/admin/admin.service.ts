import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ticketPreview } from '../support/support.service.js';
import { pageSize, type SearchQuery } from './query.dto.js';

const trackedRoutes = new Set([
  '/dashboard',
  '/accounts',
  '/transactions',
  '/reports',
  '/assets',
  '/goals',
  '/debts',
  '/loans',
  '/checks',
  '/categories',
  '/people',
  '/support',
  '/admin',
  '/admin/support',
  '/admin/users',
]);
const dayMs = 86_400_000;

function utcDay(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

@Injectable()
export class AdminService {
  constructor(private readonly db: PrismaService) {}

  async record(userId: string, type: 'view' | 'heartbeat', path?: string) {
    const now = new Date();
    if (type === 'heartbeat') {
      await this.db.user.update({
        where: { id: userId },
        data: { lastSeenAt: now, totalActiveSeconds: { increment: 60 } },
      });
      return;
    }

    const route = path?.replace(/^(\/(?:admin\/)?support)\/[^/]+$/, '$1/:id');
    if (
      !route ||
      (!trackedRoutes.has(route) &&
        !['/support/:id', '/admin/support/:id'].includes(route))
    )
      throw new BadRequestException('مسیر بازدید معتبر نیست');
    const day = utcDay(now);
    await this.db.$transaction([
      this.db.user.update({
        where: { id: userId },
        data: { lastSeenAt: now, totalPageViews: { increment: 1 } },
      }),
      this.db.routeUsageDaily.upsert({
        where: { day_path: { day, path: route } },
        create: { day, path: route, pageViews: 1 },
        update: { pageViews: { increment: 1 } },
      }),
    ]);
  }

  async dashboard() {
    const now = new Date();
    const week = new Date(now.getTime() - 7 * dayMs);
    const month = new Date(utcDay(now).getTime() - 29 * dayMs);
    const [
      userCount,
      newUsers,
      activeUsers,
      totals,
      openTickets,
      dailyViews,
      popularRoutes,
      recentTickets,
    ] = await Promise.all([
      this.db.user.count(),
      this.db.user.count({ where: { createdAt: { gte: week } } }),
      this.db.user.count({ where: { lastSeenAt: { gte: week } } }),
      this.db.user.aggregate({
        _sum: { totalPageViews: true, totalActiveSeconds: true },
      }),
      this.db.supportTicket.count({
        where: { status: { in: ['OPEN', 'IN_PROGRESS', 'WAITING_ON_USER'] } },
      }),
      this.db.routeUsageDaily.groupBy({
        by: ['day'],
        where: { day: { gte: month } },
        _sum: { pageViews: true },
        orderBy: { day: 'asc' },
      }),
      this.db.routeUsageDaily.groupBy({
        by: ['path'],
        where: { day: { gte: month } },
        take: 8,
        _sum: { pageViews: true },
        orderBy: [{ _sum: { pageViews: 'desc' } }, { path: 'asc' }],
      }),
      this.db.supportTicket.findMany({
        orderBy: [{ lastMessageAt: 'desc' }, { id: 'desc' }],
        take: 5,
        include: ticketPreview,
      }),
    ]);
    const viewsByDay = new Map(
      dailyViews.map(({ day, _sum }) => [day.getTime(), _sum.pageViews ?? 0]),
    );
    return {
      userCount,
      newUsers,
      activeUsers,
      openTickets,
      recentTickets,
      pageViews: totals._sum.totalPageViews ?? 0,
      activeSeconds: totals._sum.totalActiveSeconds ?? 0,
      dailyViews: dailyViews.length
        ? Array.from({ length: 30 }, (_, index) => {
            const time = month.getTime() + index * dayMs;
            return { day: new Date(time), views: viewsByDay.get(time) ?? 0 };
          })
        : [],
      popularRoutes: popularRoutes.map(({ path, _sum }) => ({
        path,
        views: _sum.pageViews ?? 0,
      })),
    };
  }

  async users({ q, page }: SearchQuery) {
    const match = q ? { contains: q, mode: 'insensitive' as const } : undefined;
    const where = match
      ? { OR: [{ fullName: match }, { email: match }] }
      : undefined;
    const [items, total] = await this.db.$transaction([
      this.db.user.findMany({
        where,
        take: pageSize,
        skip: (page - 1) * pageSize,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        select: {
          id: true,
          fullName: true,
          email: true,
          isAdmin: true,
          createdAt: true,
          lastSeenAt: true,
          totalPageViews: true,
          totalActiveSeconds: true,
        },
      }),
      this.db.user.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }
}
