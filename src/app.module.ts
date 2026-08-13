import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UsuariosModule } from './usuarios/usuarios.module';
import { IngresosModule } from './ingresos/ingresos.module';
import { SesionesModule } from './sesiones/sesiones.module';
import { RachasModule } from './rachas/rachas.module';
import { SaludController } from './comun/salud.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const comun = {
          type: 'postgres' as const,
          schema: config.get<string>('DB_SCHEMA') || 'racha',
          autoLoadEntities: true,
          synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
          logging: config.get<string>('DB_LOGGING') === 'true',
          ssl:
            config.get<string>('DB_SSL') === 'false'
              ? false
              : { rejectUnauthorized: false },
        };

        // Camino 1: una sola variable con la cadena de conexion completa.
        const url = config.get<string>('DATABASE_URL');
        if (url) {
          console.log(
            `[BD] Usando DATABASE_URL -> ${url.replace(/:[^:@/]*@/, ':****@')} (schema ${comun.schema})`,
          );
          return { ...comun, url };
        }

        // Camino 2: variables sueltas.
        const host = config.get<string>('DB_HOST');
        if (!host) {
          throw new Error(
            'Falta la configuracion de la base de datos: define DATABASE_URL, ' +
              'o bien DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD y DB_DATABASE. ' +
              'Sin esto el driver intenta conectarse a localhost:5432 y falla con ECONNREFUSED.',
          );
        }

        const puerto = parseInt(config.get<string>('DB_PORT') || '5432', 10);
        const usuario = config.get<string>('DB_USERNAME');
        const base = config.get<string>('DB_DATABASE');
        console.log(
          `[BD] Conectando a ${host}:${puerto}/${base} como ${usuario} (schema ${comun.schema})`,
        );

        return {
          ...comun,
          host,
          port: puerto,
          username: usuario,
          password: config.get<string>('DB_PASSWORD'),
          database: base,
        };
      },
    }),
    UsuariosModule,
    IngresosModule,
    SesionesModule,
    RachasModule,
  ],
  controllers: [SaludController],
})
export class AppModule {}
