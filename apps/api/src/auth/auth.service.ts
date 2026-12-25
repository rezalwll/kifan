import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { starterCategories } from '../common/finance/starter-data.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

const profile = {
  id: true,
  fullName: true,
  email: true,
  preferredCurrency: true,
  isAdmin: true,
} as const;

@Injectable()
export class AuthService {
  private readonly refreshSecret =
    process.env.JWT_REFRESH_SECRET ?? 'change-me-refresh';

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (
      await this.prisma.user.findUnique({
        where: { email },
        select: { id: true },
      })
    ) {
      throw new ConflictException('این ایمیل قبلا ثبت شده است');
    }
    const user = await this.prisma.user.create({
      data: {
        fullName: dto.fullName.trim(),
        email,
        passwordHash: await argon2.hash(dto.password),
        preferredCurrency: dto.preferredCurrency,
        settings: { create: { currency: dto.preferredCurrency } },
        accounts: {
          create: {
            name: 'کیف پول روزانه',
            type: 'WALLET',
            initialBalance: '0',
            currentBalance: '0',
            currency: dto.preferredCurrency,
          },
        },
        categories: { createMany: { data: starterCategories() } },
      },
      select: profile,
    });
    return this.issueTokens(user);
  }

  async login(dto: LoginDto) {
    const account = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      select: { ...profile, passwordHash: true },
    });
    if (
      !account ||
      !(await argon2.verify(account.passwordHash, dto.password))
    ) {
      throw new UnauthorizedException('ایمیل یا رمز عبور نادرست است');
    }
    const { id, email, fullName, preferredCurrency, isAdmin } = account;
    return this.issueTokens({
      id,
      email,
      fullName,
      preferredCurrency,
      isAdmin,
    });
  }

  async refresh(refreshToken: string) {
    const session = await this.session(refreshToken);
    if (!session) throw new UnauthorizedException('نشست منقضی شده است');
    return this.issueTokens(session.user, session.id);
  }

  async logout(refreshToken: string) {
    const session = await this.session(refreshToken);
    if (session)
      await this.prisma.refreshToken.deleteMany({
        where: { id: session.id, userId: session.user.id },
      });
    return { message: 'خروج با موفقیت انجام شد' };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: profile,
    });
    if (!user) throw new UnauthorizedException('نشست معتبر نیست');
    return user;
  }

  private async session(token: string) {
    let claims: { sub: string; jti?: string };
    try {
      claims = await this.jwtService.verifyAsync(token, {
        secret: this.refreshSecret,
        algorithms: ['HS256'],
      });
    } catch {
      return null;
    }
    if (!claims.sub || typeof claims.sub !== 'string') return null;

    // Legacy sessions have no jti. Limit verification to this user's unexpired sessions.
    const candidates = await this.prisma.refreshToken.findMany({
      where: {
        id: claims.jti,
        userId: claims.sub,
        expiresAt: { gt: new Date() },
      },
      select: { id: true, tokenHash: true, user: { select: profile } },
    });
    for (const session of candidates) {
      if (await argon2.verify(session.tokenHash, token)) return session;
    }
    return null;
  }

  private async issueTokens(
    user: {
      id: string;
      email: string;
      fullName: string;
      preferredCurrency: string;
      isAdmin: boolean;
    },
    previousId?: string,
  ) {
    const id = randomUUID();
    const payload = { sub: user.id, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload, {
      jwtid: randomUUID(),
    });
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.refreshSecret,
      expiresIn: '30d',
      jwtid: id,
    });
    const tokenHash = await argon2.hash(refreshToken);
    await this.prisma.$transaction(async (tx) => {
      if (previousId) {
        const result = await tx.refreshToken.deleteMany({
          where: {
            id: previousId,
            userId: user.id,
            expiresAt: { gt: new Date() },
          },
        });
        if (result.count !== 1)
          throw new UnauthorizedException('نشست معتبر نیست');
      }
      await tx.refreshToken.create({
        data: {
          id,
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 30 * 86400000),
        },
      });
    });
    return { accessToken, refreshToken, user };
  }
}
