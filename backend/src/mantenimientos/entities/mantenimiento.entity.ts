import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import { Activo } from '../../activos/entities/activo.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

export enum EstadoMantenimiento {
  PENDIENTE = 'Pendiente',
  EN_PROCESO = 'En proceso',
  FINALIZADO = 'Finalizado',
}

export enum TipoMantenimiento {
  PREVENTIVO = 'Preventivo',
  CORRECTIVO = 'Correctivo',
}

@Entity('mantenimientos')
export class Mantenimiento {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Activo, { nullable: false })
  @JoinColumn({ name: 'id_activo' })
  activo: Activo;

  @Column({ type: 'text' })
  descripcion: string;

  @Column({
    type: 'enum',
    enum: TipoMantenimiento,
    default: TipoMantenimiento.PREVENTIVO,
  })
  tipo: TipoMantenimiento;

  @Column({ type: 'date' })
  fecha_mantenimiento: Date;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  costo: number;

  @Column({
    type: 'enum',
    enum: EstadoMantenimiento,
    default: EstadoMantenimiento.PENDIENTE,
  })
  estado: EstadoMantenimiento;

  @ManyToOne(() => Usuario, { nullable: false })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;

  @CreateDateColumn()
  fecha_registro: Date;
}
