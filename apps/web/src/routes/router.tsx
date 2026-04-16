import { Navigate, createBrowserRouter } from 'react-router-dom';

import { AppShell } from '@/components/app-shell';
import { LoginPage } from '@/features/auth/login-page';
import { StudentDetailPage } from '@/features/students/pages/student-detail-page';
import { StudentEditorPage } from '@/features/students/pages/student-editor-page';
import { StudentsPage } from '@/features/students/pages/students-page';

import { RequireAuth } from './require-auth';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />
  },
  {
    path: '/',
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          {
            index: true,
            element: (
              <Navigate
                replace
                to="/students"
              />
            )
          },
          {
            path: 'students',
            element: <StudentsPage />
          },
          {
            path: 'students/new',
            element: <StudentEditorPage />
          },
          {
            path: 'students/:id',
            element: <StudentDetailPage />
          },
          {
            path: 'students/:id/edit',
            element: <StudentEditorPage />
          }
        ]
      }
    ]
  }
]);
