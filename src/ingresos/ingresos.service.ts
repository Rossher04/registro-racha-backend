import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Ingreso } from './ingreso.entity';
import { UsuariosService } from '../usuarios/usuarios.service';
import { aTextoFecha } from '../comun/fecha.util';
import { RegistrarIngresoDto } from './dto/registrar-ingreso.dto';

@Injectable()
export class IngresosService {
  constructor(
    @InjectRepository(Ingreso)
    private readonly repositorio: Repository<Ingreso>,
    private readonly usuariosService: UsuariosService,
  ) {}

  /** Fechas de ingreso de un usuario, ascendentes, en formato AAAA-MM-DD. */
  async fechasDe(usuarioId: number): Promise<string[]> {
    const filas = await this.repositorio.find({
      where: { usuarioId },
      order: { fecha: 'ASC' },
    });
    return filas.map((fila) => aTextoFecha(fila.fecha));
  }

  /** Fechas de todos los usuarios agrupadas por id, ascendentes. Para el panel general. */
  async fechasAgrupadasPorUsuario(): Promise<Map<number, string[]>> {
    const filas = await this.repositorio.find({
      order: { usuarioId: 'ASC', fecha: 'ASC' },
    });

    const agrupadas = new Map<number, string[]>();
    for (const fila of filas) {
      const lista = agrupadas.get(fila.usuarioId) ?? [];
      lista.push(aTextoFecha(fila.fecha));
      agrupadas.set(fila.usuarioId, lista);
    }
    return agrupadas;
  }

  /** Ultima fecha de ingreso, o null si el usuario nunca ha ingresado. */
  async ultimaFecha(usuarioId: number): Promise<string | null> {
    const fila = await this.repositorio.findOne({
      where: { usuarioId },
      order: { fecha: 'DESC' },
    });
    return fila ? aTextoFecha(fila.fecha) : null;
  }

  /**
   * Registra el ingreso de un usuario en una fecha.
   * Devuelve false si ya existia (mismo usuario y mismo dia) en lugar de fallar,
   * porque iniciar sesion dos veces el mismo dia es valido: solo no suma racha.
   */
  async registrarSiNoExiste(usuarioId: number, fecha: string): Promise<boolean> {
    const existente = await this.repositorio.findOne({
      where: { usuarioId, fecha },
    });
    if (existente) return false;

    await this.repositorio.save(
      this.repositorio.create({ usuarioId, fecha }),
    );
    return true;
  }

  /** Historial completo con el usuario resuelto por su nombre de usuario. */
  async historialPorUsuario(nombreUsuario: string) {
    const usuario =
      await this.usuariosService.obtenerPorNombreUsuario(nombreUsuario);
    const fechas = await this.fechasDe(usuario.id);
    return {
      usuario: usuario.usuario,
      nombre: usuario.nombre,
      totalIngresos: fechas.length,
      fechas,
    };
  }

  /** Alta manual de un ingreso en una fecha especifica. 409 si ya existe. */
  async registrarManual(dto: RegistrarIngresoDto) {
    const usuario = await this.usuariosService.obtenerPorNombreUsuario(
      dto.usuario,
    );
    const creado = await this.registrarSiNoExiste(usuario.id, dto.fecha);
    if (!creado) {
      throw new ConflictException(
        `El usuario "${dto.usuario}" ya tiene registrado un ingreso el ${dto.fecha}`,
      );
    }
    return { usuario: usuario.usuario, fecha: dto.fecha, registrado: true };
  }
}
