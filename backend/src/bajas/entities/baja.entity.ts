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

@Entity('bajas')
export class Baja {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Activo, { nullable: false })
  @JoinColumn({ name: 'id_activo' })
  activo: Activo;

  @Column({ type: 'varchar', length: 100 })
  motivo: string;

  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @Column({ type: 'date' })
  fecha_baja: Date;

  @ManyToOne(() => Usuario, { nullable: false })
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;

  @CreateDateColumn()
  fecha_registro: Date;
}
