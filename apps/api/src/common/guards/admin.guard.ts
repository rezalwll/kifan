import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CurrentUser } from '../interfaces/current-user.interface.js';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly db: PrismaService) {}

  async canActivate(context: ExecutionContext) {
    const { user } = context.switchToHttp().getRequest<{ user: CurrentUser }>();
    const account = await this.db.user.findUnique({
      where: { id: user.sub },
      select: { isAdmin: true },
    });
    if (!account?.isAdmin)
      throw new ForbiddenException('دسترسی مدیریت لازم است');
    return true;
  }
}
