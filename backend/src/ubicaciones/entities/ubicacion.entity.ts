import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

import { Activo } from '../../activos/entities/activo.entity';

@Entity('ubicaciones')
export class Ubicacion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 50 })
  tipo: string;

  @Column({ type: 'text', nullable: true })
  descripcion: string | null;

  // Una ubicación puede tener varios activos
  @OneToMany(() => Activo, (activo) => activo.ubicacion)
  activos: Activo[];
}
