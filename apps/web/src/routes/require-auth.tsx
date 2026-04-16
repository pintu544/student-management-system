import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { FullPageLoader } from '@/components/full-page-loader';
import { useAuthSession } from '@/features/auth/use-auth-session';

export const RequireAuth = () => {
  const location = useLocation();
  const { data: user, isLoading } = useAuthSession();

  if (isLoading) {
    return <FullPageLoader label="Checking access" />;
  }

  if (!user) {
    return (
      <Navigate
        replace
        state={{ from: `${location.pathname}${location.search}` }}
        to="/login"
      />
    );
  }

  return <Outlet />;
};
