import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';

import { SesionesService } from './sesiones.service';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto';

@Controller('sesiones')
export class SesionesController {
  constructor(private readonly servicio: SesionesService) {}

  @Post('ingresar')
  @HttpCode(HttpStatus.OK)
  ingresar(@Body() dto: IniciarSesionDto) {
    return this.servicio.iniciar(dto);
  }
}
