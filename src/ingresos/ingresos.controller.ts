import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { IngresosService } from './ingresos.service';
import { RegistrarIngresoDto } from './dto/registrar-ingreso.dto';

@Controller('ingresos')
export class IngresosController {
  constructor(private readonly servicio: IngresosService) {}

  @Get(':usuario')
  historial(@Param('usuario') usuario: string) {
    return this.servicio.historialPorUsuario(usuario);
  }

  @Post()
  registrarManual(@Body() dto: RegistrarIngresoDto) {
    return this.servicio.registrarManual(dto);
  }
}
