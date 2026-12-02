import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ubicacion } from './entities/ubicacion.entity';
import { CreateUbicacionDto } from './dto/create-ubicacione.dto';
import { UpdateUbicacionDto } from './dto/update-ubicacione.dto';

@Injectable()
export class UbicacionesService {
  constructor(
    @InjectRepository(Ubicacion)
    private readonly ubicacionRepository: Repository<Ubicacion>,
  ) {}

  // Registrar una ubicación
  async create(dto: CreateUbicacionDto) {
    const ubicacion = this.ubicacionRepository.create(dto);

    return await this.ubicacionRepository.save(ubicacion);
  }

  // Listar ubicaciones con cantidad de activos
  // Listar ubicaciones con cantidad de activos
  async findAll() {
    const ubicaciones = await this.ubicacionRepository.find({
      relations: {
        activos: true,
      },
      order: {
        id: 'ASC',
      },
    });

    return ubicaciones.map((ubicacion) => {
      const { activos, ...datos } = ubicacion;

      return {
        ...datos,
        totalActivos: activos?.length ?? 0,
      };
    });
  }

  // Buscar ubicación por ID
  // Buscar ubicación por ID
  async findOne(id: number) {
    const ubicacion = await this.ubicacionRepository.findOne({
      where: { id },
      relations: {
        activos: true,
      },
    });

    if (!ubicacion) {
      throw new NotFoundException('Ubicación no encontrada');
    }

    const { activos, ...datos } = ubicacion;

    return {
      ...datos,
      totalActivos: activos?.length ?? 0,
    };
  }

  // Actualizar ubicación
  async update(id: number, dto: UpdateUbicacionDto) {
    const ubicacion = await this.findOne(id);

    Object.assign(ubicacion, dto);

    return await this.ubicacionRepository.save(ubicacion);
  }

  // Eliminar ubicación

  // Eliminar ubicación
  async remove(id: number) {
    // Verificar que la ubicación exista
    await this.findOne(id);

    // Contar los activos relacionados
    const resultado = await this.ubicacionRepository
      .createQueryBuilder('ubicacion')
      .leftJoin('ubicacion.activos', 'activo')
      .select('COUNT(activo.id)', 'total')
      .where('ubicacion.id = :id', { id })
      .getRawOne();

    const cantidadActivos = Number(resultado?.total ?? 0);

    // Evitar eliminar ubicaciones que tengan activos asignados
    if (cantidadActivos > 0) {
      throw new ConflictException(
        'No se puede eliminar una ubicación que tiene activos asignados',
      );
    }

    // Eliminar por ID
    await this.ubicacionRepository.delete(id);

    return {
      mensaje: 'Ubicación eliminada correctamente',
    };
  }
}
