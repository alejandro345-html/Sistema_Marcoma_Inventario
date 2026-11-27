import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';

import { ActivosService } from './activos.service';
import { CreateActivoDto } from './dto/create-activo.dto';
import { UpdateActivoDto } from './dto/update-activo.dto';

@Controller('activos')
export class ActivosController {
  constructor(private readonly activosService: ActivosService) {}

  @Post()
  create(@Body() dto: CreateActivoDto) {
    return this.activosService.create(dto);
  }

  @Get()
  findAll(
    @Query('estado') estado?: string,
    @Query('id_ubicacion') id_ubicacion?: string,
    @Query('buscar') buscar?: string,
  ) {
    return this.activosService.findAll(
      estado,
      id_ubicacion ? Number(id_ubicacion) : undefined,
      buscar,
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.activosService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateActivoDto) {
    return this.activosService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.activosService.remove(id);
  }
}
