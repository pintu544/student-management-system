import type { NextFunction, Request, Response } from 'express';

import { AppError } from '../lib/errors';
import { getSessionUser } from '../lib/session';

export const requireAuth = (request: Request, _response: Response, next: NextFunction) => {
  if (!getSessionUser(request)) {
    next(new AppError(401, 'UNAUTHORIZED', 'You must be logged in'));
    return;
  }

  next();
};
