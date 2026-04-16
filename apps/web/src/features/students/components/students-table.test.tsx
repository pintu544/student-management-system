import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';

import { StudentsTable } from './students-table';

const student = {
  id: '8b2d2ec6-35c9-4df8-a851-8c46e989ee8a',
  admissionNumber: 'PU2026-0001',
  name: 'Rahul Nair',
  course: 'Information Technology',
  year: 2,
  dateOfBirth: '2004-04-15',
  email: 'rahul@example.com',
  mobileNumber: '+918888888888',
  gender: 'male' as const,
  address: 'Chembur, Mumbai',
  photoUrl: null,
  createdAt: '2026-04-16T10:00:00.000Z',
  updatedAt: '2026-04-16T10:00:00.000Z'
};

describe('StudentsTable', () => {
  it('handles sort and delete actions', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    const onDelete = vi.fn();

    render(
      <MemoryRouter>
        <StudentsTable
          onDelete={onDelete}
          onPageChange={vi.fn()}
          onSort={onSort}
          page={1}
          pageSize={10}
          sortBy="createdAt"
          sortOrder="desc"
          students={[student]}
          total={1}
        />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /student/i }));
    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0]);

    expect(onSort).toHaveBeenCalledWith('name');
    expect(onDelete).toHaveBeenCalledWith(student);
  });
});
