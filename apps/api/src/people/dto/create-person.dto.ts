import { RequiredText } from '../../common/finance/validation.js';
import { IsOptional, IsString } from 'class-validator';

export class CreatePersonDto {
  @RequiredText()
  name!: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
