
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Responsable } from './entities/responsable.entity';
import { CreateResponsableDto } from './dto/create-responsable.dto';
import { UpdateResponsableDto } from './dto/update-responsable.dto';

@Injectable()
export class ResponsablesService {
  constructor(
    @InjectRepository(Responsable)
    private readonly responsableRepository: Repository<Responsable>,
  ) {}

  async create(dto: CreateResponsableDto) {
    const responsable = this.responsableRepository.create(dto);

    return await this.responsableRepository.save(responsable);
  }

  async findAll() {
    return await this.responsableRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const responsable = await this.responsableRepository.findOne({
      where: { id },
    });

    if (!responsable) {
      throw new NotFoundException('Responsable no encontrado');
    }

    return responsable;
  }

  async update(id: number, dto: UpdateResponsableDto) {
    const responsable = await this.findOne(id);

    Object.assign(responsable, dto);

    return await this.responsableRepository.save(responsable);
  }

  async remove(id: number) {
    const responsable = await this.findOne(id);

    const cantidadActivos = await this.responsableRepository
      .createQueryBuilder('responsable')
      .innerJoin('responsable.activos', 'activo')
      .where('responsable.id = :id', { id })
      .getCount();

    if (cantidadActivos > 0) {
      throw new ConflictException(
        'No se puede eliminar un responsable que tiene activos asignados',
      );
    }

    await this.responsableRepository.remove(responsable);

    return {
      mensaje: 'Responsable eliminado correctamente',
    };
  }
}
