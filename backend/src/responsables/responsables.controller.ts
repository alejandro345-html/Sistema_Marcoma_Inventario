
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

import { ResponsablesService } from './responsables.service';
import { CreateResponsableDto } from './dto/create-responsable.dto';
import { UpdateResponsableDto } from './dto/update-responsable.dto';

@Controller('responsables')
export class ResponsablesController {
  constructor(
    private readonly responsablesService: ResponsablesService,
  ) {}

  @Post()
  create(@Body() dto: CreateResponsableDto) {
    return this.responsablesService.create(dto);
  }

  @Get()
  findAll() {
    return this.responsablesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.responsablesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateResponsableDto,
  ) {
    return this.responsablesService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.responsablesService.remove(id);
  }
}
