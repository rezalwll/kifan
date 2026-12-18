import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Prisma } from '@pooliva/db';
import type { Response } from 'express';

const messages: Record<string, [number, string]> = {
  P2002: [409, 'این اطلاعات قبلاً ثبت شده است'],
  P2003: [409, 'این رکورد با اطلاعات دیگری مرتبط است'],
  P2025: [404, 'رکورد موردنظر پیدا نشد یا تغییر کرده است'],
  P2020: [400, 'عدد خارج از محدوده مجاز است'],
  P2034: [409, 'اطلاعات هم‌زمان تغییر کرد. دوباره تلاش کنید.'],
};

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaFilter implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const [statusCode, message] = messages[error.code] ?? [
      500,
      'پردازش اطلاعات انجام نشد',
    ];
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(statusCode)
      .json({ statusCode, message });
  }
}
