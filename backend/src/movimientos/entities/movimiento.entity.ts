import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';

import { Activo } from '../../activos/entities/activo.entity';
import { Ubicacion } from '../../ubicaciones/entities/ubicacion.entity';
import { Responsable } from '../../responsables/entities/responsable.entity';
import { Usuario } from '../../usuarios/entities/usuario.entity';

export enum TipoMovimiento {
  TRASLADO = 'Traslado',
  ASIGNACION = 'Asignación',
  DEVOLUCION = 'Devolución',
}

@Entity('movimientos')
export class Movimiento {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Activo, (activo) => activo.movimientos, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_activo' })
  activo: Activo;

  @ManyToOne(() => Ubicacion, { nullable: true })
  @JoinColumn({ name: 'id_ubicacion_origen' })
  ubicacion_origen: Ubicacion;

  @ManyToOne(() => Ubicacion, { nullable: false })
  @JoinColumn({ name: 'id_ubicacion_destino' })
  ubicacion_destino: Ubicacion;

  @ManyToOne(() => Responsable, { nullable: true })
  @JoinColumn({ name: 'id_responsable_origen' })
  responsable_origen: Responsable | null;

  @ManyToOne(() => Responsable, { nullable: true })
  @JoinColumn({ name: 'id_responsable_destino' })
  responsable_destino: Responsable | null;

  @Column({
    type: 'enum',
    enum: TipoMovimiento,
  })
  tipo: TipoMovimiento;

  @Column({ type: 'text' })
  motivo: string;

  @CreateDateColumn()
  fecha_movimiento: Date;

  @ManyToOne(() => Usuario, { nullable: false })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;
}
