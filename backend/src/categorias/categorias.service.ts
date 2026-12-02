
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Categoria } from './entities/categoria.entity';
import { Activo } from '../activos/entities/activo.entity';

import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Injectable()
export class CategoriasService {
  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,

    @InjectRepository(Activo)
    private readonly activosRepository: Repository<Activo>,
  ) {}

  // ==========================================
  // REGISTRAR CATEGORÍA
  // ==========================================
  async create(dto: CreateCategoriaDto) {
    const nombre = dto.nombre.trim();

    // Verificar que no exista otra categoría con el mismo nombre.
    const categoriaExistente = await this.categoriaRepository
      .createQueryBuilder('categoria')
      .where('LOWER(categoria.nombre) = LOWER(:nombre)', { nombre })
      .getOne();

    if (categoriaExistente) {
      throw new ConflictException(
        'Ya existe una categoría con ese nombre',
      );
    }

    const categoria = this.categoriaRepository.create({
      nombre,
      descripcion: dto.descripcion?.trim() || null,
    });

    return this.categoriaRepository.save(categoria);
  }

  // ==========================================
  // LISTAR CATEGORÍAS
  // ==========================================
  async findAll() {
    const categorias = await this.categoriaRepository.find({
      order: {
        id: 'ASC',
      },
    });

    return Promise.all(
      categorias.map(async (categoria) => {
        const totalActivos = await this.activosRepository
          .createQueryBuilder('activo')
          .leftJoin('activo.categoria', 'categoria')
          .where('categoria.id = :id', { id: categoria.id })
          .getCount();

        return {
          ...categoria,
          totalActivos,
        };
      }),
    );
  }

  // ==========================================
  // BUSCAR CATEGORÍA POR ID
  // ==========================================
  async findOne(id: number) {
    const categoria = await this.categoriaRepository.findOne({
      where: { id },
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    const totalActivos = await this.activosRepository
      .createQueryBuilder('activo')
      .leftJoin('activo.categoria', 'categoria')
      .where('categoria.id = :id', { id })
      .getCount();

    return {
      ...categoria,
      totalActivos,
    };
  }

  // ==========================================
  // ACTUALIZAR CATEGORÍA
  // ==========================================
  async update(id: number, dto: UpdateCategoriaDto) {
    const categoria = await this.categoriaRepository.findOne({
      where: { id },
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    if (dto.nombre !== undefined) {
      const nombre = dto.nombre.trim();

      const categoriaExistente = await this.categoriaRepository
        .createQueryBuilder('categoria')
        .where('LOWER(categoria.nombre) = LOWER(:nombre)', { nombre })
        .andWhere('categoria.id != :id', { id })
        .getOne();

      if (categoriaExistente) {
        throw new ConflictException(
          'Ya existe otra categoría con ese nombre',
        );
      }

      categoria.nombre = nombre;
    }

    if (dto.descripcion !== undefined) {
      categoria.descripcion = dto.descripcion.trim() || null;
    }

    return this.categoriaRepository.save(categoria);
  }

  // ==========================================
  // ELIMINAR CATEGORÍA
  // ==========================================
  async remove(id: number) {
    const categoria = await this.categoriaRepository.findOne({
      where: { id },
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    const totalActivos = await this.activosRepository
      .createQueryBuilder('activo')
      .leftJoin('activo.categoria', 'categoria')
      .where('categoria.id = :id', { id })
      .getCount();

    // No permitir eliminar categorías que tengan activos asociados.
    if (totalActivos > 0) {
      throw new ConflictException(
        `No se puede eliminar esta categoría porque tiene ${totalActivos} activo(s) asociado(s). Reasigne esos activos primero.`,
      );
    }

    await this.categoriaRepository.remove(categoria);

    return {
      message: 'Categoría eliminada correctamente',
    };
  }
}
