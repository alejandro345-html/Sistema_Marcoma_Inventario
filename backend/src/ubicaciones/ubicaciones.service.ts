
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ubicacion } from './entities/ubicacion.entity';
import { CreateUbicacionDto } from './dto/create-ubicacione.dto';
import { UpdateUbicacioneDto } from './dto/update-ubicacione.dto';

@Injectable()
export class UbicacionesService {
  constructor(
    @InjectRepository(Ubicacion)
    private readonly ubicacionRepository: Repository<Ubicacion>,
  ) {}

  async create(dto: CreateUbicacionDto) {
    const ubicacion = this.ubicacionRepository.create(dto);

    return await this.ubicacionRepository.save(ubicacion);
  }

  async findAll() {
    return await this.ubicacionRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const ubicacion = await this.ubicacionRepository.findOne({
      where: { id },
    });

    if (!ubicacion) {
      throw new NotFoundException('Ubicación no encontrada');
    }

    return ubicacion;
  }

  async update(id: number, dto: UpdateUbicacioneDto) {
    const ubicacion = await this.findOne(id);

    Object.assign(ubicacion, dto);

    return await this.ubicacionRepository.save(ubicacion);
  }

  async remove(id: number) {
    const ubicacion = await this.findOne(id);

    const cantidadActivos = await this.ubicacionRepository
      .createQueryBuilder('ubicacion')
      .innerJoin('ubicacion.activos', 'activo')
      .where('ubicacion.id = :id', { id })
      .getCount();

    if (cantidadActivos > 0) {
      throw new ConflictException(
        'No se puede eliminar una ubicación que tiene activos asignados',
      );
    }

    await this.ubicacionRepository.remove(ubicacion);

    return {
      mensaje: 'Ubicación eliminada correctamente',
    };
  }
}
