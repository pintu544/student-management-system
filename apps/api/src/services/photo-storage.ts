import { v2 as cloudinary } from 'cloudinary';
import type { Express } from 'express';

import type { AppEnv } from '../config/env';
import { AppError } from '../lib/errors';

export type UploadedPhoto = {
  url: string;
  publicId: string;
};

export interface PhotoStorage {
  upload(file: Express.Multer.File): Promise<UploadedPhoto>;
  destroy(publicId: string): Promise<void>;
}

export const createCloudinaryPhotoStorage = (env: AppEnv): PhotoStorage => {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true
  });

  return {
    upload: async (file) =>
      new Promise<UploadedPhoto>((resolve, reject) => {
        const upload = cloudinary.uploader.upload_stream(
          {
            folder: 'pillai-university/students',
            resource_type: 'image'
          },
          (error, result) => {
            if (error || !result) {
              reject(error ?? new Error('Upload failed'));
              return;
            }

            resolve({
              url: result.secure_url,
              publicId: result.public_id
            });
          }
        );

        upload.end(file.buffer);
      }),
    destroy: async (publicId) => {
      await cloudinary.uploader.destroy(publicId, { invalidate: true });
    }
  };
};

export const createUnavailablePhotoStorage = (): PhotoStorage => ({
  upload: async () => {
    throw new AppError(
      503,
      'PHOTO_STORAGE_UNAVAILABLE',
      'Photo storage is not configured in this environment'
    );
  },
  destroy: async () => undefined
});

export class InMemoryPhotoStorage implements PhotoStorage {
  private counter = 0;
  readonly destroyed = new Set<string>();

  async upload(file: Express.Multer.File) {
    this.counter += 1;

    return {
      url: `https://storage.test/student-${this.counter}.${file.mimetype.split('/')[1] ?? 'jpg'}`,
      publicId: `student-${this.counter}`
    };
  }

  async destroy(publicId: string) {
    this.destroyed.add(publicId);
  }
}
