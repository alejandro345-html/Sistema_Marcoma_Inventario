import {
  IsInt,
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  Min,
  MaxLength,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBajaDto {
  @ApiProperty({
    description: 'ID del activo que será dado de baja',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_activo: number;

  @ApiProperty({
    description: 'Motivo por el cual se realiza la baja del activo',
    example: 'Deterioro permanente del equipo',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  motivo: string;

  @ApiPropertyOptional({
    description: 'Observaciones adicionales sobre la baja',
    example: 'El equipo presenta fallas irreparables y no puede utilizarse',
  })
  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiProperty({
    description: 'Fecha en la que se realiza la baja del activo',
    example: '2026-11-26',
  })
  @IsDateString()
  fecha_baja: string;

  @ApiProperty({
    description: 'ID del usuario que registra la baja',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_usuario: number;
}