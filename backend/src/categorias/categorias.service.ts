import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Categoria } from './entities/categoria.entity';
import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Injectable()
export class CategoriasService {

  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  async create(dto: CreateCategoriaDto) {
    const existente = await this.categoriaRepository.findOne({
      where: { nombre: dto.nombre },
    });

    if (existente) {
      throw new ConflictException('La categoría ya existe');
    }

    const categoria = this.categoriaRepository.create(dto);

    return await this.categoriaRepository.save(categoria);
  }

  async findAll() {
    return await this.categoriaRepository.find({
      order: { id: 'ASC' },
    });
  }

  async findOne(id: number) {
    const categoria = await this.categoriaRepository.findOne({
      where: { id },
    });

    if (!categoria) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return categoria;
  }

  async update(id: number, dto: UpdateCategoriaDto) {
    const categoria = await this.findOne(id);

    if (dto.nombre) {
      const existente = await this.categoriaRepository.findOne({
        where: { nombre: dto.nombre },
      });

      if (existente && existente.id !== id) {
        throw new ConflictException('La categoría ya existe');
      }
    }

    Object.assign(categoria, dto);

    return await this.categoriaRepository.save(categoria);
  }

  async remove(id: number) {
    const categoria = await this.findOne(id);

    await this.categoriaRepository.remove(categoria);

    return {
      mensaje: 'Categoría eliminada correctamente',
    };
  }
}
