import pino from 'pino';

import type { AppEnv } from './env';

export const createLogger = (env: AppEnv) =>
  pino({
    level: env.NODE_ENV === 'production' ? 'info' : 'debug',
    redact: ['req.headers.cookie', 'req.headers.authorization', 'res.headers["set-cookie"]']
  });
