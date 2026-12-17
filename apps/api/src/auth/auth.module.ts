import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      useFactory: () => {
        const {
          JWT_ACCESS_SECRET: access,
          JWT_REFRESH_SECRET: refresh,
          NODE_ENV,
        } = process.env;
        if (
          (access && access === refresh) ||
          (NODE_ENV === 'production' &&
            [access, refresh].some(
              (s) => !s?.trim() || s.startsWith('change-me-'),
            ))
        )
          throw new Error('Configure separate JWT access and refresh secrets');
        return {
          secret: access ?? 'change-me-access',
          signOptions: { expiresIn: '1d' as const },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [JwtAuthGuard, JwtModule],
})
export class AuthModule {}
