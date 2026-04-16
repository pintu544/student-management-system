import { studentPayloadSchema, studentQuerySchema } from '@pillai/shared';
import multer from 'multer';
import { Router as createRouter, type Router } from 'express';

import { AppError } from '../lib/errors';
import { asyncHandler } from '../lib/http';
import { requireAuth } from '../middleware/auth';
import { requireCsrf } from '../middleware/csrf';
import { StudentService } from '../services/student-service';

const acceptedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_request, file, callback) => {
    if (!acceptedMimeTypes.includes(file.mimetype)) {
      callback(new AppError(400, 'INVALID_PHOTO_TYPE', 'Photo must be JPG, PNG, or WEBP'));
      return;
    }

    callback(null, true);
  }
});

type StudentRouterDependencies = {
  studentService: StudentService;
};

export const createStudentRouter = ({
  studentService
}: StudentRouterDependencies): Router => {
  const router = createRouter();

  router.use(requireAuth);

  router.get(
    '/',
    asyncHandler(async (request, response) => {
      const query = studentQuerySchema.parse(request.query);
      const result = await studentService.list(query);

      response.json(result);
    })
  );

  router.get(
    '/:id',
    asyncHandler(async (request, response) => {
      const student = await studentService.getById(String(request.params.id));

      response.json({ student });
    })
  );

  router.post(
    '/',
    requireCsrf,
    upload.single('photo'),
    asyncHandler(async (request, response) => {
      const payload = studentPayloadSchema.parse(request.body);
      const student = await studentService.create(payload, request.file ?? undefined);

      response.status(201).json({ student });
    })
  );

  router.put(
    '/:id',
    requireCsrf,
    upload.single('photo'),
    asyncHandler(async (request, response) => {
      const payload = studentPayloadSchema.parse(request.body);
      const student = await studentService.update(
        String(request.params.id),
        payload,
        request.file ?? undefined
      );

      response.json({ student });
    })
  );

  router.delete(
    '/:id',
    requireCsrf,
    asyncHandler(async (request, response) => {
      await studentService.remove(String(request.params.id));
      response.status(204).send();
    })
  );

  return router;
};
