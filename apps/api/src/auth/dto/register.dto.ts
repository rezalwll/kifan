import { RequiredText } from '../../common/finance/validation.js';
import { IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';

export enum PreferredCurrency {
  TOMAN = 'TOMAN',
  RIAL = 'RIAL',
}

export class RegisterDto {
  @RequiredText()
  fullName!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsEnum(PreferredCurrency)
  preferredCurrency: PreferredCurrency = PreferredCurrency.TOMAN;
}
