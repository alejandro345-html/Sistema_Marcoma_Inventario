import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { MantenimientosService } from './mantenimientos.service';
import { CreateMantenimientoDto } from './dto/create-mantenimiento.dto';
import { UpdateMantenimientoDto } from './dto/update-mantenimiento.dto';

@Controller('mantenimientos')
export class MantenimientosController {
  constructor(
    private readonly mantenimientosService: MantenimientosService,
  ) {}

  @Post()
  create(@Body() dto: CreateMantenimientoDto) {
    return this.mantenimientosService.create(dto);
  }

  @Get()
  findAll() {
    return this.mantenimientosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mantenimientosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMantenimientoDto,
  ) {
    return this.mantenimientosService.update(id, dto);
  }
}