import { Module } from '@nestjs/common';

import { RachasService } from './rachas.service';
import { RachasController } from './rachas.controller';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { IngresosModule } from '../ingresos/ingresos.module';

@Module({
  imports: [UsuariosModule, IngresosModule],
  controllers: [RachasController],
  providers: [RachasService],
  exports: [RachasService],
})
export class RachasModule {}
