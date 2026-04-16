import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { FullPageLoader } from '@/components/full-page-loader';

import { deleteStudent, fetchStudent, studentKeys } from '../api';

export const StudentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const studentQuery = useQuery({
    enabled: Boolean(id),
    queryKey: studentKeys.detail(id ?? ''),
    queryFn: () => fetchStudent(id ?? '')
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStudent,
    onSuccess: async () => {
      toast.success('Student archived');
      await queryClient.invalidateQueries({ queryKey: studentKeys.all });
      navigate('/students');
    }
  });

  if (!id || studentQuery.isLoading) {
    return <FullPageLoader label="Loading student" />;
  }

  const student = studentQuery.data;

  if (!student) {
    return null;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="glass-panel overflow-hidden">
        <div className="h-72 bg-gradient-to-br from-ember-200 via-parchment to-pine-200">
          {student.photoUrl ? (
            <img
              alt={student.name}
              className="h-full w-full object-cover"
              src={student.photoUrl}
            />
          ) : null}
        </div>
        <div className="px-6 py-6 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-ember-700">
            {student.admissionNumber}
          </p>
          <h2 className="mt-3 font-display text-4xl italic text-ink">{student.name}</h2>
          <p className="mt-2 text-sm text-slate-600">
            {student.course} • Year {student.year}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="btn-primary"
              to={`/students/${student.id}/edit`}
            >
              Edit profile
            </Link>
            <button
              className="btn-secondary text-rose-600"
              onClick={() => {
                if (window.confirm(`Delete ${student.name}? This performs a soft delete.`)) {
                  deleteMutation.mutate(student.id);
                }
              }}
              type="button"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </section>

      <section className="glass-panel px-6 py-6 sm:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-pine-700">
          Student details
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {[
            ['Email', student.email],
            ['Mobile', student.mobileNumber],
            ['Gender', student.gender],
            ['Date of birth', student.dateOfBirth],
            ['Created', new Date(student.createdAt).toLocaleString()],
            ['Updated', new Date(student.updatedAt).toLocaleString()]
          ].map(([label, value]) => (
            <div
              className="rounded-3xl border border-white/70 bg-white/70 p-5"
              key={label}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                {label}
              </p>
              <p className="mt-3 text-base font-medium text-ink">{value}</p>
            </div>
          ))}

          <div className="rounded-3xl border border-white/70 bg-white/70 p-5 sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
              Address
            </p>
            <p className="mt-3 text-base text-ink">{student.address}</p>
          </div>
        </div>
      </section>
    </div>
  );
};
