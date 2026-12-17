import { PartialType } from '@nestjs/swagger';
import { CreateDebtDto } from './create-debt.dto.js';

export class UpdateDebtDto extends PartialType(CreateDebtDto, {
  skipNullProperties: false,
}) {}
