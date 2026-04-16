import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { StudentPayload } from '@pillai/shared';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';

import { ApiClientError } from '@/api/client';
import { FullPageLoader } from '@/components/full-page-loader';

import { createStudent, fetchStudent, studentKeys, updateStudent } from '../api';
import { StudentForm } from '../components/student-form';

const toPayload = (student: Awaited<ReturnType<typeof fetchStudent>>): StudentPayload => ({
  name: student.name,
  course: student.course,
  year: student.year,
  dateOfBirth: student.dateOfBirth,
  email: student.email,
  mobileNumber: student.mobileNumber,
  gender: student.gender,
  address: student.address
});

export const StudentEditorPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const studentQuery = useQuery({
    enabled: isEditing,
    queryKey: studentKeys.detail(id ?? ''),
    queryFn: () => fetchStudent(id ?? '')
  });

  const createMutation = useMutation({
    mutationFn: ({ payload, photo }: { payload: StudentPayload; photo?: File }) =>
      createStudent(payload, photo),
    onSuccess: async (student) => {
      queryClient.setQueryData(studentKeys.detail(student.id), student);
      await queryClient.invalidateQueries({ queryKey: studentKeys.all });
      toast.success('Student created');
      navigate(`/students/${student.id}`);
    },
    onError: (error) => {
      const message =
        error instanceof ApiClientError ? error.message : 'Unable to create the student';
      toast.error(message);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ payload, photo }: { payload: StudentPayload; photo?: File }) =>
      updateStudent(id ?? '', payload, photo),
    onSuccess: async (student) => {
      queryClient.setQueryData(studentKeys.detail(student.id), student);
      await queryClient.invalidateQueries({ queryKey: studentKeys.all });
      toast.success('Student updated');
      navigate(`/students/${student.id}`);
    },
    onError: (error) => {
      const message =
        error instanceof ApiClientError ? error.message : 'Unable to update the student';
      toast.error(message);
    }
  });

  if (isEditing && studentQuery.isLoading) {
    return <FullPageLoader label="Loading editor" />;
  }

  const student = studentQuery.data;

  return (
    <StudentForm
      description={
        isEditing
          ? 'Update contact details, course information, or replace the profile photo.'
          : 'Create a production-ready student profile with validated metadata and optional photo upload.'
      }
      initialPhotoUrl={student?.photoUrl}
      initialValues={student ? toPayload(student) : undefined}
      isSubmitting={createMutation.isPending || updateMutation.isPending}
      onSubmit={async (payload, photo) => {
        if (isEditing) {
          updateMutation.mutate({ payload, photo });
          return;
        }

        createMutation.mutate({ payload, photo });
      }}
      submitLabel={isEditing ? 'Save changes' : 'Create student'}
      title={isEditing ? 'Edit student record' : 'New student admission'}
    />
  );
};
