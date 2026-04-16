import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDeferredValue, useEffect, useState, startTransition } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ApiClientError } from '@/api/client';
import { FullPageLoader } from '@/components/full-page-loader';

import {
  deleteStudent,
  fetchStudents,
  parseStudentQuery,
  studentKeys,
  toStudentSearchParams
} from '../api';
import { StudentsTable } from '../components/students-table';

export const StudentsPage = () => {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = parseStudentQuery(searchParams);
  const listQueryKey = studentKeys.list(query);
  const [searchInput, setSearchInput] = useState(query.search);
  const deferredSearch = useDeferredValue(searchInput);

  useEffect(() => {
    setSearchInput(query.search);
  }, [query.search]);

  useEffect(() => {
    if (deferredSearch === query.search) {
      return;
    }

    startTransition(() => {
      setSearchParams(
        toStudentSearchParams({
          ...query,
          page: 1,
          search: deferredSearch
        })
      );
    });
  }, [deferredSearch, query, setSearchParams]);

  const studentsQuery = useQuery({
    queryKey: listQueryKey,
    queryFn: () => fetchStudents(query),
    placeholderData: keepPreviousData
  });

  const updateQuery = (next: Partial<typeof query>) => {
    setSearchParams(
      toStudentSearchParams({
        ...query,
        ...next
      })
    );
  };

  const deleteMutation = useMutation({
    mutationFn: deleteStudent,
    onMutate: async (studentId) => {
      await queryClient.cancelQueries({ queryKey: listQueryKey });
      const previous = queryClient.getQueryData(listQueryKey);

      queryClient.setQueryData(listQueryKey, (current) => {
        if (!current || typeof current !== 'object') {
          return current;
        }

        const typedCurrent = current as Awaited<ReturnType<typeof fetchStudents>>;

        return {
          ...typedCurrent,
          items: typedCurrent.items.filter((student) => student.id !== studentId),
          total: Math.max(0, typedCurrent.total - 1)
        };
      });

      return { previous };
    },
    onError: (error, _studentId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(listQueryKey, context.previous);
      }

      const message =
        error instanceof ApiClientError ? error.message : 'Unable to delete the student';
      toast.error(message);
    },
    onSuccess: async () => {
      toast.success('Student archived');
      await queryClient.invalidateQueries({ queryKey: studentKeys.all });
    }
  });

  if (studentsQuery.isLoading) {
    return <FullPageLoader label="Loading students" />;
  }

  const result = studentsQuery.data;

  if (!result) {
    return null;
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel px-6 py-6 sm:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-ember-700">
              Student Directory
            </p>
            <h2 className="mt-2 font-display text-4xl italic text-ink">Search and manage</h2>
            <p className="mt-3 max-w-2xl text-sm text-slate-600">
              Filter by course, year, and gender. Search by admission number, name, email, or
              mobile number.
            </p>
          </div>
          <Link
            className="btn-primary"
            to="/students/new"
          >
            New student
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <label className="block xl:col-span-2">
            <span className="mb-2 block text-sm font-medium text-slate-700">Search</span>
            <div className="field-shell">
              <input
                className="field-input"
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search name, email, mobile, admission no"
                value={searchInput}
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Course</span>
            <div className="field-shell">
              <input
                className="field-input"
                onChange={(event) =>
                  updateQuery({ course: event.target.value || undefined, page: 1 })
                }
                placeholder="Computer Science"
                value={query.course ?? ''}
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Year</span>
            <div className="field-shell">
              <select
                className="field-input"
                onChange={(event) =>
                  updateQuery({
                    page: 1,
                    year: event.target.value ? Number(event.target.value) : undefined
                  })
                }
                value={query.year ?? ''}
              >
                <option value="">All years</option>
                {Array.from({ length: 8 }, (_value, index) => index + 1).map((year) => (
                  <option
                    key={year}
                    value={year}
                  >
                    Year {year}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Gender</span>
            <div className="field-shell">
              <select
                className="field-input"
                onChange={(event) =>
                  updateQuery({
                    gender:
                      event.target.value === ''
                        ? undefined
                        : (event.target.value as 'male' | 'female' | 'other'),
                    page: 1
                  })
                }
                value={query.gender ?? ''}
              >
                <option value="">All genders</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </label>
        </div>
      </section>

      <StudentsTable
        deletingId={deleteMutation.variables}
        onDelete={(student) => {
          if (window.confirm(`Delete ${student.name}? This performs a soft delete.`)) {
            deleteMutation.mutate(student.id);
          }
        }}
        onPageChange={(page) => updateQuery({ page })}
        onSort={(field) =>
          updateQuery({
            page: 1,
            sortBy: field,
            sortOrder:
              query.sortBy === field ? (query.sortOrder === 'asc' ? 'desc' : 'asc') : 'asc'
          })
        }
        page={query.page}
        pageSize={query.pageSize}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        students={result.items}
        total={result.total}
      />
    </div>
  );
};
