import { PrismaClient } from '@prisma/client';
import connectPgSimple from 'connect-pg-simple';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { loadEnv, type AppEnv } from './config/env';
import { createLogger } from './config/logger';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import { createAuthRouter } from './routes/auth.routes';
import { createHealthRouter } from './routes/health.routes';
import { createStudentRouter } from './routes/student.routes';
import {
  createCloudinaryPhotoStorage,
  createUnavailablePhotoStorage,
  type PhotoStorage
} from './services/photo-storage';
import { StudentService } from './services/student-service';
import { PrismaDataStore } from './store/prisma-data-store';
import type { StudentDataStore } from './store/types';

type AppDependencies = {
  env?: AppEnv;
  store?: StudentDataStore;
  photoStorage?: PhotoStorage;
  sessionStore?: session.Store;
};

export const createApp = (dependencies: AppDependencies = {}) => {
  const env = dependencies.env ?? loadEnv();
  const logger = createLogger(env);
  const app = express();

  const prisma = dependencies.store ? null : new PrismaClient();
  const store = dependencies.store ?? new PrismaDataStore(prisma as PrismaClient);
  const photoStorage =
    dependencies.photoStorage ??
    (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
      ? createCloudinaryPhotoStorage(env)
      : createUnavailablePhotoStorage());

  if (env.NODE_ENV !== 'test') {
    app.set('trust proxy', 1);
  }

  app.use(pinoHttp({ logger }));
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true
    })
  );
  app.use(
    helmet({
      crossOriginResourcePolicy: false
    })
  );
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: env.NODE_ENV === 'production' ? 200 : 1000,
      standardHeaders: 'draft-7',
      legacyHeaders: false
    })
  );
  app.use(express.json());

  const PostgresStore = connectPgSimple(session);
  const sessionStore =
    dependencies.sessionStore ??
    (env.NODE_ENV === 'test'
      ? undefined
      : new PostgresStore({
          conString: env.DATABASE_URL,
          createTableIfMissing: true
        }));

  app.use(
    session({
      name: env.SESSION_COOKIE_NAME,
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      rolling: true,
      store: sessionStore,
      cookie: {
        httpOnly: true,
        sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 8
      }
    })
  );

  const studentService = new StudentService(store, photoStorage);

  app.use(createHealthRouter());
  app.use('/auth', createAuthRouter({ store }));
  app.use('/students', createStudentRouter({ studentService }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
