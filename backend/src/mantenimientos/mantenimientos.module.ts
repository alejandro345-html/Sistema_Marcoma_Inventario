import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Mantenimiento } from './entities/mantenimiento.entity';
import { Activo } from '../activos/entities/activo.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';

import { MantenimientosService } from './mantenimientos.service';
import { MantenimientosController } from './mantenimientos.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Mantenimiento,
      Activo,
      Usuario,
    ]),
  ],
  controllers: [MantenimientosController],
  providers: [MantenimientosService],
  exports: [MantenimientosService],
})
export class MantenimientosModule {}