
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Activo } from './entities/activo.entity';
import { Categoria } from '../categorias/entities/categoria.entity';
import { Ubicacion } from '../ubicaciones/entities/ubicacion.entity';
import { Responsable } from '../responsables/entities/responsable.entity';

import { ActivosController } from './activos.controller';
import { ActivosService } from './activos.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Activo,
      Categoria,
      Ubicacion,
      Responsable,
    ]),
  ],
  controllers: [ActivosController],
  providers: [ActivosService],
  exports: [ActivosService],
})
export class ActivosModule {}
