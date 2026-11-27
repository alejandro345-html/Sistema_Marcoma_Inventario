import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validación de datos enviados a la API
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Habilitar CORS para permitir conexiones desde el frontend
  app.enableCors();

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('Sistema de Gestión de Activos Fijos - Marcoma')
    .setDescription(
      'API para la gestión y administración de activos fijos de la Unidad Educativa Marcoma',
    )
    .setVersion('1.0')
    .build();

  // Generar documentación de la API
  const document = SwaggerModule.createDocument(app, config);

  // Habilitar Swagger en la ruta /api
  SwaggerModule.setup('api', app, document);

  // Iniciar servidor
  await app.listen(3000);
}

bootstrap();