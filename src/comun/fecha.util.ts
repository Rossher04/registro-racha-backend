/**
 * Utilidades de fecha.
 *
 * Render corre en UTC. Si se usara `new Date()` directo, entre las 18:00 y la
 * medianoche de Guatemala el servidor ya estaria contando el dia siguiente y la
 * racha se calcularia mal. Por eso el "dia de hoy" se resuelve siempre en la
 * zona horaria fija de abajo y se maneja como texto AAAA-MM-DD.
 */
export const ZONA_HORARIA = 'America/Guatemala';

const MS_POR_DIA = 86_400_000;

/** Fecha calendario de hoy en la zona horaria del sistema, como AAAA-MM-DD. */
export function fechaHoy(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Normaliza a AAAA-MM-DD lo que devuelva el driver (string o Date). */
export function aTextoFecha(valor: string | Date): string {
  if (valor instanceof Date) {
    const anio = valor.getUTCFullYear();
    const mes = String(valor.getUTCMonth() + 1).padStart(2, '0');
    const dia = String(valor.getUTCDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }
  return String(valor).slice(0, 10);
}

/** Dias calendario que hay de `desde` hasta `hasta` (ambos AAAA-MM-DD). */
export function diferenciaEnDias(desde: string, hasta: string): number {
  return Math.round((Date.parse(hasta) - Date.parse(desde)) / MS_POR_DIA);
}

/** Resta `dias` a una fecha AAAA-MM-DD y devuelve el resultado en el mismo formato. */
export function restarDias(fecha: string, dias: number): string {
  return new Date(Date.parse(fecha) - dias * MS_POR_DIA)
    .toISOString()
    .slice(0, 10);
}
