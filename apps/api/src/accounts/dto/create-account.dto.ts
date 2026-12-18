import { RequiredText, Amount } from '../../common/finance/validation.js';
import { AccountType, Currency } from '@pooliva/db';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateAccountDto {
  @RequiredText()
  name!: string;

  @IsEnum(AccountType)
  type!: AccountType;

  @Amount('signed')
  initialBalance!: string;

  @IsOptional()
  @IsEnum(Currency)
  currency?: Currency;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
