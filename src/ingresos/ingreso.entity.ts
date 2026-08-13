import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

import { Usuario } from '../usuarios/usuario.entity';

/** Un renglon por usuario y dia calendario. Fuente de verdad de la racha. */
@Entity({ name: 'ingreso' })
@Unique('uq_ingreso_usuario_fecha', ['usuarioId', 'fecha'])
export class Ingreso {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'usuario_id', type: 'int' })
  usuarioId: number;

  @Column({ type: 'date' })
  fecha: string;

  @CreateDateColumn({ name: 'creado_en', type: 'timestamp' })
  creadoEn: Date;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'usuario_id' })
  usuarioRelacionado: Usuario;
}
