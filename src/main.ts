import './instrument';
import { join } from 'path';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';

import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import * as Sentry from '@sentry/nestjs';
import { sendSlackNotification } from './common/helpers/slack-notifier';

let app: NestExpressApplication;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  app.useBodyParser('json', { limit: '50mb' });

  app.set('etag', false);

  // =========================================
  // CORS
  // =========================================

  app.enableCors({
    origin: process.env.CORS_ORIGIN ?? true,
    credentials: true,
  });

  // =========================================
  // STATIC FILES (uploads)
  // =========================================

  app.useStaticAssets(join(process.cwd(), 'uploads'), { prefix: '/uploads' });

  // =========================================
  // VALIDATION PIPE
  // =========================================

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,

      transformOptions: {
        enableImplicitConversion: true,
      },

      forbidNonWhitelisted: true,

      validationError: {
        target: false,
        value: true,
      },
    }),
  );

  // =========================================
  // FILTRO GLOBAL DE EXCEPCIONES
  // =========================================

  app.useGlobalFilters(new HttpExceptionFilter());

  // =========================================
  // LOGS DE TODAS LAS PETICIONES
  // =========================================

  app.use((req: any, res: any, next: any) => {
    const start = Date.now();

    console.log('\n');
    console.log('========================================');
    console.log(`📥 REQUEST`);
    console.log('========================================');

    console.log(`🌐 Método: ${req.method}`);
    console.log(`📌 URL: ${req.originalUrl}`);

    console.log(`📦 Body:`);
    console.log(req.body);

    console.log(`📋 Params:`);
    console.log(req.params);

    console.log(`🔎 Query:`);
    console.log(req.query);

    console.log(`🧾 Headers:`);
    console.log(req.headers);

    res.setHeader('Cache-Control', 'no-store');

    res.on('finish', () => {
      const duration = Date.now() - start;

      console.log('----------------------------------------');

      console.log(`📤 RESPONSE`);

      console.log(`✅ Status: ${res.statusCode}`);

      console.log(`⏱️ Tiempo: ${duration}ms`);

      console.log('========================================');
      console.log('\n');
    });

    next();
  });

  // =========================================
  // INICIAR SERVIDOR
  // =========================================

  const port = process.env.PORT ?? 3000;

  await app.listen(port);

  const logger = new Logger('Bootstrap');

  logger.log(`🚀 Servidor ejecutándose en puerto ${port}`);
}

bootstrap();

process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Rejection:', reason);
  const error = reason instanceof Error ? reason : new Error(String(reason));
  void gracefulShutdown(1, error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown(1, error);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  void gracefulShutdown(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  void gracefulShutdown(0);
});

async function gracefulShutdown(code: number, error?: Error) {
  console.log('Shutting down gracefully...');
  
  if (error) {
    try {
      // 1. Send to Sentry
      Sentry.captureException(error);
      
      // 2. Send to Slack
      await sendSlackNotification(`Fallo crítico del proceso: ${error.message}`, {
        Type: error.name || 'Error',
        Message: error.message,
        Stack: error.stack,
      });

      // 3. Flush Sentry events
      await Sentry.close(2000);
    } catch (err) {
      console.error('Error reporting failure before shutdown:', err);
    }
  }

  if (app) {
    try {
      await app.close();
      console.log('Application closed.');
    } catch (err) {
      console.error('Error during graceful shutdown:', err);
    }
  }
  process.exit(code);
}
