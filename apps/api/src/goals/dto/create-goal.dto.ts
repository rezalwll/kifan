import { RequiredText, Amount } from '../../common/finance/validation.js';
import { GoalStatus } from '@pooliva/db';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateGoalDto {
  @RequiredText()
  name!: string;

  @Amount()
  targetAmount!: string;

  @IsOptional()
  @Amount('nonnegative')
  currentAmount?: string;

  @IsOptional()
  @IsDateString({ strict: true })
  targetDate?: string;

  @IsOptional()
  @IsString()
  linkedAccountId?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;
}
