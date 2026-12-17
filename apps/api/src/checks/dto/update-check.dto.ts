import { PartialType } from '@nestjs/swagger';
import { CreateCheckDto } from './create-check.dto.js';

export class UpdateCheckDto extends PartialType(CreateCheckDto, {
  skipNullProperties: false,
}) {}
