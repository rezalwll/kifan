import { RequiredText, Amount } from '../../common/finance/validation.js';
import { InstallmentCalendar, LoanStatus } from '@pooliva/db';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateLoanDto {
  @RequiredText()
  name!: string;

  @Amount()
  principalAmount!: string;

  @Amount()
  installmentAmount!: string;

  @IsInt()
  @Min(1)
  @Max(1200)
  numberOfInstallments!: number;

  @IsDateString({ strict: true })
  startDate!: string;

  @IsInt()
  @Min(1)
  @Max(31)
  monthlyDueDay!: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(InstallmentCalendar)
  installmentCalendar?: InstallmentCalendar;

  @IsOptional()
  @Amount('rate')
  interestRate?: string;

  @IsOptional()
  @IsString()
  paymentAccountId?: string;

  @IsOptional()
  @IsEnum(LoanStatus)
  status?: LoanStatus;

  @IsOptional()
  @IsString()
  notes?: string;
}
