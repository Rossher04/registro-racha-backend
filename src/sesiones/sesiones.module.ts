import { Module } from '@nestjs/common';

import { SesionesService } from './sesiones.service';
import { SesionesController } from './sesiones.controller';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { IngresosModule } from '../ingresos/ingresos.module';
import { RachasModule } from '../rachas/rachas.module';

@Module({
  imports: [UsuariosModule, IngresosModule, RachasModule],
  controllers: [SesionesController],
  providers: [SesionesService],
})
export class SesionesModule {}
