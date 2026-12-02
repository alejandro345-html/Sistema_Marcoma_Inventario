import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CategoriasController } from './categorias.controller';
import { CategoriasService } from './categorias.service';

import { Categoria } from './entities/categoria.entity';
import { Activo } from '../activos/entities/activo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Categoria, Activo])],

  controllers: [CategoriasController],

  providers: [CategoriasService],

  exports: [CategoriasService],
})
export class CategoriasModule {}
