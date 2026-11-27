import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

import { Activo } from '../activos/entities/activo.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';
import { Mantenimiento } from '../mantenimientos/entities/mantenimiento.entity';

@Module({
  imports: [
    // Permite al Dashboard consultar las entidades necesarias.
    TypeOrmModule.forFeature([Activo, Movimiento, Mantenimiento]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}