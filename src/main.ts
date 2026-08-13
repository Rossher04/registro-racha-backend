import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS: en produccion se limita a la URL de Vercel (variable FRONTEND_URL).
  // Si no esta definida, se permite cualquier origen para poder probar en local.
  const frontend = process.env.FRONTEND_URL;
  app.enableCors({
    origin: frontend ? frontend.split(',').map((u) => u.trim()) : true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const puerto = process.env.PORT || 3000;
  await app.listen(puerto, '0.0.0.0');
  console.log(`API escuchando en el puerto ${puerto}`);
}
bootstrap();
