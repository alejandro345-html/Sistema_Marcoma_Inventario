import {
  IsInt,
  IsString,
  IsNotEmpty,
  IsEnum,
  Min,
  IsOptional,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoMovimiento } from '../entities/movimiento.entity';

export class CreateMovimientoDto {
  @ApiProperty({
    description: 'ID del activo sobre el cual se realizará el movimiento',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_activo: number;

  @ApiPropertyOptional({
    description: 'ID de la ubicación de origen del activo',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  id_ubicacion_origen?: number;

  @ApiProperty({
    description: 'ID de la ubicación de destino del activo',
    example: 2,
  })
  @IsInt()
  @Min(1)
  id_ubicacion_destino: number;

  @ApiPropertyOptional({
    description: 'ID del responsable de origen',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  id_responsable_origen?: number;

  @ApiPropertyOptional({
    description: 'ID del responsable de destino',
    example: 2,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  id_responsable_destino?: number;

  @ApiProperty({
    description: 'Tipo de movimiento que se realizará',
    enum: TipoMovimiento,
    example: TipoMovimiento.TRASLADO,
  })
  @IsEnum(TipoMovimiento)
  tipo: TipoMovimiento;

  @ApiProperty({
    description: 'Motivo por el cual se realiza el movimiento',
    example: 'Traslado del equipo al laboratorio de informática',
  })
  @IsString()
  @IsNotEmpty()
  motivo: string;

  @ApiProperty({
    description: 'ID del usuario que registra el movimiento',
    example: 1,
  })
  @IsInt()
  @Min(1)
  id_usuario: number;
}