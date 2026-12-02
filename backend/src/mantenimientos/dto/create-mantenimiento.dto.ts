import {
  IsInt,
  IsString,
  IsNotEmpty,
  IsDateString,
  IsNumber,
  IsEnum,
  Min,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import {
  EstadoMantenimiento,
  TipoMantenimiento,
} from '../entities/mantenimiento.entity';

export class CreateMantenimientoDto {
  @ApiProperty({
    description: 'ID del activo al que se realizará el mantenimiento',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_activo: number;

  @ApiProperty({
    description: 'Descripción del mantenimiento realizado o pendiente',
    example: 'Revisión del equipo, limpieza y reemplazo de componentes',
  })
  @IsString()
  @IsNotEmpty()
  descripcion: string;

  @ApiProperty({
    description: 'Fecha programada o realizada del mantenimiento',
    example: '2026-11-26',
  })
  @IsDateString()
  fecha_mantenimiento: string;

  @ApiProperty({
    description: 'Costo del mantenimiento en bolivianos',
    example: 150,
  })
  @IsNumber()
  @Min(0)
  costo: number;

  @ApiProperty({
    description: 'Estado actual del mantenimiento',
    enum: EstadoMantenimiento,
    example: EstadoMantenimiento.PENDIENTE,
  })
  @IsEnum(EstadoMantenimiento)
  estado: EstadoMantenimiento;

  @ApiProperty({
    description: 'Tipo de mantenimiento',
    enum: TipoMantenimiento,
    example: TipoMantenimiento.PREVENTIVO,
  })
  @IsEnum(TipoMantenimiento)
  tipo: TipoMantenimiento;

  @ApiProperty({
    description: 'ID del usuario que registra el mantenimiento',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_usuario: number;
}
