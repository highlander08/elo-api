// // main.ts
// import * as dns from 'dns';
// dns.setDefaultResultOrder('ipv4first'); // Força IPv4 primeiro

// import { NestFactory } from '@nestjs/core';
// import { AppModule } from './app.module';
// import { ValidationPipe } from '@nestjs/common';

// async function bootstrap() {
   
//   const app = await NestFactory.create(AppModule, { cors: true });

//   // Middleware para charset UTF-8
//   app.use((req, res, next) => {
//     res.header('Content-Type', 'application/json; charset=utf-8');
//     next();
//   });

//   // Adicione isso para validação global
//   app.useGlobalPipes(
//     new ValidationPipe({
//       whitelist: true, // Remove propriedades não definidas no DTO
//       forbidNonWhitelisted: true, // Lança erro se houver propriedades não definidas
//       transform: true, // Transforma os tipos automaticamente
//     }),
//   );

//   // Configura CORS manualmente (melhor prática)
//   app.enableCors({
//     origin: ['*'], // libera seu frontend
//     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
//     credentials: true,
//   });

//   const port = process.env.PORT ?? 3002;
//   await app.listen(port);

//   console.log(`🚀 Servidor rodando em http://localhost:${port}`);
// }

// bootstrap();
// src/main.ts
import * as dns from 'dns';
dns.setDefaultResultOrder('ipv4first'); // Força IPv4 (bom para Supabase)

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // VALIDAÇÃO GLOBAL (DTOs)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      // Garante que strings com acentos cheguem corretas
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // CORS CORRETO (libera frontend em localhost:3001)
  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'], // Next.js
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // REMOVA o middleware manual de Content-Type
  // NÃO use res.header() aqui — o NestJS já faz isso!

  const port = process.env.PORT ?? 3002;
  await app.listen(port);

  console.log(`Servidor rodando em http://localhost:${port}`);
  console.log(`Frontend permitido: http://localhost:3001`);
}

bootstrap();
