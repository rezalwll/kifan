import { SupportCategory, SupportPriority, SupportStatus } from '@pooliva/db';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { SearchQuery } from '../admin/query.dto.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ReplyDto {
  @Transform(trim)
  @IsString()
  @Length(2, 5000, { message: 'پاسخ باید بین ۲ تا ۵۰۰۰ حرف باشد' })
  message!: string;
}

export class CreateTicketDto {
  @IsEnum(SupportCategory)
  category!: SupportCategory;

  @Transform(trim)
  @IsString()
  @Length(3, 120, { message: 'موضوع باید بین ۳ تا ۱۲۰ حرف باشد' })
  subject!: string;

  @Transform(trim)
  @IsString()
  @Length(10, 5000, { message: 'توضیحات باید بین ۱۰ تا ۵۰۰۰ حرف باشد' })
  message!: string;
}

export class InboxQuery extends SearchQuery {
  @IsOptional()
  @IsEnum(SupportStatus)
  status?: SupportStatus;
}

export class UpdateTicketDto {
  @IsEnum(SupportStatus)
  status!: SupportStatus;

  @IsEnum(SupportPriority)
  priority!: SupportPriority;
}
