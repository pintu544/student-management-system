import { Router as createRouter, type Router } from 'express';

export const createHealthRouter = (): Router => {
  const router = createRouter();

  router.get('/health', (_request, response) => {
    response.json({
      status: 'ok'
    });
  });

  router.get('/ready', (_request, response) => {
    response.json({
      status: 'ready'
    });
  });

  return router;
};
