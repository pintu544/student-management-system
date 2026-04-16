import { randomBytes } from 'node:crypto';

import type { Request } from 'express';
import session from 'express-session';

import { AppError } from './errors';

export type SessionUser = {
  id: string;
  email: string;
};

type SessionState = session.Session &
  Partial<session.SessionData> & {
    adminUser?: SessionUser;
    csrfToken?: string;
  };

const getState = (request: Request) => request.session as SessionState;

export const getSessionUser = (request: Request) => getState(request).adminUser ?? null;

export const setSessionUser = (request: Request, user: SessionUser) => {
  getState(request).adminUser = user;
};

export const clearSessionUser = (request: Request) => {
  delete getState(request).adminUser;
};

export const ensureCsrfToken = (request: Request) => {
  const state = getState(request);

  if (!state.csrfToken) {
    state.csrfToken = randomBytes(32).toString('hex');
  }

  return state.csrfToken;
};

export const rotateCsrfToken = (request: Request) => {
  getState(request).csrfToken = randomBytes(32).toString('hex');
  return getState(request).csrfToken as string;
};

export const assertCsrfToken = (request: Request) => {
  const sessionToken = ensureCsrfToken(request);
  const requestToken = request.get('x-csrf-token');

  if (!requestToken || requestToken !== sessionToken) {
    throw new AppError(403, 'CSRF_TOKEN_INVALID', 'Invalid CSRF token');
  }
};

export const regenerateSession = async (request: Request) =>
  new Promise<void>((resolve, reject) => {
    request.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

export const saveSession = async (request: Request) =>
  new Promise<void>((resolve, reject) => {
    request.session.save((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

export const destroySession = async (request: Request) =>
  new Promise<void>((resolve, reject) => {
    request.session.destroy((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
