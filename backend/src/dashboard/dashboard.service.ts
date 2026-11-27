import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Activo } from '../activos/entities/activo.entity';
import { Movimiento } from '../movimientos/entities/movimiento.entity';
import { Mantenimiento } from '../mantenimientos/entities/mantenimiento.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Activo)
    private readonly activoRepository: Repository<Activo>,

    @InjectRepository(Movimiento)
    private readonly movimientoRepository: Repository<Movimiento>,

    @InjectRepository(Mantenimiento)
    private readonly mantenimientoRepository: Repository<Mantenimiento>,
  ) {}

  // Obtiene los datos estadísticos generales del sistema.
  async obtenerResumen() {
    // Contar activos por estado.
    const total = await this.activoRepository.count();

    const bueno = await this.activoRepository.count({
      where: { estado: 'Bueno' as any },
    });

    const regular = await this.activoRepository.count({
      where: { estado: 'Regular' as any },
    });

    const malo = await this.activoRepository.count({
      where: { estado: 'Malo' as any },
    });

    const en_reparacion = await this.activoRepository.count({
      where: { estado: 'En reparación' as any },
    });

    const dado_de_baja = await this.activoRepository.count({
      where: { estado: 'Dado de baja' as any },
    });

    // Obtener la cantidad de activos agrupados por categoría.
    const categorias = await this.activoRepository
      .createQueryBuilder('activo')
      .leftJoin('activo.categoria', 'categoria')
      .select('categoria.nombre', 'nombre')
      .addSelect('COUNT(activo.id)', 'cantidad')
      .groupBy('categoria.nombre')
      .orderBy('cantidad', 'DESC')
      .getRawMany();

    // Obtener los últimos cinco movimientos registrados.
    const movimientos_recientes = await this.movimientoRepository.find({
      relations: {
        activo: true,
        ubicacion_origen: true,
        ubicacion_destino: true,
        usuario: true,
      },
      order: {
        fecha_movimiento: 'DESC',
      },
      take: 5,
    });

    // Contar mantenimientos que se encuentran pendientes.
    const mantenimientos_pendientes =
      await this.mantenimientoRepository.count({
        where: { estado: 'Pendiente' as any },
      });

    // Contar activos que se encuentran en estado malo.
    const activos_malos = malo;

    // Contar activos que se encuentran en reparación.
    const activos_en_reparacion = en_reparacion;

    // Estructurar y devolver la información del Dashboard.
    return {
      estadisticas: {
        total,
        bueno,
        regular,
        malo,
        en_reparacion,
        dado_de_baja,
      },

      categorias,

      movimientos_recientes: movimientos_recientes.map((movimiento) => ({
        id: movimiento.id,
        tipo: movimiento.tipo,
        fecha: movimiento.fecha_movimiento,
        activo: movimiento.activo?.nombre,
        codigo_activo: movimiento.activo?.codigo,
        origen: movimiento.ubicacion_origen?.nombre,
        destino: movimiento.ubicacion_destino?.nombre,
        usuario: movimiento.usuario?.usuario,
      })),

      alertas: {
        mantenimientos_pendientes,
        activos_malos,
        activos_en_reparacion,
      },
    };
  }
}