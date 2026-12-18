import { RequiredText, Amount } from '../../common/finance/validation.js';
import { DebtStatus, DebtType } from '@pooliva/db';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateDebtDto {
  @RequiredText()
  personId!: string;

  @IsEnum(DebtType)
  type!: DebtType;

  @Amount()
  amount!: string;

  @IsOptional()
  @IsDateString({ strict: true })
  dueDate?: string;

  @IsOptional()
  @IsEnum(DebtStatus)
  status?: DebtStatus;

  @IsOptional()
  @Amount('nonnegative')
  settledAmount?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
