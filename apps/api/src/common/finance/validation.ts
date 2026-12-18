import { BadRequestException } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';
import { Prisma } from '@pooliva/db';

function normalizeDigits(value: unknown) {
  if (typeof value !== 'string') return value;
  const ascii = value
    .trim()
    .replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 15))
    .replace('٫', '.');
  return /^-?\d{1,3}([,٬]\d{3})+(\.\d+)?$/.test(ascii)
    ? ascii.replace(/[,٬]/g, '')
    : ascii;
}

const patterns = {
  positive: /^(?=.*[1-9])\d{1,16}$/,
  nonnegative: /^\d{1,16}$/,
  signed: /^-?\d{1,16}$/,
  quantity: /^(?=.*[1-9])\d{1,14}(?:\.\d{1,4})?$/,
  rate: /^\d{1,3}(?:\.\d{1,2})?$/,
};

export function Amount(
  kind: keyof typeof patterns = 'positive',
): PropertyDecorator {
  return (target, key) => {
    Transform(({ value }) => normalizeDigits(value))(target, key);
    Matches(patterns[kind], {
      message:
        kind === 'positive'
          ? 'مبلغ باید عدد صحیح و بزرگ‌تر از صفر باشد'
          : 'مقدار عددی معتبر نیست',
    })(target, key);
  };
}

export function RequiredText(): PropertyDecorator {
  return (target, key) => {
    Transform(({ value }): unknown =>
      typeof value === 'string' ? value.trim() : value,
    )(target, key);
    Matches(/\S/, { message: 'فیلد الزامی نمی‌تواند خالی باشد' })(target, key);
  };
}

export function assetValue(
  quantity: Prisma.Decimal | string,
  unitValue: Prisma.Decimal | string,
) {
  const total = new Prisma.Decimal(quantity)
    .times(unitValue)
    .toDecimalPlaces(0, Prisma.Decimal.ROUND_HALF_UP);
  if (total.gte('10000000000000000'))
    throw new BadRequestException('ارزش کل از محدوده مجاز بیشتر است');
  return total;
}
