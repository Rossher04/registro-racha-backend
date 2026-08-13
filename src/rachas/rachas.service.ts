import { Injectable } from '@nestjs/common';

import { UsuariosService } from '../usuarios/usuarios.service';
import { IngresosService } from '../ingresos/ingresos.service';
import { fechaHoy, ZONA_HORARIA } from '../comun/fecha.util';
import {
  calcularRachaActual,
  calcularRachaMaxima,
} from '../comun/racha.calculadora';

@Injectable()
export class RachasService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly ingresosService: IngresosService,
  ) {}

  /** Panel individual: racha actual y racha maxima historica de un usuario. */
  async panelDeUsuario(nombreUsuario: string) {
    const usuario =
      await this.usuariosService.obtenerPorNombreUsuario(nombreUsuario);
    const fechas = await this.ingresosService.fechasDe(usuario.id);
    const hoy = fechaHoy();

    return {
      usuario: usuario.usuario,
      nombre: usuario.nombre,
      rachaActual: calcularRachaActual(fechas, hoy),
      rachaMaxima: calcularRachaMaxima(fechas),
      ultimoIngreso: fechas.length ? fechas[fechas.length - 1] : null,
      totalIngresos: fechas.length,
      ingresoHoy: fechas.includes(hoy),
      fechas,
      hoy,
      zonaHoraria: ZONA_HORARIA,
    };
  }

  /** Panel general: todos los usuarios ordenados por racha actual. */
  async panelGeneral() {
    const usuarios = await this.usuariosService.listar();
    const agrupadas = await this.ingresosService.fechasAgrupadasPorUsuario();
    const hoy = fechaHoy();

    const filas = usuarios.map((usuario) => {
      const fechas = agrupadas.get(usuario.id) ?? [];
      return {
        usuario: usuario.usuario,
        nombre: usuario.nombre,
        rachaActual: calcularRachaActual(fechas, hoy),
        rachaMaxima: calcularRachaMaxima(fechas),
        ultimoIngreso: fechas.length ? fechas[fechas.length - 1] : null,
        totalIngresos: fechas.length,
        ingresoHoy: fechas.includes(hoy),
      };
    });

    filas.sort(
      (a, b) => b.rachaActual - a.rachaActual || b.rachaMaxima - a.rachaMaxima,
    );

    return { hoy, zonaHoraria: ZONA_HORARIA, total: filas.length, filas };
  }
}
