import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';

/** Configurazione condivisa tra avvio reale e test. */
export function configure(app: NestExpressApplication): void {
  app.setGlobalPrefix('api');
  // dietro nginx: l'IP del telefono arriva in X-Forwarded-For
  app.set('trust proxy', 1);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}
