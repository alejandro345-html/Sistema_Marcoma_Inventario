import { PartialType } from '@nestjs/mapped-types';
import { CreateResponsableDto } from './create-responsable.dto';
import { IsBoolean, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateResponsableDto extends PartialType(CreateResponsableDto) {
  @ApiPropertyOptional({ description: 'Estado del responsable', example: true })
  @IsOptional()
  @IsBoolean()
  estado?: boolean;
}
