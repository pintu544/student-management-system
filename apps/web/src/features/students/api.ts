import {
  paginatedStudentsSchema,
  studentPayloadSchema,
  studentQuerySchema,
  studentRecordSchema,
  type PaginatedStudents,
  type StudentPayload,
  type StudentQuery,
  type StudentRecord
} from '@pillai/shared';

import { apiFetch } from '@/api/client';

type StudentResponse = {
  student: StudentRecord;
};

export const studentKeys = {
  all: ['students'] as const,
  list: (query: StudentQuery) => ['students', 'list', query] as const,
  detail: (id: string) => ['students', 'detail', id] as const
};

export const parseStudentQuery = (searchParams: URLSearchParams): StudentQuery =>
  studentQuerySchema.parse(Object.fromEntries(searchParams.entries()));

export const toStudentSearchParams = (query: StudentQuery) => {
  const params = new URLSearchParams();

  if (query.search) {
    params.set('search', query.search);
  }

  if (query.course) {
    params.set('course', query.course);
  }

  if (query.year) {
    params.set('year', String(query.year));
  }

  if (query.gender) {
    params.set('gender', query.gender);
  }

  if (query.sortBy !== 'createdAt') {
    params.set('sortBy', query.sortBy);
  }

  if (query.sortOrder !== 'desc') {
    params.set('sortOrder', query.sortOrder);
  }

  if (query.page !== 1) {
    params.set('page', String(query.page));
  }

  if (query.pageSize !== 10) {
    params.set('pageSize', String(query.pageSize));
  }

  return params;
};

const buildStudentFormData = (payload: StudentPayload, photo?: File) => {
  const formData = new FormData();

  Object.entries(studentPayloadSchema.parse(payload)).forEach(([key, value]) => {
    formData.append(key, String(value));
  });

  if (photo) {
    formData.append('photo', photo);
  }

  return formData;
};

export const fetchStudents = async (query: StudentQuery): Promise<PaginatedStudents> => {
  const params = toStudentSearchParams(query);
  const response = await apiFetch<PaginatedStudents>(
    `/students${params.toString() ? `?${params.toString()}` : ''}`
  );

  return paginatedStudentsSchema.parse(response);
};

export const fetchStudent = async (id: string): Promise<StudentRecord> => {
  const response = await apiFetch<StudentResponse>(`/students/${id}`);
  return studentRecordSchema.parse(response.student);
};

export const createStudent = async (payload: StudentPayload, photo?: File) => {
  const response = await apiFetch<StudentResponse>('/students', {
    method: 'POST',
    body: buildStudentFormData(payload, photo)
  });

  return studentRecordSchema.parse(response.student);
};

export const updateStudent = async (id: string, payload: StudentPayload, photo?: File) => {
  const response = await apiFetch<StudentResponse>(`/students/${id}`, {
    method: 'PUT',
    body: buildStudentFormData(payload, photo)
  });

  return studentRecordSchema.parse(response.student);
};

export const deleteStudent = async (id: string) => {
  await apiFetch<void>(`/students/${id}`, {
    method: 'DELETE'
  });
};
