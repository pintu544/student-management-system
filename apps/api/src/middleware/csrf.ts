import type { NextFunction, Request, Response } from 'express';

import { assertCsrfToken } from '../lib/session';

export const requireCsrf = (request: Request, _response: Response, next: NextFunction) => {
  try {
    assertCsrfToken(request);
    next();
  } catch (error) {
    next(error);
  }
};
