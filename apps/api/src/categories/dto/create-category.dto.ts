import { RequiredText, Amount } from '../../common/finance/validation.js';
import { CategoryType } from '@pooliva/db';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @RequiredText()
  name!: string;

  @IsEnum(CategoryType)
  type!: CategoryType;

  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @Amount('nonnegative')
  monthlyDefaultBudget?: string;
}
