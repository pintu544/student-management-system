import { z } from 'zod';

export const genderValues = ['male', 'female', 'other'] as const;
export const studentSortFields = [
  'admissionNumber',
  'name',
  'course',
  'year',
  'createdAt'
] as const;
export const sortOrders = ['asc', 'desc'] as const;

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Enter a valid date');

const mobileNumberSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{10,15}$/, 'Enter a valid mobile number');

export const studentPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  course: z.string().trim().min(2, 'Course is required').max(120),
  year: z.coerce
    .number()
    .int('Year must be a whole number')
    .min(1, 'Year must be between 1 and 8')
    .max(8, 'Year must be between 1 and 8'),
  dateOfBirth: isoDateSchema,
  email: z.string().trim().email('Enter a valid email').max(255),
  mobileNumber: mobileNumberSchema,
  gender: z.enum(genderValues, { message: 'Select a gender' }),
  address: z.string().trim().min(5, 'Address is required').max(500)
});

export const studentRecordSchema = studentPayloadSchema.extend({
  id: z.string().uuid(),
  admissionNumber: z.string().regex(/^PU\d{4}-\d{4}$/),
  photoUrl: z.string().url().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});

export const studentQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(120).optional().default(''),
  course: z.string().trim().max(120).optional(),
  year: z.coerce.number().int().min(1).max(8).optional(),
  gender: z.enum(genderValues).optional(),
  sortBy: z.enum(studentSortFields).default('createdAt'),
  sortOrder: z.enum(sortOrders).default('desc')
});

export const paginatedStudentsSchema = z.object({
  items: z.array(studentRecordSchema),
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1)
});

export const loginPayloadSchema = z.object({
  email: z.string().trim().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

export const authUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email()
});

export const csrfTokenSchema = z.object({
  csrfToken: z.string().min(1)
});

export const apiFieldErrorsSchema = z.record(z.array(z.string()));

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z
      .object({
        fields: apiFieldErrorsSchema.optional()
      })
      .partial()
      .optional()
  })
});

export type Gender = (typeof genderValues)[number];
export type StudentSortField = (typeof studentSortFields)[number];
export type SortOrder = (typeof sortOrders)[number];

export type StudentPayload = z.infer<typeof studentPayloadSchema>;
export type StudentRecord = z.infer<typeof studentRecordSchema>;
export type StudentQuery = z.infer<typeof studentQuerySchema>;
export type PaginatedStudents = z.infer<typeof paginatedStudentsSchema>;
export type LoginPayload = z.infer<typeof loginPayloadSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
