import { randomUUID } from 'node:crypto';

import type { StudentQuery } from '@pillai/shared';

import type {
  AdminEntity,
  CreateStudentInput,
  StudentDataStore,
  StudentEntity,
  UpdateStudentInput
} from './types';

type SeedAdmin = Pick<AdminEntity, 'email' | 'passwordHash'> &
  Partial<Pick<AdminEntity, 'id' | 'createdAt' | 'updatedAt'>>;

const compareBy = (
  left: StudentEntity,
  right: StudentEntity,
  field: StudentQuery['sortBy'],
  direction: StudentQuery['sortOrder']
) => {
  const multiplier = direction === 'asc' ? 1 : -1;

  if (field === 'year') {
    return (left.year - right.year) * multiplier;
  }

  if (field === 'createdAt') {
    return (left.createdAt.getTime() - right.createdAt.getTime()) * multiplier;
  }

  return String(left[field]).localeCompare(String(right[field])) * multiplier;
};

export class MemoryDataStore implements StudentDataStore {
  private admins = new Map<string, AdminEntity>();
  private students = new Map<string, StudentEntity>();
  private admissionCounters = new Map<number, number>();

  constructor(seed: { admins?: SeedAdmin[]; students?: StudentEntity[] } = {}) {
    seed.admins?.forEach((admin) => this.seedAdmin(admin));
    seed.students?.forEach((student) => this.students.set(student.id, student));
  }

  seedAdmin(admin: SeedAdmin) {
    const now = new Date();
    const entity: AdminEntity = {
      id: admin.id ?? randomUUID(),
      email: admin.email.toLowerCase(),
      passwordHash: admin.passwordHash,
      createdAt: admin.createdAt ?? now,
      updatedAt: admin.updatedAt ?? now
    };

    this.admins.set(entity.email, entity);
  }

  async findAdminByEmail(email: string) {
    return this.admins.get(email.toLowerCase()) ?? null;
  }

  async getNextAdmissionSequence(year: number) {
    const current = this.admissionCounters.get(year) ?? 0;
    const next = current + 1;
    this.admissionCounters.set(year, next);
    return next;
  }

  async listStudents(query: StudentQuery) {
    const search = query.search.toLowerCase();

    const filtered = [...this.students.values()]
      .filter((student) => !student.deletedAt)
      .filter((student) =>
        search
          ? [
              student.admissionNumber,
              student.name,
              student.email,
              student.mobileNumber
            ].some((value) => value.toLowerCase().includes(search))
          : true
      )
      .filter((student) =>
        query.course ? student.course.toLowerCase() === query.course.toLowerCase() : true
      )
      .filter((student) => (query.year ? student.year === query.year : true))
      .filter((student) => (query.gender ? student.gender === query.gender : true))
      .sort((left, right) => compareBy(left, right, query.sortBy, query.sortOrder));

    const start = (query.page - 1) * query.pageSize;
    const end = start + query.pageSize;

    return {
      items: filtered.slice(start, end),
      total: filtered.length
    };
  }

  async findStudentById(id: string) {
    const student = this.students.get(id) ?? null;
    return student && !student.deletedAt ? student : null;
  }

  async findStudentByEmail(email: string) {
    return (
      [...this.students.values()].find(
        (student) => student.email.toLowerCase() === email.toLowerCase() && !student.deletedAt
      ) ?? null
    );
  }

  async createStudent(input: CreateStudentInput) {
    const now = new Date();
    const entity: StudentEntity = {
      id: randomUUID(),
      admissionNumber: input.admissionNumber,
      name: input.name,
      course: input.course,
      year: input.year,
      dateOfBirth: new Date(input.dateOfBirth),
      email: input.email.toLowerCase(),
      mobileNumber: input.mobileNumber,
      gender: input.gender,
      address: input.address,
      photoUrl: input.photoUrl,
      photoPublicId: input.photoPublicId,
      createdAt: now,
      updatedAt: now,
      deletedAt: null
    };

    this.students.set(entity.id, entity);
    return entity;
  }

  async updateStudent(id: string, input: UpdateStudentInput) {
    const student = this.students.get(id);

    if (!student || student.deletedAt) {
      return null;
    }

    const updated: StudentEntity = {
      ...student,
      name: input.name,
      course: input.course,
      year: input.year,
      dateOfBirth: new Date(input.dateOfBirth),
      email: input.email.toLowerCase(),
      mobileNumber: input.mobileNumber,
      gender: input.gender,
      address: input.address,
      photoUrl: input.photoUrl,
      photoPublicId: input.photoPublicId,
      updatedAt: new Date()
    };

    this.students.set(id, updated);
    return updated;
  }

  async softDeleteStudent(id: string) {
    const student = this.students.get(id);

    if (!student || student.deletedAt) {
      return false;
    }

    this.students.set(id, {
      ...student,
      deletedAt: new Date(),
      updatedAt: new Date()
    });

    return true;
  }
}
