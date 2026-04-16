import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  SESSION_SECRET: z.string().min(16),
  SESSION_COOKIE_NAME: z.string().min(3).default('pillai.sid'),
  CSRF_SECRET: z.string().min(8),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default('')
});

export type AppEnv = z.infer<typeof envSchema>;

export const loadEnv = (source: Record<string, string | undefined> = process.env): AppEnv =>
  envSchema.parse(source);

export const createTestEnv = (overrides: Partial<AppEnv> = {}): AppEnv => ({
  NODE_ENV: 'test',
  PORT: 4000,
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/pillai_university',
  CLIENT_ORIGIN: 'http://localhost:5173',
  SESSION_SECRET: 'test-session-secret-1234567890',
  SESSION_COOKIE_NAME: 'pillai.sid',
  CSRF_SECRET: 'test-csrf-secret-1234567890',
  ADMIN_EMAIL: 'admin@pillaiuniversity.test',
  ADMIN_PASSWORD: 'ChangeMe123!',
  CLOUDINARY_CLOUD_NAME: '',
  CLOUDINARY_API_KEY: '',
  CLOUDINARY_API_SECRET: '',
  ...overrides
});
