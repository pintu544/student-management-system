import { PrismaClient } from '@prisma/client';
import type { Gender, StudentQuery } from '@pillai/shared';

import type {
  AdminEntity,
  CreateStudentInput,
  StudentDataStore,
  StudentEntity,
  UpdateStudentInput
} from './types';

const toAdminEntity = (admin: {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}): AdminEntity => ({
  ...admin
});

const toStudentEntity = (student: {
  id: string;
  admissionNumber: string;
  name: string;
  course: string;
  year: number;
  dateOfBirth: Date;
  email: string;
  mobileNumber: string;
  gender: string;
  address: string;
  photoUrl: string | null;
  photoPublicId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}): StudentEntity => ({
  ...student,
  gender: student.gender as Gender
});

export class PrismaDataStore implements StudentDataStore {
  constructor(private readonly prisma: PrismaClient) {}

  async findAdminByEmail(email: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { email: email.toLowerCase() }
    });

    return admin ? toAdminEntity(admin) : null;
  }

  async getNextAdmissionSequence(year: number) {
    const counter = await this.prisma.$transaction((transaction) =>
      transaction.admissionCounter.upsert({
        where: { year },
        update: {
          currentValue: {
            increment: 1
          }
        },
        create: {
          year,
          currentValue: 1
        }
      })
    );

    return counter.currentValue;
  }

  async listStudents(query: StudentQuery) {
    const where = {
      deletedAt: null,
      ...(query.search
        ? {
            OR: [
              {
                admissionNumber: {
                  contains: query.search,
                  mode: 'insensitive' as const
                }
              },
              {
                name: {
                  contains: query.search,
                  mode: 'insensitive' as const
                }
              },
              {
                email: {
                  contains: query.search,
                  mode: 'insensitive' as const
                }
              },
              {
                mobileNumber: {
                  contains: query.search,
                  mode: 'insensitive' as const
                }
              }
            ]
          }
        : {}),
      ...(query.course
        ? {
            course: {
              equals: query.course,
              mode: 'insensitive' as const
            }
          }
        : {}),
      ...(query.year ? { year: query.year } : {}),
      ...(query.gender ? { gender: query.gender } : {})
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.student.findMany({
        where,
        orderBy: {
          [query.sortBy]: query.sortOrder
        },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize
      }),
      this.prisma.student.count({ where })
    ]);

    return {
      items: items.map(toStudentEntity),
      total
    };
  }

  async findStudentById(id: string) {
    const student = await this.prisma.student.findFirst({
      where: {
        id,
        deletedAt: null
      }
    });

    return student ? toStudentEntity(student) : null;
  }

  async findStudentByEmail(email: string) {
    const student = await this.prisma.student.findFirst({
      where: {
        email: email.toLowerCase(),
        deletedAt: null
      }
    });

    return student ? toStudentEntity(student) : null;
  }

  async createStudent(input: CreateStudentInput) {
    const student = await this.prisma.student.create({
      data: {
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
        photoPublicId: input.photoPublicId
      }
    });

    return toStudentEntity(student);
  }

  async updateStudent(id: string, input: UpdateStudentInput) {
    const exists = await this.prisma.student.findFirst({
      where: {
        id,
        deletedAt: null
      },
      select: { id: true }
    });

    if (!exists) {
      return null;
    }

    const student = await this.prisma.student.update({
      where: { id },
      data: {
        name: input.name,
        course: input.course,
        year: input.year,
        dateOfBirth: new Date(input.dateOfBirth),
        email: input.email.toLowerCase(),
        mobileNumber: input.mobileNumber,
        gender: input.gender,
        address: input.address,
        photoUrl: input.photoUrl,
        photoPublicId: input.photoPublicId
      }
    });

    return toStudentEntity(student);
  }

  async softDeleteStudent(id: string) {
    const result = await this.prisma.student.updateMany({
      where: {
        id,
        deletedAt: null
      },
      data: {
        deletedAt: new Date()
      }
    });

    return result.count > 0;
  }
}
