import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Baja } from './entities/baja.entity';
import { Activo, EstadoActivo } from '../activos/entities/activo.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { CreateBajaDto } from './dto/create-baja.dto';

@Injectable()
export class BajasService {
  constructor(
    @InjectRepository(Baja)
    private readonly bajasRepository: Repository<Baja>,

    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateBajaDto) {
    return this.dataSource.transaction(async (manager) => {
      const activoRepository = manager.getRepository(Activo);
      const usuarioRepository = manager.getRepository(Usuario);
      const bajaRepository = manager.getRepository(Baja);

      const activo = await activoRepository.findOne({
        where: { id: dto.id_activo },
        lock: { mode: 'pessimistic_write' },
      });

      if (!activo) {
        throw new NotFoundException('Activo no encontrado');
      }

      if (activo.estado === 'Dado de baja') {
        throw new BadRequestException(
          'Este activo ya se encuentra dado de baja',
        );
      }

      const usuario = await usuarioRepository.findOneBy({
        id: dto.id_usuario,
        estado: true,
      });

      if (!usuario) {
        throw new NotFoundException('Usuario no encontrado o desactivado');
      }

      const baja = bajaRepository.create({
        motivo: dto.motivo,
        observaciones: dto.observaciones,
        fecha_baja: dto.fecha_baja,
        activo,
        usuario,
      });

      activo.estado = EstadoActivo.DADO_DE_BAJA;

      await activoRepository.save(activo);

      return bajaRepository.save(baja);
    });
  }

  async findAll() {
    return this.bajasRepository.find({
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
    const baja = await this.bajasRepository.findOne({
      where: { id },
      relations: {
        activo: true,
        usuario: true,
      },
    });

    if (!baja) {
      throw new NotFoundException('Registro de baja no encontrado');
    }

    return baja;
  }
}
