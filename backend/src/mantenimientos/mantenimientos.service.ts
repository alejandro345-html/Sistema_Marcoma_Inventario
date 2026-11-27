import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Mantenimiento } from './entities/mantenimiento.entity';
import { Activo } from '../activos/entities/activo.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { CreateMantenimientoDto } from './dto/create-mantenimiento.dto';
import { UpdateMantenimientoDto } from './dto/update-mantenimiento.dto';

@Injectable()
export class MantenimientosService {
  constructor(
    @InjectRepository(Mantenimiento)
    private readonly mantenimientosRepository: Repository<Mantenimiento>,

    @InjectRepository(Activo)
    private readonly activosRepository: Repository<Activo>,

    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async create(dto: CreateMantenimientoDto) {
    const activo = await this.activosRepository.findOneBy({
      id: dto.id_activo,
    });

    if (!activo) {
      throw new NotFoundException('Activo no encontrado');
    }

    if (activo.estado === 'Dado de baja') {
      throw new NotFoundException(
        'No se puede registrar mantenimiento para un activo dado de baja',
      );
    }

    const usuario = await this.usuariosRepository.findOneBy({
      id: dto.id_usuario,
      estado: true,
    });

    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado o desactivado');
    }

    const mantenimiento = this.mantenimientosRepository.create({
      descripcion: dto.descripcion,
      fecha_mantenimiento: dto.fecha_mantenimiento,
      costo: dto.costo ?? 0,
      estado: dto.estado,
      activo,
      usuario,
    });

    return this.mantenimientosRepository.save(mantenimiento);
  }

  async findAll() {
    return this.mantenimientosRepository.find({
      relations: {
        activo: true,
        usuario: true,
      },
      order: {
        id: 'DESC',
      },
    });
  }

  async findOne(id: number) {
    const mantenimiento = await this.mantenimientosRepository.findOne({
      where: { id },
      relations: {
        activo: true,
        usuario: true,
      },
    });

    if (!mantenimiento) {
      throw new NotFoundException('Mantenimiento no encontrado');
    }

    return mantenimiento;
  }

  async update(id: number, dto: UpdateMantenimientoDto) {
    const mantenimiento = await this.mantenimientosRepository.findOne({
      where: { id },
      relations: {
        activo: true,
        usuario: true,
      },
    });

    if (!mantenimiento) {
      throw new NotFoundException('Mantenimiento no encontrado');
    }

    if (dto.id_activo !== undefined) {
      const activo = await this.activosRepository.findOneBy({
        id: dto.id_activo,
      });

      if (!activo) {
        throw new NotFoundException('Activo no encontrado');
      }

      if (activo.estado === 'Dado de baja') {
        throw new NotFoundException(
          'No se puede asignar mantenimiento a un activo dado de baja',
        );
      }

      mantenimiento.activo = activo;
    }

    if (dto.id_usuario !== undefined) {
      const usuario = await this.usuariosRepository.findOneBy({
        id: dto.id_usuario,
        estado: true,
      });

      if (!usuario) {
        throw new NotFoundException('Usuario no encontrado o desactivado');
      }

      mantenimiento.usuario = usuario;
    }

    if (dto.descripcion !== undefined) {
      mantenimiento.descripcion = dto.descripcion;
    }

    if (dto.fecha_mantenimiento !== undefined) {
      mantenimiento.fecha_mantenimiento = new Date(dto.fecha_mantenimiento);
    }

    if (dto.costo !== undefined) {
      mantenimiento.costo = dto.costo;
    }

    if (dto.estado !== undefined) {
      mantenimiento.estado = dto.estado;
    }

    return this.mantenimientosRepository.save(mantenimiento);
  }
}
