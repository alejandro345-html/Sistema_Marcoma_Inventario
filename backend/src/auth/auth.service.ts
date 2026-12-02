
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  // Iniciar sesión
  async login(dto: LoginDto) {
    // Validar las credenciales mediante UsuariosService
    const usuario = await this.usuariosService.validarCredenciales(
      dto.usuario,
      dto.clave,
    );

    if (!usuario) {
      throw new UnauthorizedException(
        'Usuario o contraseña incorrectos',
      );
    }

    // Información que se guardará dentro del token
    const payload = {
      sub: usuario.id,
      usuario: usuario.usuario,
      rol: usuario.rol,
    };

    // Generar token JWT
    const accessToken = await this.jwtService.signAsync(payload);

    // Devolver token y datos del usuario
    return {
      access_token: accessToken,
      usuario: {
        id: usuario.id,
        usuario: usuario.usuario,
        email: usuario.email,
        rol: usuario.rol,
      },
    };
  }
}
