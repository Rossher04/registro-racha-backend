import { IsString, Matches } from 'class-validator';

/** Registro manual de un ingreso en una fecha dada (herramienta de demostracion). */
export class RegistrarIngresoDto {
  @IsString({ message: 'El usuario debe ser texto' })
  usuario: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'La fecha debe tener el formato AAAA-MM-DD',
  })
  fecha: string;
}
