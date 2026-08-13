import { IsString, Length, Matches } from 'class-validator';

export class CrearUsuarioDto {
  @IsString({ message: 'El usuario debe ser texto' })
  @Length(3, 50, { message: 'El usuario debe tener entre 3 y 50 caracteres' })
  @Matches(/^[a-zA-Z0-9._-]+$/, {
    message: 'El usuario solo admite letras, numeros, punto, guion y guion bajo',
  })
  usuario: string;

  @IsString({ message: 'El nombre debe ser texto' })
  @Length(3, 120, { message: 'El nombre debe tener entre 3 y 120 caracteres' })
  nombre: string;

  @IsString({ message: 'La contrasenia debe ser texto' })
  @Length(4, 60, { message: 'La contrasenia debe tener entre 4 y 60 caracteres' })
  contrasenia: string;
}
