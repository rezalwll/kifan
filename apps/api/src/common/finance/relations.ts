import { NotFoundException } from '@nestjs/common';
import type { Prisma } from '@pooliva/db';

export async function ownedAccount(
  db: Prisma.TransactionClient,
  userId: string,
  id: string,
) {
  const account = await db.account.findFirst({
    where: { id, userId },
    select: { currency: true },
  });
  if (!account) throw new NotFoundException('حساب پیدا نشد');
  return account;
}

export async function ownedPerson(
  db: Prisma.TransactionClient,
  userId: string,
  id?: string | null,
) {
  if (
    id != null &&
    !(await db.person.findFirst({
      where: { id, userId },
      select: { id: true },
    }))
  )
    throw new NotFoundException('فرد پیدا نشد');
}
