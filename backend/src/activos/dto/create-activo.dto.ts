import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsInt,
  IsDateString,
  IsEnum,
  MaxLength,
  Min,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoActivo } from '../entities/activo.entity';

export class CreateActivoDto {
  @ApiProperty({
    description: 'Código único de identificación del activo',
    example: 'AF-001',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  codigo: string;

  @ApiProperty({
    description: 'Nombre del activo fijo',
    example: 'Computadora de escritorio',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nombre: string;

  @ApiPropertyOptional({
    description: 'Descripción de las características del activo',
    example: 'Computadora destinada al uso administrativo',
  })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiPropertyOptional({
    description: 'Marca del activo',
    example: 'HP',
  })
  @IsOptional()
  @IsString()
  marca?: string;

  @ApiPropertyOptional({
    description: 'Modelo del activo',
    example: 'ProDesk 400 G5',
  })
  @IsOptional()
  @IsString()
  modelo?: string;

  @ApiPropertyOptional({
    description: 'Número de serie del activo',
    example: 'SN-HP-2026-001',
  })
  @IsOptional()
  @IsString()
  numero_serie?: string;

  @ApiPropertyOptional({
    description: 'Fecha de adquisición del activo',
    example: '2024-03-15',
  })
  @IsOptional()
  @IsDateString()
  fecha_adquisicion?: string;

  @ApiPropertyOptional({
    description: 'Valor monetario del activo',
    example: 4500,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  valor?: number;

  @ApiPropertyOptional({
    description: 'Estado actual del activo',
    enum: EstadoActivo,
  })
  @IsOptional()
  @IsEnum(EstadoActivo)
  estado?: EstadoActivo;

  @ApiProperty({
    description: 'ID de la categoría a la que pertenece el activo',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_categoria: number;

  @ApiProperty({
    description: 'ID de la ubicación donde se encuentra el activo',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_ubicacion: number;

  @ApiPropertyOptional({
    description: 'ID del responsable asignado al activo',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  id_responsable?: number;
}