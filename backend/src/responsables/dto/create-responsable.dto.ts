import {
  IsString,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  IsEmail,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateResponsableDto {
  @ApiProperty({
    description: 'Nombres de la persona responsable',
    example: 'Juan Carlos',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombres: string;

  @ApiProperty({
    description: 'Apellidos de la persona responsable',
    example: 'Pérez López',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellidos: string;

  @ApiProperty({
    description: 'Cargo o función desempeñada en la institución',
    example: 'Docente',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  cargo: string;

  @ApiPropertyOptional({
    description: 'Número de teléfono de la persona responsable',
    example: '71234567',
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  telefono?: string;

  @ApiPropertyOptional({
    description: 'Correo electrónico de la persona responsable',
    example: 'docente@institucion.edu.bo',
  })
  @IsOptional()
  @IsEmail()
  email?: string;
}
