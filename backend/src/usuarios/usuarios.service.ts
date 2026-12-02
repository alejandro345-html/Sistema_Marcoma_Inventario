import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Usuario } from './entities/usuario.entity';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  // Evita devolver la contraseña en las respuestas
  private ocultarClave(usuario: Usuario) {
    const { clave: _clave, ...datos } = usuario;
    return datos;
  }

  async create(dto: CreateUsuarioDto) {
    const existente = await this.usuariosRepository.findOne({
      where: [{ usuario: dto.usuario }, { email: dto.email }],
    });

    if (existente) {
      throw new ConflictException(
        'El nombre de usuario o correo electrónico ya está registrado',
      );
    }

    const claveHash = await bcrypt.hash(dto.clave, 10);

    const nuevoUsuario = this.usuariosRepository.create({
      ...dto,
      clave: claveHash,
    });

    const guardado = await this.usuariosRepository.save(nuevoUsuario);

    return this.ocultarClave(guardado);
  }

  async findAll() {
    const usuarios = await this.usuariosRepository.find({
      order: { id: 'ASC' },
    });

    return usuarios.map((usuario) => this.ocultarClave(usuario));
  }

  async findOne(id: number) {
    const usuario = await this.usuariosRepository.findOneBy({ id });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return this.ocultarClave(usuario);
  }

  async update(id: number, dto: UpdateUsuarioDto) {
    const usuario = await this.usuariosRepository.findOneBy({ id });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (dto.usuario || dto.email) {
      const existente = await this.usuariosRepository.findOne({
        where: [
          ...(dto.usuario ? [{ usuario: dto.usuario }] : []),
          ...(dto.email ? [{ email: dto.email }] : []),
        ],
      });

      if (existente && existente.id !== id) {
        throw new ConflictException(
          'El nombre de usuario o correo electrónico ya está registrado',
        );
      }
    }

    const datos = { ...dto };

    if (dto.clave) {
      datos.clave = await bcrypt.hash(dto.clave, 10);
    }

    Object.assign(usuario, datos);

    const actualizado = await this.usuariosRepository.save(usuario);

    return this.ocultarClave(actualizado);
  }

  async remove(id: number) {
    const usuario = await this.usuariosRepository.findOneBy({ id });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    usuario.estado = false;

    await this.usuariosRepository.save(usuario);

    return {
      mensaje: 'Usuario desactivado correctamente',
    };
  }
  // Valida las credenciales para iniciar sesión
  async validarCredenciales(usuario: string, clave: string) {
    const usuarioEncontrado = await this.usuariosRepository.findOne({
      where: { usuario },
    });

    // Verificar que exista y esté activo
    if (!usuarioEncontrado || !usuarioEncontrado.estado) {
      return null;
    }

    // Comparar la contraseña ingresada con el hash almacenado
    const claveValida = await bcrypt.compare(clave, usuarioEncontrado.clave);

    if (!claveValida) {
      return null;
    }

    // Devolver los datos sin incluir la contraseña
    return this.ocultarClave(usuarioEncontrado);
  }
}
