import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { StudentForm } from './student-form';

describe('StudentForm', () => {
  it('shows validation errors for an empty form', async () => {
    const user = userEvent.setup();

    render(
      <StudentForm
        description="Test form"
        onSubmit={vi.fn()}
        submitLabel="Save"
        title="Create student"
      />
    );

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Course is required')).toBeInTheDocument();
  });

  it('submits valid values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <StudentForm
        description="Test form"
        onSubmit={onSubmit}
        submitLabel="Save"
        title="Create student"
      />
    );

    await user.type(screen.getByLabelText('Full name'), 'Aanya Pillai');
    await user.type(screen.getByLabelText('Course'), 'Computer Science');
    await user.selectOptions(screen.getByLabelText('Academic year'), '2');
    await user.type(screen.getByLabelText('Date of birth'), '2004-10-10');
    await user.type(screen.getByLabelText('Email'), 'aanya@example.com');
    await user.type(screen.getByLabelText('Mobile number'), '+919999999999');
    await user.selectOptions(screen.getByLabelText('Gender'), 'female');
    await user.type(screen.getByLabelText('Address'), 'Navi Mumbai, Maharashtra');

    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Aanya Pillai',
          course: 'Computer Science',
          year: 2,
          gender: 'female'
        }),
        undefined
      );
    });
  });
});
