import { Buffer } from 'node:buffer';

import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from './app';
import { createTestEnv } from './config/env';
import { hashPassword } from './lib/password';
import { InMemoryPhotoStorage } from './services/photo-storage';
import { MemoryDataStore } from './store/memory-data-store';

const loginAndGetCsrf = async (app: ReturnType<typeof createApp>) => {
  const agent = request.agent(app);

  const csrfResponse = await agent.get('/auth/csrf-token').expect(200);

  await agent
    .post('/auth/login')
    .set('x-csrf-token', csrfResponse.body.csrfToken)
    .send({
      email: 'admin@pillaiuniversity.test',
      password: 'ChangeMe123!'
    })
    .expect(200);

  const freshCsrf = await agent.get('/auth/csrf-token').expect(200);

  return {
    agent,
    csrfToken: freshCsrf.body.csrfToken as string
  };
};

describe('student management api', async () => {
  const passwordHash = await hashPassword('ChangeMe123!');

  it('logs in and returns the current admin', async () => {
    const store = new MemoryDataStore({
      admins: [{ email: 'admin@pillaiuniversity.test', passwordHash }]
    });
    const app = createApp({
      env: createTestEnv(),
      store,
      photoStorage: new InMemoryPhotoStorage()
    });
    const agent = request.agent(app);
    const csrfResponse = await agent.get('/auth/csrf-token').expect(200);

    const loginResponse = await agent
      .post('/auth/login')
      .set('x-csrf-token', csrfResponse.body.csrfToken)
      .send({
        email: 'admin@pillaiuniversity.test',
        password: 'ChangeMe123!'
      })
      .expect(200);

    expect(loginResponse.body.user.email).toBe('admin@pillaiuniversity.test');

    const meResponse = await agent.get('/auth/me').expect(200);

    expect(meResponse.body.user.email).toBe('admin@pillaiuniversity.test');
  });

  it('creates a student and rejects duplicate emails', async () => {
    const store = new MemoryDataStore({
      admins: [{ email: 'admin@pillaiuniversity.test', passwordHash }]
    });
    const app = createApp({
      env: createTestEnv(),
      store,
      photoStorage: new InMemoryPhotoStorage()
    });
    const { agent, csrfToken } = await loginAndGetCsrf(app);

    const payload = {
      name: 'Anika Rao',
      course: 'Computer Engineering',
      year: '3',
      dateOfBirth: '2003-03-20',
      email: 'anika@example.com',
      mobileNumber: '+919999999999',
      gender: 'female',
      address: 'Panvel, Maharashtra'
    };

    const createResponse = await agent
      .post('/students')
      .set('x-csrf-token', csrfToken)
      .field(payload)
      .expect(201);

    expect(createResponse.body.student.admissionNumber).toMatch(/^PU\d{4}-0001$/);

    await agent
      .post('/students')
      .set('x-csrf-token', csrfToken)
      .field(payload)
      .expect(409);
  });

  it('updates a student, replaces the photo, and removes the previous asset', async () => {
    const photoStorage = new InMemoryPhotoStorage();
    const store = new MemoryDataStore({
      admins: [{ email: 'admin@pillaiuniversity.test', passwordHash }]
    });
    const app = createApp({
      env: createTestEnv(),
      store,
      photoStorage
    });
    const { agent, csrfToken } = await loginAndGetCsrf(app);

    const createResponse = await agent
      .post('/students')
      .set('x-csrf-token', csrfToken)
      .field({
        name: 'Rahul Nair',
        course: 'Information Technology',
        year: '2',
        dateOfBirth: '2004-04-15',
        email: 'rahul@example.com',
        mobileNumber: '+918888888888',
        gender: 'male',
        address: 'Chembur, Mumbai'
      })
      .attach('photo', Buffer.from('first-photo'), {
        filename: 'first.png',
        contentType: 'image/png'
      })
      .expect(201);

    const studentId = createResponse.body.student.id as string;

    const updateResponse = await agent
      .put(`/students/${studentId}`)
      .set('x-csrf-token', csrfToken)
      .field({
        name: 'Rahul Nair',
        course: 'Information Technology',
        year: '2',
        dateOfBirth: '2004-04-15',
        email: 'rahul.updated@example.com',
        mobileNumber: '+918888888888',
        gender: 'male',
        address: 'Chembur, Mumbai'
      })
      .attach('photo', Buffer.from('second-photo'), {
        filename: 'second.webp',
        contentType: 'image/webp'
      })
      .expect(200);

    expect(updateResponse.body.student.email).toBe('rahul.updated@example.com');
    expect([...photoStorage.destroyed]).toContain('student-1');
  });

  it('supports search, filters, sorting, and pagination', async () => {
    const store = new MemoryDataStore({
      admins: [{ email: 'admin@pillaiuniversity.test', passwordHash }]
    });
    const app = createApp({
      env: createTestEnv(),
      store,
      photoStorage: new InMemoryPhotoStorage()
    });
    const { agent, csrfToken } = await loginAndGetCsrf(app);

    await agent
      .post('/students')
      .set('x-csrf-token', csrfToken)
      .field({
        name: 'Aarav Mehta',
        course: 'Computer Science',
        year: '1',
        dateOfBirth: '2005-01-01',
        email: 'aarav@example.com',
        mobileNumber: '+911111111111',
        gender: 'male',
        address: 'Belapur, Navi Mumbai'
      })
      .expect(201);

    await agent
      .post('/students')
      .set('x-csrf-token', csrfToken)
      .field({
        name: 'Bhavna Shah',
        course: 'Electronics',
        year: '4',
        dateOfBirth: '2002-06-11',
        email: 'bhavna@example.com',
        mobileNumber: '+922222222222',
        gender: 'female',
        address: 'Vashi, Navi Mumbai'
      })
      .expect(201);

    const listResponse = await agent
      .get('/students')
      .query({
        search: 'bhavna',
        course: 'Electronics',
        sortBy: 'name',
        sortOrder: 'asc',
        page: 1,
        pageSize: 1
      })
      .expect(200);

    expect(listResponse.body.total).toBe(1);
    expect(listResponse.body.items[0].name).toBe('Bhavna Shah');
  });

  it('soft deletes a student and hides it from subsequent reads', async () => {
    const store = new MemoryDataStore({
      admins: [{ email: 'admin@pillaiuniversity.test', passwordHash }]
    });
    const app = createApp({
      env: createTestEnv(),
      store,
      photoStorage: new InMemoryPhotoStorage()
    });
    const { agent, csrfToken } = await loginAndGetCsrf(app);

    const createResponse = await agent
      .post('/students')
      .set('x-csrf-token', csrfToken)
      .field({
        name: 'Diya Kapoor',
        course: 'Civil Engineering',
        year: '2',
        dateOfBirth: '2004-12-12',
        email: 'diya@example.com',
        mobileNumber: '+933333333333',
        gender: 'female',
        address: 'Kharghar, Navi Mumbai'
      })
      .expect(201);

    await agent
      .delete(`/students/${createResponse.body.student.id}`)
      .set('x-csrf-token', csrfToken)
      .expect(204);

    await agent.get(`/students/${createResponse.body.student.id}`).expect(404);
    const listResponse = await agent.get('/students').expect(200);

    expect(listResponse.body.total).toBe(0);
  });
});
