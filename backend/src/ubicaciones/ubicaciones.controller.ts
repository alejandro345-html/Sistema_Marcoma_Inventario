
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { UbicacionesService } from './ubicaciones.service';

import { CreateUbicacionDto } from './dto/create-ubicacione.dto';
import { UpdateUbicacionDto } from './dto/update-ubicacione.dto';

@Controller('ubicaciones')
export class UbicacionesController {
  constructor(
    private readonly ubicacionesService: UbicacionesService,
  ) {}

  // Registrar ubicación
  @Post()
  create(@Body() dto: CreateUbicacionDto) {
    return this.ubicacionesService.create(dto);
  }

  // Listar ubicaciones
  @Get()
  findAll() {
    return this.ubicacionesService.findAll();
  }

  // Buscar ubicación por ID
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ubicacionesService.findOne(id);
  }

  // Actualizar ubicación
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUbicacionDto,
  ) {
    return this.ubicacionesService.update(id, dto);
  }

  // Eliminar ubicación
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.ubicacionesService.remove(id);
  }
}
