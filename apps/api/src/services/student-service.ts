import type {
  PaginatedStudents,
  StudentPayload,
  StudentQuery,
  StudentRecord
} from '@pillai/shared';
import type { Express } from 'express';

import { AppError } from '../lib/errors';
import type { StudentDataStore, StudentEntity } from '../store/types';
import { formatAdmissionNumber } from './admission-number';
import type { PhotoStorage } from './photo-storage';

const serializeStudent = (student: StudentEntity): StudentRecord => ({
  id: student.id,
  admissionNumber: student.admissionNumber,
  name: student.name,
  course: student.course,
  year: student.year,
  dateOfBirth: student.dateOfBirth.toISOString().slice(0, 10),
  email: student.email,
  mobileNumber: student.mobileNumber,
  gender: student.gender,
  address: student.address,
  photoUrl: student.photoUrl,
  createdAt: student.createdAt.toISOString(),
  updatedAt: student.updatedAt.toISOString()
});

export class StudentService {
  constructor(
    private readonly store: StudentDataStore,
    private readonly photoStorage: PhotoStorage
  ) {}

  async list(query: StudentQuery): Promise<PaginatedStudents> {
    const result = await this.store.listStudents(query);

    return {
      items: result.items.map(serializeStudent),
      total: result.total,
      page: query.page,
      pageSize: query.pageSize
    };
  }

  async getById(id: string) {
    const student = await this.store.findStudentById(id);

    if (!student) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', 'Student record was not found');
    }

    return serializeStudent(student);
  }

  async create(payload: StudentPayload, file?: Express.Multer.File) {
    const duplicate = await this.store.findStudentByEmail(payload.email);

    if (duplicate) {
      throw new AppError(409, 'DUPLICATE_EMAIL', 'Student email must be unique');
    }

    const admissionYear = new Date().getUTCFullYear();
    const sequence = await this.store.getNextAdmissionSequence(admissionYear);
    const admissionNumber = formatAdmissionNumber(admissionYear, sequence);
    const uploadedPhoto = file ? await this.photoStorage.upload(file) : null;

    try {
      const student = await this.store.createStudent({
        ...payload,
        admissionNumber,
        photoUrl: uploadedPhoto?.url ?? null,
        photoPublicId: uploadedPhoto?.publicId ?? null
      });

      return serializeStudent(student);
    } catch (error) {
      if (uploadedPhoto) {
        await this.photoStorage.destroy(uploadedPhoto.publicId);
      }

      throw error;
    }
  }

  async update(id: string, payload: StudentPayload, file?: Express.Multer.File) {
    const existing = await this.store.findStudentById(id);

    if (!existing) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', 'Student record was not found');
    }

    const duplicate = await this.store.findStudentByEmail(payload.email);

    if (duplicate && duplicate.id !== id) {
      throw new AppError(409, 'DUPLICATE_EMAIL', 'Student email must be unique');
    }

    const uploadedPhoto = file ? await this.photoStorage.upload(file) : null;

    try {
      const student = await this.store.updateStudent(id, {
        ...payload,
        photoUrl: uploadedPhoto?.url ?? existing.photoUrl,
        photoPublicId: uploadedPhoto?.publicId ?? existing.photoPublicId
      });

      if (!student) {
        throw new AppError(404, 'STUDENT_NOT_FOUND', 'Student record was not found');
      }

      if (uploadedPhoto && existing.photoPublicId) {
        await this.photoStorage.destroy(existing.photoPublicId);
      }

      return serializeStudent(student);
    } catch (error) {
      if (uploadedPhoto) {
        await this.photoStorage.destroy(uploadedPhoto.publicId);
      }

      throw error;
    }
  }

  async remove(id: string) {
    const deleted = await this.store.softDeleteStudent(id);

    if (!deleted) {
      throw new AppError(404, 'STUDENT_NOT_FOUND', 'Student record was not found');
    }
  }
}
