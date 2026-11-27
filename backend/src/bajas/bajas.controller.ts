
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { BajasService } from './bajas.service';
import { CreateBajaDto } from './dto/create-baja.dto';

@Controller('bajas')
export class BajasController {
  constructor(
    private readonly bajasService: BajasService,
  ) {}

  @Post()
  create(@Body() dto: CreateBajaDto) {
    return this.bajasService.create(dto);
  }

  @Get()
  findAll() {
    return this.bajasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.bajasService.findOne(id);
  }
}
