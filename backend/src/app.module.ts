
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriasModule } from './categorias/categorias.module';
import { UbicacionesModule } from './ubicaciones/ubicaciones.module';
import { ResponsablesModule } from './responsables/responsables.module';
import { ActivosModule } from './activos/activos.module';
import { MovimientosModule } from './movimientos/movimientos.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { MantenimientosModule } from './mantenimientos/mantenimientos.module';
import { BajasModule } from './bajas/bajas.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuthModule } from './auth/auth.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),

    CategoriasModule,

    UbicacionesModule,

    ResponsablesModule,

    ActivosModule,

    MovimientosModule,

    UsuariosModule,

    MantenimientosModule,

    BajasModule,

    DashboardModule,

    AuthModule,
  ],
})
export class AppModule {}
