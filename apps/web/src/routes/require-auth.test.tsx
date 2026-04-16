import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';

import { RequireAuth } from './require-auth';

vi.mock('@/features/auth/use-auth-session', () => ({
  useAuthSession: vi.fn()
}));

import { useAuthSession } from '@/features/auth/use-auth-session';

const mockedUseAuthSession = vi.mocked(useAuthSession);

describe('RequireAuth', () => {
  it('redirects unauthenticated users to login', () => {
    mockedUseAuthSession.mockReturnValue({
      data: null,
      isLoading: false
    } as ReturnType<typeof useAuthSession>);

    render(
      <MemoryRouter initialEntries={['/students']}>
        <Routes>
          <Route
            element={<RequireAuth />}
            path="/"
          >
            <Route
              element={<div>Students</div>}
              path="students"
            />
          </Route>
          <Route
            element={<div>Login</div>}
            path="/login"
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login')).toBeInTheDocument();
  });
});
