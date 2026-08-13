import { Controller, Get, Param } from '@nestjs/common';

import { RachasService } from './rachas.service';

@Controller('rachas')
export class RachasController {
  constructor(private readonly servicio: RachasService) {}

  @Get()
  panelGeneral() {
    return this.servicio.panelGeneral();
  }

  @Get(':usuario')
  panelDeUsuario(@Param('usuario') usuario: string) {
    return this.servicio.panelDeUsuario(usuario);
  }
}
