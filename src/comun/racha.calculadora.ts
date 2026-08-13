import { diferenciaEnDias } from './fecha.util';

/**
 * Nucleo de la logica de negocio del parcial.
 *
 * La racha NO se guarda como columna: se deriva del historial de ingresos.
 * Asi, insertar filas manualmente en la tabla `ingreso` alarga la racha de
 * verdad, tal como pide el enunciado.
 *
 * Todas las funciones reciben fechas AAAA-MM-DD ordenadas ascendentemente y
 * sin repetidos (la restriccion UNIQUE (usuario_id, fecha) lo garantiza).
 */

/**
 * Racha actual: cantidad de dias consecutivos que termina en el ultimo ingreso,
 * siempre que ese ultimo ingreso sea hoy o ayer. Si el ultimo ingreso es
 * anterior a ayer la racha ya se rompio y vale 0.
 */
export function calcularRachaActual(fechas: string[], hoy: string): number {
  if (fechas.length === 0) return 0;

  const ultima = fechas[fechas.length - 1];
  const distancia = diferenciaEnDias(ultima, hoy);
  if (distancia > 1 || distancia < 0) return 0;

  let racha = 1;
  for (let i = fechas.length - 1; i > 0; i--) {
    if (diferenciaEnDias(fechas[i - 1], fechas[i]) === 1) racha++;
    else break;
  }
  return racha;
}

/** Racha maxima historica: la corrida de dias consecutivos mas larga del historial. */
export function calcularRachaMaxima(fechas: string[]): number {
  if (fechas.length === 0) return 0;

  let maxima = 1;
  let corrida = 1;
  for (let i = 1; i < fechas.length; i++) {
    if (diferenciaEnDias(fechas[i - 1], fechas[i]) === 1) corrida++;
    else corrida = 1;
    if (corrida > maxima) maxima = corrida;
  }
  return maxima;
}

/**
 * Que paso con la racha al registrar el ingreso de hoy, comparando contra el
 * ultimo ingreso previo:
 *  - `primer_ingreso`  no habia historial          -> racha 1
 *  - `continuada`      hubo ingreso ayer           -> racha +1
 *  - `reiniciada`      no hubo ingreso ayer        -> racha 1
 *  - `ya_registrado`   ya habia iniciado sesion hoy -> racha sin cambio
 */
export type ResultadoRacha =
  | 'primer_ingreso'
  | 'continuada'
  | 'reiniciada'
  | 'ya_registrado';

export function clasificarIngreso(
  ultimoIngresoPrevio: string | null,
  hoy: string,
): ResultadoRacha {
  if (!ultimoIngresoPrevio) return 'primer_ingreso';

  const distancia = diferenciaEnDias(ultimoIngresoPrevio, hoy);
  if (distancia === 0) return 'ya_registrado';
  if (distancia === 1) return 'continuada';
  return 'reiniciada';
}
