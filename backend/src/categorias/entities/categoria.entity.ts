
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
} from 'typeorm';

import { Activo } from '../../activos/entities/activo.entity';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 100,
    unique: true,
  })
  nombre: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  descripcion: string | null;

  // Relación con los activos pertenecientes a esta categoría.
  @OneToMany(() => Activo, (activo) => activo.categoria)
  activos: Activo[];
}
