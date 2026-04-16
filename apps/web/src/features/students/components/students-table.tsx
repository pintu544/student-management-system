import type { StudentRecord, StudentSortField } from '@pillai/shared';
import { Link } from 'react-router-dom';

type StudentsTableProps = {
  deletingId?: string;
  page: number;
  pageSize: number;
  sortBy: StudentSortField;
  sortOrder: 'asc' | 'desc';
  students: StudentRecord[];
  total: number;
  onDelete: (student: StudentRecord) => void;
  onPageChange: (page: number) => void;
  onSort: (field: StudentSortField) => void;
};

const SortButton = ({
  active,
  children,
  direction,
  onClick
}: {
  active: boolean;
  children: string;
  direction: 'asc' | 'desc';
  onClick: () => void;
}) => (
  <button
    className={`inline-flex items-center gap-2 text-left text-xs font-semibold uppercase tracking-[0.25em] ${
      active ? 'text-ink' : 'text-slate-500'
    }`}
    onClick={onClick}
    type="button"
  >
    {children}
    <span>{active ? (direction === 'asc' ? '↑' : '↓') : '↕'}</span>
  </button>
);

export const StudentsTable = ({
  deletingId,
  page,
  pageSize,
  sortBy,
  sortOrder,
  students,
  total,
  onDelete,
  onPageChange,
  onSort
}: StudentsTableProps) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="glass-panel overflow-hidden">
      <div className="hidden lg:block">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-white/70">
            <tr>
              <th className="px-6 py-4 text-left">
                <SortButton
                  active={sortBy === 'admissionNumber'}
                  direction={sortOrder}
                  onClick={() => onSort('admissionNumber')}
                >
                  Admission No
                </SortButton>
              </th>
              <th className="px-6 py-4 text-left">
                <SortButton
                  active={sortBy === 'name'}
                  direction={sortOrder}
                  onClick={() => onSort('name')}
                >
                  Student
                </SortButton>
              </th>
              <th className="px-6 py-4 text-left">
                <SortButton
                  active={sortBy === 'course'}
                  direction={sortOrder}
                  onClick={() => onSort('course')}
                >
                  Course
                </SortButton>
              </th>
              <th className="px-6 py-4 text-left">
                <SortButton
                  active={sortBy === 'year'}
                  direction={sortOrder}
                  onClick={() => onSort('year')}
                >
                  Year
                </SortButton>
              </th>
              <th className="px-6 py-4 text-left">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                  Contact
                </span>
              </th>
              <th className="px-6 py-4 text-right">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                  Actions
                </span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 bg-white/40">
            {students.map((student) => (
              <tr
                className="hover:bg-white/60"
                key={student.id}
              >
                <td className="px-6 py-5">
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.25em] text-ember-700">
                    {student.admissionNumber}
                  </p>
                </td>
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 overflow-hidden rounded-2xl bg-gradient-to-br from-ember-200 to-pine-200">
                      {student.photoUrl ? (
                        <img
                          alt={student.name}
                          className="h-full w-full object-cover"
                          src={student.photoUrl}
                        />
                      ) : null}
                    </div>
                    <div>
                      <p className="font-semibold text-ink">{student.name}</p>
                      <p className="text-sm text-slate-500">{student.gender}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <p className="font-medium text-slate-700">{student.course}</p>
                </td>
                <td className="px-6 py-5">
                  <p className="text-slate-700">Year {student.year}</p>
                </td>
                <td className="px-6 py-5 text-sm text-slate-600">
                  <p>{student.email}</p>
                  <p>{student.mobileNumber}</p>
                </td>
                <td className="px-6 py-5">
                  <div className="flex justify-end gap-2">
                    <Link
                      className="btn-secondary px-4 py-2"
                      to={`/students/${student.id}`}
                    >
                      View
                    </Link>
                    <Link
                      className="btn-secondary px-4 py-2"
                      to={`/students/${student.id}/edit`}
                    >
                      Edit
                    </Link>
                    <button
                      className="btn-secondary px-4 py-2 text-rose-600"
                      onClick={() => onDelete(student)}
                      type="button"
                    >
                      {deletingId === student.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-4 p-4 lg:hidden">
        {students.map((student) => (
          <article
            className="rounded-3xl border border-white/70 bg-white/80 p-4 shadow-sm"
            key={student.id}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-ember-700">
                  {student.admissionNumber}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-ink">{student.name}</h3>
                <p className="text-sm text-slate-500">
                  {student.course} • Year {student.year}
                </p>
              </div>
              <div className="h-14 w-14 overflow-hidden rounded-2xl bg-gradient-to-br from-ember-200 to-pine-200">
                {student.photoUrl ? (
                  <img
                    alt={student.name}
                    className="h-full w-full object-cover"
                    src={student.photoUrl}
                  />
                ) : null}
              </div>
            </div>

            <div className="mt-4 text-sm text-slate-600">
              <p>{student.email}</p>
              <p>{student.mobileNumber}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                className="btn-secondary px-4 py-2"
                to={`/students/${student.id}`}
              >
                View
              </Link>
              <Link
                className="btn-secondary px-4 py-2"
                to={`/students/${student.id}/edit`}
              >
                Edit
              </Link>
              <button
                className="btn-secondary px-4 py-2 text-rose-600"
                onClick={() => onDelete(student)}
                type="button"
              >
                {deletingId === student.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="flex flex-col gap-4 border-t border-slate-200 bg-white/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-slate-500">
          Showing <span className="font-semibold text-ink">{students.length}</span> of{' '}
          <span className="font-semibold text-ink">{total}</span> students
        </p>

        <div className="flex items-center gap-2">
          <button
            className="btn-secondary px-4 py-2"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            type="button"
          >
            Previous
          </button>
          <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700">
            Page {page} / {totalPages}
          </span>
          <button
            className="btn-secondary px-4 py-2"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            type="button"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
};
