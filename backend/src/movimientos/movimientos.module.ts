import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Movimiento } from './entities/movimiento.entity';
import { Activo } from '../activos/entities/activo.entity';
import { Ubicacion } from '../ubicaciones/entities/ubicacion.entity';
import { Responsable } from '../responsables/entities/responsable.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { MovimientosController } from './movimientos.controller';
import { MovimientosService } from './movimientos.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Movimiento,
      Activo,
      Ubicacion,
      Responsable,
      Usuario,
    ]),
  ],
  controllers: [MovimientosController],
  providers: [MovimientosService],
  exports: [MovimientosService],
})
export class MovimientosModule {}
