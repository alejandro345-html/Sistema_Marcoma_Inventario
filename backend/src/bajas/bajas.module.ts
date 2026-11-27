
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Baja } from './entities/baja.entity';
import { BajasService } from './bajas.service';
import { BajasController } from './bajas.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Baja]),
  ],
  controllers: [BajasController],
  providers: [BajasService],
  exports: [BajasService],
})
export class BajasModule {}
