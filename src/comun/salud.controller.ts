import { Controller, Get } from '@nestjs/common';
import { fechaHoy, ZONA_HORARIA } from './fecha.util';

@Controller()
export class SaludController {
  @Get()
  raiz() {
    return {
      servicio: 'API de racha de dias consecutivos',
      documentacion: [
        'POST /usuarios',
        'GET  /usuarios',
        'GET  /usuarios/:id',
        'POST /sesiones/ingresar',
        'GET  /rachas',
        'GET  /rachas/:usuario',
        'GET  /ingresos/:usuario',
      ],
    };
  }

  // Sirve para despertar el servicio de Render antes de presentar.
  @Get('salud')
  salud() {
    return { estado: 'ok', zonaHoraria: ZONA_HORARIA, hoy: fechaHoy() };
  }
}
