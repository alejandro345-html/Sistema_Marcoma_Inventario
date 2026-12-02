import { Transform } from 'class-transformer';

import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoriaDto {
  @ApiProperty({
    description: 'Nombre de la categoría',
    example: 'Equipos informáticos',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @ApiPropertyOptional({
    description: 'Descripción de la categoría',
    example: 'Equipos informáticos y periféricos de la institución.',
  })
  @IsOptional()
  @IsString()
  descripcion?: string;
}
