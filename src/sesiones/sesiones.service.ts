import { Injectable, UnauthorizedException } from '@nestjs/common';

import { UsuariosService } from '../usuarios/usuarios.service';
import { IngresosService } from '../ingresos/ingresos.service';
import { RachasService } from '../rachas/rachas.service';
import { fechaHoy } from '../comun/fecha.util';
import { clasificarIngreso, ResultadoRacha } from '../comun/racha.calculadora';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto';

const MENSAJES: Record<ResultadoRacha, string> = {
  primer_ingreso: 'Primer inicio de sesion registrado. La racha empieza en 1.',
  continuada: 'Tambien iniciaste sesion ayer: la racha continua y se incrementa.',
  reiniciada: 'No iniciaste sesion el dia anterior: la racha se reinicia en 1.',
  ya_registrado: 'Ya habias iniciado sesion hoy: la racha no cambia.',
};

@Injectable()
export class SesionesService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly ingresosService: IngresosService,
    private readonly rachasService: RachasService,
  ) {}

  /**
   * Inicio de sesion. Si las credenciales son validas:
   *  1. se consulta el ultimo ingreso PREVIO al de hoy,
   *  2. se clasifica la racha (continua / se reinicia / ya estaba registrada),
   *  3. se registra el ingreso de hoy si aun no existia,
   *  4. se devuelve el panel recalculado.
   */
  async iniciar(dto: IniciarSesionDto) {
    const usuario = await this.usuariosService.buscarPorNombreUsuario(
      dto.usuario,
    );
    if (!usuario) {
      throw new UnauthorizedException('Usuario o contrasenia incorrectos');
    }

    const valida = await this.usuariosService.verificarContrasenia(
      usuario,
      dto.contrasenia,
    );
    if (!valida) {
      throw new UnauthorizedException('Usuario o contrasenia incorrectos');
    }

    const hoy = fechaHoy();
    const ultimoIngresoPrevio = await this.ingresosService.ultimaFecha(
      usuario.id,
    );
    const resultado = clasificarIngreso(ultimoIngresoPrevio, hoy);

    await this.ingresosService.registrarSiNoExiste(usuario.id, hoy);

    const panel = await this.rachasService.panelDeUsuario(usuario.usuario);

    return {
      mensaje: MENSAJES[resultado],
      resultado,
      ultimoIngresoPrevio,
      ...panel,
    };
  }
}
