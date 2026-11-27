import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Activo } from './entities/activo.entity';
import { Categoria } from '../categorias/entities/categoria.entity';
import { Ubicacion } from '../ubicaciones/entities/ubicacion.entity';
import { Responsable } from '../responsables/entities/responsable.entity';

import { CreateActivoDto } from './dto/create-activo.dto';
import { UpdateActivoDto } from './dto/update-activo.dto';

@Injectable()
export class ActivosService {
  constructor(
    @InjectRepository(Activo)
    private readonly activoRepository: Repository<Activo>,

    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,

    @InjectRepository(Ubicacion)
    private readonly ubicacionRepository: Repository<Ubicacion>,

    @InjectRepository(Responsable)
    private readonly responsableRepository: Repository<Responsable>,
  ) {}

  async create(dto: CreateActivoDto) {
    const existente = await this.activoRepository.findOne({
      where: { codigo: dto.codigo },
    });

    if (existente) {
      throw new ConflictException('El código del activo ya existe');
    }

    const categoria = await this.categoriaRepository.findOneBy({
      id: dto.id_categoria,
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    const ubicacion = await this.ubicacionRepository.findOneBy({
      id: dto.id_ubicacion,
    });

    if (!ubicacion) {
      throw new NotFoundException('Ubicación no encontrada');
    }

    let responsable: Responsable | null = null;

    if (dto.id_responsable !== undefined) {
      responsable = await this.responsableRepository.findOneBy({
        id: dto.id_responsable,
      });

      if (!responsable) {
        throw new NotFoundException('Responsable no encontrado');
      }
    }

    const activo = this.activoRepository.create({
      codigo: dto.codigo,
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      marca: dto.marca,
      modelo: dto.modelo,
      numero_serie: dto.numero_serie,
      fecha_adquisicion: dto.fecha_adquisicion,
      valor: dto.valor,
      estado: dto.estado,
      categoria,
      ubicacion,
      responsable: responsable ?? null,
    });

    return await this.activoRepository.save(activo);
  }

  async findAll(estado?: string, id_ubicacion?: number, buscar?: string) {
    const query = this.activoRepository
      .createQueryBuilder('activo')
      .leftJoinAndSelect('activo.categoria', 'categoria')
      .leftJoinAndSelect('activo.ubicacion', 'ubicacion')
      .leftJoinAndSelect('activo.responsable', 'responsable')
      .orderBy('activo.id', 'DESC');

    if (estado) {
      query.andWhere('activo.estado = :estado', { estado });
    }

    if (id_ubicacion) {
      query.andWhere('ubicacion.id = :id_ubicacion', {
        id_ubicacion,
      });
    }

    if (buscar) {
      query.andWhere(
        '(LOWER(activo.nombre) LIKE LOWER(:buscar) OR LOWER(activo.codigo) LIKE LOWER(:buscar))',
        { buscar: `%${buscar}%` },
      );
    }

    return await query.getMany();
  }

  async findOne(id: number) {
    const activo = await this.activoRepository.findOne({
      where: { id },
      relations: {
        categoria: true,
        ubicacion: true,
        responsable: true,
      },
    });

    if (!activo) {
      throw new NotFoundException('Activo no encontrado');
    }

    return activo;
  }


async update(id: number, dto: UpdateActivoDto) {
  const activo = await this.findOne(id);

  if (dto.codigo && dto.codigo !== activo.codigo) {
    const existente = await this.activoRepository.findOne({
      where: { codigo: dto.codigo },
    });

    if (existente) {
      throw new ConflictException('El código del activo ya existe');
    }
  }

  if (dto.id_categoria !== undefined) {
    const categoria = await this.categoriaRepository.findOneBy({
      id: dto.id_categoria,
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    activo.categoria = categoria;
  }

  if (dto.id_ubicacion !== undefined) {
    const ubicacion = await this.ubicacionRepository.findOneBy({
      id: dto.id_ubicacion,
    });

    if (!ubicacion) {
      throw new NotFoundException('Ubicación no encontrada');
    }

    activo.ubicacion = ubicacion;
  }

  if (dto.id_responsable !== undefined) {
    if (dto.id_responsable === null) {
      activo.responsable = null;
    } else {
      const responsable = await this.responsableRepository.findOneBy({
        id: dto.id_responsable,
      });

      if (!responsable) {
        throw new NotFoundException('Responsable no encontrado');
      }

      activo.responsable = responsable;
    }
  }

  const {
    id_categoria: _idCategoria,
    id_ubicacion: _idUbicacion,
    id_responsable: _idResponsable,
    ...datos
  } = dto;

  Object.assign(activo, datos);

  return await this.activoRepository.save(activo);
}


  async remove(id: number) {
    const activo = await this.findOne(id);

    await this.activoRepository.remove(activo);

    return {
      mensaje: 'Activo eliminado correctamente',
    };
  }
}
