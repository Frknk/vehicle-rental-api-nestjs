import * as Sentry from '@sentry/nestjs';

const dsn = process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn: dsn,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: 1.0,
  });
  console.log('🛡️ Sentry initialized successfully.');
} else {
  console.warn('⚠️ Sentry DSN not found in environment. Sentry reporting is disabled.');
}
