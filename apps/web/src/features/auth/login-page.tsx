import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { loginPayloadSchema, type LoginPayload } from '@pillai/shared';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { ApiClientError } from '@/api/client';
import { authQueryKey, useAuthSession } from './use-auth-session';
import { login } from './api';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useAuthSession();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors }
  } = useForm<LoginPayload>({
    resolver: zodResolver(loginPayloadSchema),
    defaultValues: {
      email: 'admin@pillaiuniversity.test',
      password: 'ChangeMe123!'
    }
  });

  useEffect(() => {
    if (user) {
      navigate('/students', { replace: true });
    }
  }, [navigate, user]);

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: async (sessionUser) => {
      queryClient.setQueryData(authQueryKey, sessionUser);
      toast.success('Welcome back');
      const target = (location.state as { from?: string } | undefined)?.from ?? '/students';
      navigate(target, { replace: true });
    },
    onError: (error) => {
      if (error instanceof ApiClientError && error.code === 'INVALID_CREDENTIALS') {
        setError('password', {
          message: 'Invalid email or password'
        });
        toast.error('Invalid email or password');
        return;
      }

      toast.error('Login failed');
    }
  });

  if (isLoading || user) {
    return null;
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-6xl gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-panel relative overflow-hidden px-8 py-10 sm:px-10 sm:py-12">
          <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-br from-ember-200/80 via-transparent to-pine-200/70" />
          <div className="relative">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-ember-700">
              Production Admin Suite
            </p>
            <h1 className="mt-4 max-w-xl font-display text-5xl italic text-ink sm:text-6xl">
              Student operations without spreadsheet drift.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Secure access, searchable student records, image-backed profiles, and a deployment
              shape that is ready for Vercel and Railway.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {[
                ['Admission IDs', 'Atomic yearly numbering with unique admission records.'],
                ['Cloud Photos', 'Managed uploads for profile images and replacements.'],
                ['Audit-friendly', 'Soft deletes keep historical records recoverable.']
              ].map(([title, body]) => (
                <div
                  className="rounded-3xl border border-white/70 bg-white/70 p-5 shadow-sm"
                  key={title}
                >
                  <h2 className="text-sm font-semibold text-ink">{title}</h2>
                  <p className="mt-2 text-sm text-slate-600">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="glass-panel px-8 py-10 sm:px-10 sm:py-12">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-pine-700">
            Staff Sign In
          </p>
          <h2 className="mt-3 font-display text-4xl italic text-ink">Access the dashboard</h2>
          <p className="mt-3 text-sm text-slate-600">
            Use the seeded admin credentials or replace them with your own environment values.
          </p>

          <form
            className="mt-8 space-y-5"
            onSubmit={handleSubmit((values) => loginMutation.mutate(values))}
          >
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
              <div className="field-shell">
                <input
                  className="field-input"
                  placeholder="admin@pillaiuniversity.test"
                  {...register('email')}
                />
              </div>
              {errors.email ? (
                <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p>
              ) : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
              <div className="field-shell">
                <input
                  className="field-input"
                  placeholder="Enter your password"
                  type="password"
                  {...register('password')}
                />
              </div>
              {errors.password ? (
                <p className="mt-2 text-sm text-rose-600">{errors.password.message}</p>
              ) : null}
            </label>

            <button
              className="btn-primary w-full"
              disabled={loginMutation.isPending}
              type="submit"
            >
              {loginMutation.isPending ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
