import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { CurrentUser } from '../interfaces/current-user.interface.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user?: CurrentUser;
    }>();
    const token = /^Bearer +([^ ]+)$/i.exec(
      request.headers.authorization ?? '',
    )?.[1];

    if (!token) {
      throw new UnauthorizedException('نشست کاربر معتبر نیست');
    }

    try {
      request.user = this.jwtService.verify<CurrentUser>(token, {
        algorithms: ['HS256'],
      });
      if (!request.user.sub || typeof request.user.sub !== 'string')
        throw new UnauthorizedException();
      return true;
    } catch {
      throw new UnauthorizedException('توکن دسترسی معتبر نیست');
    }
  }
}
