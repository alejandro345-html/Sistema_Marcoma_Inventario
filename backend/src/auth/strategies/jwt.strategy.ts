import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsuariosService } from '../../usuarios/usuarios.service';

interface PayloadJwt {
  sub: number;
  usuario: string;
  rol: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly usuariosService: UsuariosService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: PayloadJwt) {
    try {
      const usuario = await this.usuariosService.findOne(payload.sub);

      if (!usuario.estado) {
        throw new UnauthorizedException('La cuenta está desactivada');
      }

      return {
        id: usuario.id,
        usuario: usuario.usuario,
        email: usuario.email,
        rol: usuario.rol,
      };
    } catch {
      throw new UnauthorizedException('Sesión inválida o expirada');
    }
  }
}
