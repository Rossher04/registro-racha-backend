import { IsString, Length } from 'class-validator';

export class IniciarSesionDto {
  @IsString({ message: 'El usuario debe ser texto' })
  @Length(3, 50, { message: 'El usuario debe tener entre 3 y 50 caracteres' })
  usuario: string;

  @IsString({ message: 'La contrasenia debe ser texto' })
  @Length(4, 60, { message: 'La contrasenia debe tener entre 4 y 60 caracteres' })
  contrasenia: string;
}
