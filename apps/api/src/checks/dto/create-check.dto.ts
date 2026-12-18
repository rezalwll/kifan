import { RequiredText, Amount } from '../../common/finance/validation.js';
import { CheckStatus, CheckType } from '@pooliva/db';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateCheckDto {
  @IsEnum(CheckType)
  type!: CheckType;

  @Amount()
  amount!: string;

  @RequiredText()
  checkNumber!: string;

  @RequiredText()
  bankName!: string;

  @IsOptional()
  @IsString()
  personId?: string;

  @IsDateString({ strict: true })
  dueDate!: string;

  @IsOptional()
  @IsEnum(CheckStatus)
  status?: CheckStatus;

  @IsOptional()
  @IsString()
  note?: string;
}
