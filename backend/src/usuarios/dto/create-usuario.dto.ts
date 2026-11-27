import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsEnum,
  MinLength,
  MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';
import { RolUsuario } from '../entities/usuario.entity';

export class CreateUsuarioDto {
  @ApiProperty({
    description: 'Nombre de usuario para iniciar sesión',
    example: 'admin',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  usuario: string;

  @ApiProperty({
    description: 'Contraseña del usuario, mínimo 8 caracteres',
    example: 'Admin12345',
  })
  @IsString()
  @MinLength(8)
  clave: string;

  @ApiProperty({
    description: 'Correo electrónico del usuario',
    example: 'admin@example.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Rol asignado al usuario',
    enum: RolUsuario,
    example: RolUsuario.ADMINISTRADOR,
  })
  @IsEnum(RolUsuario)
  rol: RolUsuario;
}