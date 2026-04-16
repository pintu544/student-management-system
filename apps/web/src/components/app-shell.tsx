import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { logout } from '@/features/auth/api';
import { authQueryKey, useAuthSession } from '@/features/auth/use-auth-session';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-full px-4 py-2 text-sm font-medium transition',
    isActive ? 'bg-ink text-white' : 'text-slate-600 hover:bg-white/70 hover:text-ink'
  ].join(' ');

export const AppShell = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: user } = useAuthSession();

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      queryClient.setQueryData(authQueryKey, null);
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Signed out');
      navigate('/login', {
        replace: true,
        state: {
          from: location.pathname
        }
      });
    }
  });

  return (
    <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-2rem)] max-w-7xl flex-col gap-6">
        <header className="glass-panel overflow-hidden">
          <div className="flex flex-col gap-6 px-6 py-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.35em] text-ember-700">
                Pillai University
              </p>
              <h1 className="mt-2 font-display text-4xl italic text-ink sm:text-5xl">
                Admissions Control Room
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
                Review, onboard, and maintain student records from a single operational dashboard.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm text-slate-600">
                Signed in as <span className="font-semibold text-ink">{user?.email}</span>
              </div>
              <Link
                className="btn-primary"
                to="/students/new"
              >
                Add Student
              </Link>
              <button
                className="btn-secondary"
                onClick={() => logoutMutation.mutate()}
                type="button"
              >
                {logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-white/60 bg-white/40 px-6 py-4 lg:px-8">
            <NavLink
              className={navLinkClass}
              to="/students"
            >
              Students
            </NavLink>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
