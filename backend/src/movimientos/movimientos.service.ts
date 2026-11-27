import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Movimiento } from './entities/movimiento.entity';
import { Activo } from '../activos/entities/activo.entity';
import { Ubicacion } from '../ubicaciones/entities/ubicacion.entity';
import { Responsable } from '../responsables/entities/responsable.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { CreateMovimientoDto } from './dto/create-movimiento.dto';

@Injectable()
export class MovimientosService {
  constructor(
    @InjectRepository(Movimiento)
    private readonly movimientoRepository: Repository<Movimiento>,

    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateMovimientoDto) {
    return await this.dataSource.transaction(async (manager) => {
      const activoRepository = manager.getRepository(Activo);
      const ubicacionRepository = manager.getRepository(Ubicacion);
      const responsableRepository = manager.getRepository(Responsable);
      const usuarioRepository = manager.getRepository(Usuario);
      const movimientoRepository = manager.getRepository(Movimiento);

      const activo = await activoRepository.findOne({
        where: { id: dto.id_activo },
        relations: {
          ubicacion: true,
          responsable: true,
        },
      });

      if (!activo) {
        throw new NotFoundException('Activo no encontrado');
      }

      if (activo.estado === 'Dado de baja') {
        throw new BadRequestException(
          'No se puede trasladar un activo dado de baja',
        );
      }

      const ubicacionDestino = await ubicacionRepository.findOneBy({
        id: dto.id_ubicacion_destino,
      });

      if (!ubicacionDestino) {
        throw new NotFoundException('Ubicación de destino no encontrada');
      }

      const usuario = await usuarioRepository.findOneBy({
        id: dto.id_usuario,
      });

      if (!usuario) {
        throw new NotFoundException('Usuario no encontrado');
      }

      let responsableDestino: Responsable | null = activo.responsable;

      if (dto.id_responsable_destino !== undefined) {
        responsableDestino = await responsableRepository.findOneBy({
          id: dto.id_responsable_destino,
        });

        if (!responsableDestino) {
          throw new NotFoundException('Responsable no encontrado');
        }
      }

      const ubicacionOrigen = activo.ubicacion;
      const responsableOrigen = activo.responsable;

      if (
        dto.id_ubicacion_origen !== undefined &&
        dto.id_ubicacion_origen !== ubicacionOrigen.id
      ) {
        throw new BadRequestException(
          'La ubicación de origen no coincide con la ubicación actual del activo',
        );
      }

      const movimiento = new Movimiento();

      movimiento.activo = activo;
      movimiento.ubicacion_origen = ubicacionOrigen;
      movimiento.ubicacion_destino = ubicacionDestino;
      movimiento.responsable_origen = responsableOrigen;
      movimiento.responsable_destino = responsableDestino;
      movimiento.tipo = dto.tipo;
      movimiento.motivo = dto.motivo;
      movimiento.usuario = usuario;

      await manager.save(Movimiento, movimiento);
      
      activo.ubicacion = ubicacionDestino;
      activo.responsable = responsableDestino;

      await activoRepository.save(activo);

      return await movimientoRepository.save(movimiento);
    });
  }

  async findAll() {
    return await this.movimientoRepository.find({
      relations: {
        activo: true,
        ubicacion_origen: true,
        ubicacion_destino: true,
        responsable_origen: true,
        responsable_destino: true,
        usuario: true,
      },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number) {
    const movimiento = await this.movimientoRepository.findOne({
      where: { id },
      relations: {
        activo: true,
        ubicacion_origen: true,
        ubicacion_destino: true,
        responsable_origen: true,
        responsable_destino: true,
        usuario: true,
      },
    });

    if (!movimiento) {
      throw new NotFoundException('Movimiento no encontrado');
    }

    return movimiento;
  }
}
