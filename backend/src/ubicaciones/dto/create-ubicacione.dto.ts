
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
} from 'class-validator';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

export class CreateUbicacionDto {
  @ApiProperty({
    description: 'Nombre de la ubicación física',
    example: 'Laboratorio de Informática',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @ApiProperty({
    description: 'Tipo de ambiente o ubicación',
    example: 'Laboratorio',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tipo: string;

  @ApiPropertyOptional({
    description: 'Descripción adicional de la ubicación',
    example: 'Ambiente destinado a actividades informáticas.',
  })
  @IsOptional()
  @IsString()
  descripcion?: string;
}
