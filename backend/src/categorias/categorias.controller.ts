
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';

import { CategoriasService } from './categorias.service';

import { CreateCategoriaDto } from './dto/create-categoria.dto';
import { UpdateCategoriaDto } from './dto/update-categoria.dto';

@Controller('categorias')
export class CategoriasController {
  constructor(
    private readonly categoriasService: CategoriasService,
  ) {}

  // ==========================================
  // REGISTRAR CATEGORÍA
  // POST /categorias
  // ==========================================
  @Post()
  create(@Body() dto: CreateCategoriaDto) {
    return this.categoriasService.create(dto);
  }

  // ==========================================
  // LISTAR CATEGORÍAS
  // GET /categorias
  // ==========================================
  @Get()
  findAll() {
    return this.categoriasService.findAll();
  }

  // ==========================================
  // BUSCAR CATEGORÍA POR ID
  // GET /categorias/:id
  // ==========================================
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.findOne(id);
  }

  // ==========================================
  // ACTUALIZAR CATEGORÍA
  // PATCH /categorias/:id
  // ==========================================
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoriaDto,
  ) {
    return this.categoriasService.update(id, dto);
  }

  // ==========================================
  // ELIMINAR CATEGORÍA
  // DELETE /categorias/:id
  // ==========================================
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriasService.remove(id);
  }
}
