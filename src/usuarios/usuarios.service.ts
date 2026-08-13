import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';

import { Usuario } from './usuario.entity';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly repositorio: Repository<Usuario>,
  ) {}

  async crear(dto: CrearUsuarioDto): Promise<Omit<Usuario, 'contrasenia'>> {
    const existente = await this.repositorio.findOne({
      where: { usuario: dto.usuario },
    });
    if (existente) {
      throw new ConflictException(`El usuario "${dto.usuario}" ya esta registrado`);
    }

    const nuevo = this.repositorio.create({
      usuario: dto.usuario,
      nombre: dto.nombre,
      contrasenia: await bcrypt.hash(dto.contrasenia, 10),
    });

    const guardado = await this.repositorio.save(nuevo);
    return this.sinContrasenia(guardado);
  }

  async listar(): Promise<Omit<Usuario, 'contrasenia'>[]> {
    const usuarios = await this.repositorio.find({ order: { id: 'ASC' } });
    return usuarios.map((u) => this.sinContrasenia(u));
  }

  async obtenerPorId(id: number): Promise<Omit<Usuario, 'contrasenia'>> {
    const usuario = await this.repositorio.findOne({ where: { id } });
    if (!usuario) {
      throw new NotFoundException(`No existe el usuario con id ${id}`);
    }
    return this.sinContrasenia(usuario);
  }

  /** Uso interno (login y rachas): si devuelve la entidad completa. */
  async buscarPorNombreUsuario(nombreUsuario: string): Promise<Usuario | null> {
    return this.repositorio.findOne({ where: { usuario: nombreUsuario } });
  }

  async obtenerPorNombreUsuario(nombreUsuario: string): Promise<Usuario> {
    const usuario = await this.buscarPorNombreUsuario(nombreUsuario);
    if (!usuario) {
      throw new NotFoundException(`No existe el usuario "${nombreUsuario}"`);
    }
    return usuario;
  }

  async verificarContrasenia(
    usuario: Usuario,
    contrasenia: string,
  ): Promise<boolean> {
    return bcrypt.compare(contrasenia, usuario.contrasenia);
  }

  private sinContrasenia(usuario: Usuario): Omit<Usuario, 'contrasenia'> {
    const { contrasenia, ...resto } = usuario;
    return resto;
  }
}
