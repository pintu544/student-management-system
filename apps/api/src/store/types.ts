import type { Gender, StudentPayload, StudentQuery } from '@pillai/shared';

export type AdminEntity = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

export type StudentEntity = {
  id: string;
  admissionNumber: string;
  name: string;
  course: string;
  year: number;
  dateOfBirth: Date;
  email: string;
  mobileNumber: string;
  gender: Gender;
  address: string;
  photoUrl: string | null;
  photoPublicId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

export type CreateStudentInput = StudentPayload & {
  admissionNumber: string;
  photoUrl: string | null;
  photoPublicId: string | null;
};

export type UpdateStudentInput = StudentPayload & {
  photoUrl: string | null;
  photoPublicId: string | null;
};

export interface StudentDataStore {
  findAdminByEmail(email: string): Promise<AdminEntity | null>;
  getNextAdmissionSequence(year: number): Promise<number>;
  listStudents(query: StudentQuery): Promise<{ items: StudentEntity[]; total: number }>;
  findStudentById(id: string): Promise<StudentEntity | null>;
  findStudentByEmail(email: string): Promise<StudentEntity | null>;
  createStudent(input: CreateStudentInput): Promise<StudentEntity>;
  updateStudent(id: string, input: UpdateStudentInput): Promise<StudentEntity | null>;
  softDeleteStudent(id: string): Promise<boolean>;
}
