import { describe, expect, it } from 'vitest';

import { studentPayloadSchema, studentQuerySchema } from './index';

describe('studentPayloadSchema', () => {
  it('accepts a valid payload', () => {
    const result = studentPayloadSchema.safeParse({
      name: 'Aanya Pillai',
      course: 'Computer Science',
      year: 2,
      dateOfBirth: '2004-10-10',
      email: 'aanya@example.com',
      mobileNumber: '+919999999999',
      gender: 'female',
      address: 'Navi Mumbai, Maharashtra'
    });

    expect(result.success).toBe(true);
  });

  it('rejects an invalid academic year', () => {
    const result = studentPayloadSchema.safeParse({
      name: 'Aanya Pillai',
      course: 'Computer Science',
      year: 9,
      dateOfBirth: '2004-10-10',
      email: 'aanya@example.com',
      mobileNumber: '+919999999999',
      gender: 'female',
      address: 'Navi Mumbai, Maharashtra'
    });

    expect(result.success).toBe(false);
  });
});

describe('studentQuerySchema', () => {
  it('applies defaults for list queries', () => {
    const parsed = studentQuerySchema.parse({});

    expect(parsed).toMatchObject({
      page: 1,
      pageSize: 10,
      search: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
  });
});
