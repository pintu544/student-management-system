import type { NextFunction, Request, Response } from 'express';

import { normalizeError } from '../lib/errors';

export const errorHandler = (
  error: unknown,
  request: Request,
  response: Response,
  next: NextFunction
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  const appError = normalizeError(error);

  request.log.error(
    {
      code: appError.code,
      details: appError.details,
      message: appError.message
    },
    'request failed'
  );

  response.status(appError.statusCode).json({
    error: {
      code: appError.code,
      message: appError.message,
      details: appError.details
    }
  });
};
