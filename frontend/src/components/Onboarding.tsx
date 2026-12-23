import React from 'react';
import { Shield, Check, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { apiFetch } from '../services/api';
import { useFormValidation } from '../hooks/useFormValidation';
import {
  studentOnboardingSchema,
  teacherOnboardingSchema,
  parentOnboardingSchema,
  StudentOnboardingData,
  TeacherOnboardingData,
  ParentOnboardingData,
} from '../validators/validationSchemas';
import { ValidatedInput, ValidatedSelect, ValidatedTextarea } from './ui/ValidatedInput';

type UserRole = 'teacher' | 'student' | 'parent';

interface OnboardingProps {
  role: UserRole;
  onComplete: (user: any) => void;
}

/* ──────────────────────────────────────────────────
   Sub-form: Student
────────────────────────────────────────────────── */
function StudentForm({ onComplete }: { onComplete: (data: any) => void }) {
  const form = useFormValidation<StudentOnboardingData>(studentOnboardingSchema);

  return (
    <form
      onSubmit={form.handleSubmit(onComplete)}
      className="space-y-5"
      noValidate
    >
      <div className="grid md:grid-cols-2 gap-4">
        <ValidatedInput
          label="Enrollment Number"
          type="text"
          placeholder="10-digit number"
          maxLength={10}
          hint="Exactly 10 digits, no letters or symbols"
          error={form.formState.errors.enrollment_no?.message}
          isValid={form.fieldState('enrollment_no').isValid}
          isTouched={form.fieldState('enrollment_no').isTouched}
          {...form.register('enrollment_no', {
            onChange: (e) => {
              e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
            },
          })}
        />

        <ValidatedSelect
          label="Department / Course"
          error={form.formState.errors.department?.message}
          isValid={form.fieldState('department').isValid}
          isTouched={form.fieldState('department').isTouched}
          {...form.register('department')}
        >
          <option value="">Select Course</option>
          <option value="B.Tech">B.Tech</option>
          <option value="M.Tech">M.Tech</option>
          <option value="BCA">BCA</option>
          <option value="MCA">MCA</option>
          <option value="B.Sc">B.Sc</option>
          <option value="M.Sc">M.Sc</option>
          <option value="MBA">MBA</option>
        </ValidatedSelect>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <ValidatedSelect
          label="Semester"
          error={form.formState.errors.semester?.message}
          isValid={form.fieldState('semester').isValid}
          isTouched={form.fieldState('semester').isTouched}
          {...form.register('semester')}
        >
          <option value="">Sem</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </ValidatedSelect>

        <ValidatedInput
          label="Year"
          type="number"
          placeholder="e.g. 2"
          min={1}
          max={6}
          error={(form.formState.errors.year as any)?.message}
          isValid={form.fieldState('year').isValid}
          isTouched={form.fieldState('year').isTouched}
          {...form.register('year', { valueAsNumber: true })}
        />

        <ValidatedSelect
          label="Gender"
          error={(form.formState.errors.gender as any)?.message}
          isValid={form.fieldState('gender').isValid}
          isTouched={form.fieldState('gender').isTouched}
          {...form.register('gender')}
        >
          <option value="">Select</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </ValidatedSelect>

        <ValidatedInput
          label="Contact"
          type="tel"
          placeholder="10-digit number"
          maxLength={10}
          error={(form.formState.errors.contact as any)?.message}
          isValid={form.fieldState('contact').isValid}
          isTouched={form.fieldState('contact').isTouched}
          {...form.register('contact', {
            onChange: (e) => {
              e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
            },
          })}
        />
      </div>

      <ValidatedTextarea
        label="Address"
        placeholder="Your residential address"
        rows={2}
        error={(form.formState.errors.address as any)?.message}
        isValid={form.fieldState('address').isValid}
        isTouched={form.fieldState('address').isTouched}
        {...form.register('address')}
      />

      <SubmitButton loading={form.formState.isSubmitting} />
    </form>
  );
}

/* ──────────────────────────────────────────────────
   Sub-form: Teacher
────────────────────────────────────────────────── */
function TeacherForm({ onComplete }: { onComplete: (data: any) => void }) {
  const form = useFormValidation<TeacherOnboardingData>(teacherOnboardingSchema);

  return (
    <form onSubmit={form.handleSubmit(onComplete)} className="space-y-5" noValidate>
      <div className="grid md:grid-cols-2 gap-4">
        <ValidatedInput
          label="Employee / Teacher ID"
          type="text"
          placeholder="e.g. EMP-2024"
          hint="4–20 alphanumeric characters"
          error={form.formState.errors.teacher_id?.message}
          isValid={form.fieldState('teacher_id').isValid}
          isTouched={form.fieldState('teacher_id').isTouched}
          {...form.register('teacher_id')}
        />

        <ValidatedSelect
          label="Department"
          error={form.formState.errors.department?.message}
          isValid={form.fieldState('department').isValid}
          isTouched={form.fieldState('department').isTouched}
          {...form.register('department')}
        >
          <option value="">Select Department</option>
          <option value="Computer Science">Computer Science</option>
          <option value="Information Technology">Information Technology</option>
          <option value="Mechanical Engineering">Mechanical Engineering</option>
          <option value="Civil Engineering">Civil Engineering</option>
          <option value="Electrical Engineering">Electrical Engineering</option>
          <option value="Electronics & Comm.">Electronics & Comm.</option>
          <option value="Other">Other</option>
        </ValidatedSelect>
      </div>

      <ValidatedInput
        label="Contact Number"
        type="tel"
        placeholder="10-digit number"
        maxLength={10}
        error={(form.formState.errors.contact as any)?.message}
        isValid={form.fieldState('contact').isValid}
        isTouched={form.fieldState('contact').isTouched}
        {...form.register('contact', {
          onChange: (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
          },
        })}
      />

      <ValidatedInput
        label="Subjects (comma separated)"
        type="text"
        placeholder="e.g. Mathematics, Physics"
        hint="Enter subjects you teach, separated by commas"
        error={(form.formState.errors.subjects as any)?.message}
        isValid={form.fieldState('subjects').isValid}
        isTouched={form.fieldState('subjects').isTouched}
        {...form.register('subjects')}
      />

      <SubmitButton loading={form.formState.isSubmitting} />
    </form>
  );
}

/* ──────────────────────────────────────────────────
   Sub-form: Parent
────────────────────────────────────────────────── */
function ParentForm({ onComplete }: { onComplete: (data: any) => void }) {
  const form = useFormValidation<ParentOnboardingData>(parentOnboardingSchema, {
    relationship: 'Father',
  });

  const relationship = form.watch('relationship');

  return (
    <form onSubmit={form.handleSubmit(onComplete)} className="space-y-5" noValidate>
      <ValidatedInput
        label="Child's Enrollment Number (Optional)"
        type="text"
        placeholder="10-digit enrollment number"
        maxLength={10}
        hint="Leave blank if you don't have it yet"
        error={(form.formState.errors.student_enrollment_no as any)?.message}
        isValid={form.fieldState('student_enrollment_no').isValid}
        isTouched={form.fieldState('student_enrollment_no').isTouched}
        {...form.register('student_enrollment_no', {
          onChange: (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
          },
        })}
      />

      <div className="grid md:grid-cols-3 gap-4">
        <ValidatedSelect
          label="Relationship to Child"
          error={form.formState.errors.relationship?.message}
          isValid={form.fieldState('relationship').isValid}
          isTouched={form.fieldState('relationship').isTouched}
          {...form.register('relationship')}
        >
          <option value="Father">Father</option>
          <option value="Mother">Mother</option>
          <option value="Guardian">Guardian</option>
        </ValidatedSelect>

        {relationship === 'Father' && (
          <ValidatedInput
            label="Father's Name"
            type="text"
            placeholder="e.g. Ramesh Patel"
            error={form.formState.errors.father_name?.message}
            isValid={form.fieldState('father_name').isValid}
            isTouched={form.fieldState('father_name').isTouched}
            {...form.register('father_name')}
          />
        )}
        {relationship === 'Mother' && (
          <ValidatedInput
            label="Mother's Name"
            type="text"
            placeholder="e.g. Sunita Patel"
            error={form.formState.errors.mother_name?.message}
            isValid={form.fieldState('mother_name').isValid}
            isTouched={form.fieldState('mother_name').isTouched}
            {...form.register('mother_name')}
          />
        )}
        {relationship === 'Guardian' && (
          <ValidatedInput
            label="Guardian's Name"
            type="text"
            placeholder="e.g. Suresh Shah"
            error={form.formState.errors.father_name?.message}
            isValid={form.fieldState('father_name').isValid}
            isTouched={form.fieldState('father_name').isTouched}
            {...form.register('father_name')}
          />
        )}

        <ValidatedInput
          label="Contact Number"
          type="tel"
          placeholder="10-digit number"
          maxLength={10}
          error={form.formState.errors.contact?.message}
          isValid={form.fieldState('contact').isValid}
          isTouched={form.fieldState('contact').isTouched}
          {...form.register('contact', {
            onChange: (e) => {
              e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10);
            },
          })}
        />
      </div>

      <ValidatedTextarea
        label="Address"
        placeholder="Residential address"
        rows={2}
        error={(form.formState.errors.address as any)?.message}
        isValid={form.fieldState('address').isValid}
        isTouched={form.fieldState('address').isTouched}
        {...form.register('address')}
      />

      <SubmitButton loading={form.formState.isSubmitting} />
    </form>
  );
}

/* ── Shared submit button ── */
function SubmitButton({ loading }: { loading: boolean }) {
  return (
    <div className="pt-2 flex sm:justify-end">
      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-xl hover:from-indigo-700 hover:to-blue-700 transition-all font-semibold text-sm shadow-lg shadow-indigo-500/20 disabled:opacity-70 w-full sm:w-auto"
      >
        {loading ? (
          <><Loader2 className="size-4 animate-spin" /> Completing...</>
        ) : (
          <><Check className="size-4" /> Complete Setup</>
        )}
      </motion.button>
    </div>
  );
}

/* ──────────────────────────────────────────────────
   Main Onboarding component
────────────────────────────────────────────────── */
export function Onboarding({ role, onComplete }: OnboardingProps) {
  const navigate = useNavigate();

  const handleComplete = async (data: any) => {
    try {
      const endpoint = `/profile/${role}`;
      const finalData = { ...data };
      if (role === 'teacher' && data.subjects) {
        finalData.subjects = data.subjects.split(',').map((s: string) => s.trim()).filter(Boolean);
      }

      const res = await apiFetch<any>(endpoint, {
        method: 'POST',
        body: finalData,
        requireAuth: true,
      });

      if (res.profile) {
        const meRes = await apiFetch<any>('/profile/me', { method: 'GET', requireAuth: true });
        toast.success('Profile setup complete! Welcome aboard 🎉');
        onComplete(meRes.user);
      }
    } catch (error: any) {
      console.error('Profile completion error:', error);
      toast.error(error.message || 'Failed to complete profile. Please check all fields and try again.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl border border-slate-100 shadow-xl shadow-slate-200/40 p-6 sm:p-8"
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg shadow-indigo-500/20">
              <Shield className="size-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">Step 2: Profile Details</h1>
              <p className="text-sm text-slate-400 mt-0.5">
                Setting up additional details for{' '}
                <span className="font-semibold capitalize text-slate-700">{role}</span> profile
              </p>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-8">
            <div className="flex items-center gap-1.5">
              <div className="size-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center font-bold">
                <Check className="size-3.5" />
              </div>
              <span className="text-xs font-medium text-slate-400">Account Created</span>
            </div>
            <div className="flex-1 h-px bg-indigo-200" />
            <div className="flex items-center gap-1.5">
              <div className="size-6 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">
                2
              </div>
              <span className="text-xs font-medium text-indigo-600">Profile Details</span>
            </div>
          </div>

          {/* Role-specific form */}
          {role === 'student' && <StudentForm onComplete={handleComplete} />}
          {role === 'teacher' && <TeacherForm onComplete={handleComplete} />}
          {role === 'parent'  && <ParentForm  onComplete={handleComplete} />}
        </motion.div>
      </div>
    </div>
  );
}
