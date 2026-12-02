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

import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Mantenimientos')
@Controller('mantenimientos')
export class MantenimientosController {
  constructor(
    private readonly mantenimientosService: MantenimientosService,
  ) {}

  // Registrar un mantenimiento
  @Post()
  @ApiOperation({ summary: 'Registrar un nuevo mantenimiento' })
  create(@Body() dto: CreateMantenimientoDto) {
    return this.mantenimientosService.create(dto);
  }

  // Listar todos los mantenimientos
  @Get()
  @ApiOperation({ summary: 'Listar todos los mantenimientos' })
  findAll() {
    return this.mantenimientosService.findAll();
  }

  // Consultar un mantenimiento por ID
  @Get(':id')
  @ApiOperation({ summary: 'Consultar un mantenimiento por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.mantenimientosService.findOne(id);
  }

  // Actualizar un mantenimiento
  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un mantenimiento' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMantenimientoDto,
  ) {
    return this.mantenimientosService.update(id, dto);
  }
}