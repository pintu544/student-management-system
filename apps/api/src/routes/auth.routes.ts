import { authUserSchema, loginPayloadSchema } from '@pillai/shared';
import { Router as createRouter, type Router } from 'express';

import { AppError } from '../lib/errors';
import { asyncHandler } from '../lib/http';
import { verifyPassword } from '../lib/password';
import {
  clearSessionUser,
  destroySession,
  ensureCsrfToken,
  getSessionUser,
  regenerateSession,
  rotateCsrfToken,
  saveSession,
  setSessionUser
} from '../lib/session';
import type { StudentDataStore } from '../store/types';

type AuthRouterDependencies = {
  store: Pick<StudentDataStore, 'findAdminByEmail'>;
};

export const createAuthRouter = ({ store }: AuthRouterDependencies): Router => {
  const router = createRouter();

  router.get('/csrf-token', (request, response) => {
    response.json({
      csrfToken: ensureCsrfToken(request)
    });
  });

  router.get('/me', (request, response) => {
    response.json({
      user: getSessionUser(request)
    });
  });

  router.post(
    '/login',
    asyncHandler(async (request, response) => {
      const payload = loginPayloadSchema.parse(request.body);
      const admin = await store.findAdminByEmail(payload.email);

      if (!admin) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      }

      const passwordMatches = await verifyPassword(payload.password, admin.passwordHash);

      if (!passwordMatches) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
      }

      await regenerateSession(request);
      setSessionUser(request, authUserSchema.parse({ id: admin.id, email: admin.email }));
      rotateCsrfToken(request);
      await saveSession(request);

      response.json({
        user: getSessionUser(request)
      });
    })
  );

  router.post(
    '/logout',
    asyncHandler(async (request, response) => {
      clearSessionUser(request);
      await destroySession(request);

      response.status(200).json({
        ok: true
      });
    })
  );

  return router;
};
