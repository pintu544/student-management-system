import { zodResolver } from '@hookform/resolvers/zod';
import { studentPayloadSchema, type StudentPayload } from '@pillai/shared';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';

const defaultValues: StudentPayload = {
  name: '',
  course: '',
  year: 1,
  dateOfBirth: '',
  email: '',
  mobileNumber: '',
  gender: 'male',
  address: ''
};

type StudentFormProps = {
  description: string;
  initialPhotoUrl?: string | null;
  initialValues?: StudentPayload;
  isSubmitting?: boolean;
  submitLabel: string;
  title: string;
  onSubmit: (values: StudentPayload, photo?: File) => Promise<void> | void;
};

export const StudentForm = ({
  description,
  initialPhotoUrl = null,
  initialValues = defaultValues,
  isSubmitting,
  submitLabel,
  title,
  onSubmit
}: StudentFormProps) => {
  const [photoFile, setPhotoFile] = useState<File | undefined>();
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPhotoUrl);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<StudentPayload>({
    resolver: zodResolver(studentPayloadSchema),
    defaultValues: initialValues
  });

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  useEffect(() => {
    if (!photoFile) {
      setPreviewUrl(initialPhotoUrl);
      return;
    }

    const objectUrl = URL.createObjectURL(photoFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [initialPhotoUrl, photoFile]);

  return (
    <section className="glass-panel px-6 py-6 sm:px-8 sm:py-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-pine-700">
            Student Profile
          </p>
          <h2 className="mt-2 font-display text-4xl italic text-ink">{title}</h2>
          <p className="mt-3 max-w-2xl text-sm text-slate-600">{description}</p>
        </div>

        <div className="flex items-center gap-4 rounded-3xl border border-white/70 bg-white/70 px-4 py-4">
          <div className="h-20 w-20 overflow-hidden rounded-3xl bg-gradient-to-br from-ember-200 to-pine-200">
            {previewUrl ? (
              <img
                alt="Student preview"
                className="h-full w-full object-cover"
                src={previewUrl}
              />
            ) : null}
          </div>
          <label className="btn-secondary cursor-pointer">
            Upload Photo
            <input
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => setPhotoFile(event.target.files?.[0])}
              type="file"
            />
          </label>
        </div>
      </div>

      <form
        className="grid gap-5 lg:grid-cols-2"
        onSubmit={handleSubmit(async (values) => onSubmit(values, photoFile))}
      >
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Full name</span>
          <div className="field-shell">
            <input
              className="field-input"
              placeholder="Aanya Pillai"
              {...register('name')}
            />
          </div>
          {errors.name ? <p className="mt-2 text-sm text-rose-600">{errors.name.message}</p> : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Course</span>
          <div className="field-shell">
            <input
              className="field-input"
              placeholder="Computer Science"
              {...register('course')}
            />
          </div>
          {errors.course ? (
            <p className="mt-2 text-sm text-rose-600">{errors.course.message}</p>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Academic year</span>
          <div className="field-shell">
            <select
              className="field-input"
              {...register('year', { valueAsNumber: true })}
            >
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
          {errors.year ? <p className="mt-2 text-sm text-rose-600">{errors.year.message}</p> : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Date of birth</span>
          <div className="field-shell">
            <input
              className="field-input"
              type="date"
              {...register('dateOfBirth')}
            />
          </div>
          {errors.dateOfBirth ? (
            <p className="mt-2 text-sm text-rose-600">{errors.dateOfBirth.message}</p>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
          <div className="field-shell">
            <input
              className="field-input"
              placeholder="student@example.com"
              type="email"
              {...register('email')}
            />
          </div>
          {errors.email ? (
            <p className="mt-2 text-sm text-rose-600">{errors.email.message}</p>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Mobile number</span>
          <div className="field-shell">
            <input
              className="field-input"
              placeholder="+919999999999"
              {...register('mobileNumber')}
            />
          </div>
          {errors.mobileNumber ? (
            <p className="mt-2 text-sm text-rose-600">{errors.mobileNumber.message}</p>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Gender</span>
          <div className="field-shell">
            <select
              className="field-input"
              {...register('gender')}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          {errors.gender ? (
            <p className="mt-2 text-sm text-rose-600">{errors.gender.message}</p>
          ) : null}
        </label>

        <label className="block lg:col-span-2">
          <span className="mb-2 block text-sm font-medium text-slate-700">Address</span>
          <div className="field-shell min-h-28">
            <textarea
              className="field-input min-h-24 resize-none"
              placeholder="Street, area, city, state"
              {...register('address')}
            />
          </div>
          {errors.address ? (
            <p className="mt-2 text-sm text-rose-600">{errors.address.message}</p>
          ) : null}
        </label>

        <div className="flex flex-wrap justify-end gap-3 lg:col-span-2">
          <button
            className="btn-primary"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </section>
  );
};
