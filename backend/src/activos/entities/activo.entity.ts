import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
  OneToMany,
} from 'typeorm';

import { Categoria } from '../../categorias/entities/categoria.entity';
import { Ubicacion } from '../../ubicaciones/entities/ubicacion.entity';
import { Responsable } from '../../responsables/entities/responsable.entity';
import { Movimiento } from '../../movimientos/entities/movimiento.entity';

export enum EstadoActivo {
  BUENO = 'Bueno',
  REGULAR = 'Regular',
  MALO = 'Malo',
  EN_REPARACION = 'En reparación',
  DADO_DE_BAJA = 'Dado de baja',
}

@Entity('activos')
export class Activo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 30, unique: true })
  codigo: string;

  @Column({ type: 'varchar', length: 150 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  marca: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  modelo: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  numero_serie: string;

  @Column({ type: 'date', nullable: true })
  fecha_adquisicion: Date;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  valor: number;

  @Column({
    type: 'enum',
    enum: EstadoActivo,
    default: EstadoActivo.BUENO,
  })
  estado: EstadoActivo;

  @ManyToOne(() => Categoria, (categoria) => categoria.activos, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_categoria' })
  categoria: Categoria;

  @ManyToOne(() => Ubicacion, (ubicacion) => ubicacion.activos, {
    nullable: false,
  })
  @JoinColumn({ name: 'id_ubicacion' })
  ubicacion: Ubicacion;

  @ManyToOne(() => Responsable, (responsable) => responsable.activos, {
    nullable: true,
  })
  @JoinColumn({ name: 'id_responsable' })
  responsable: Responsable | null;

  @CreateDateColumn()
  fecha_registro: Date;

  @OneToMany(() => Movimiento, (movimiento) => movimiento.activo)
  movimientos: Movimiento[];
}
