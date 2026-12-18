import { RequiredText, Amount } from '../../common/finance/validation.js';
import { AssetType } from '@pooliva/db';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateAssetDto {
  @IsEnum(AssetType)
  type!: AssetType;

  @RequiredText()
  name!: string;

  @Amount('quantity')
  quantity!: string;

  @RequiredText()
  unit!: string;

  @Amount('nonnegative')
  unitValue!: string;

  @IsOptional()
  @Amount('nonnegative')
  totalValue?: string;

  @IsOptional()
  @IsDateString({ strict: true })
  acquisitionDate?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
