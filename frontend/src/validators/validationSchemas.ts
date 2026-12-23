/**
 * Global Zod Validation Schemas
 * Single source of truth for every form schema in the application.
 * Requires: npm install zod @hookform/resolvers
 */

import { z } from 'zod';
import { REGEX } from './regexPatterns';

// ─── Reusable field schemas ────────────────────────────────────────────────────

export const nameSchema = z
  .string()
  .min(3, 'Name must be at least 3 characters')
  .max(60, 'Name must be at most 60 characters')
  .regex(REGEX.name, 'Name can only contain letters and spaces')
  .transform((v) =>
    v
      .trim()
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ')
  );

export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .regex(REGEX.email, 'Enter a valid email address (e.g. user@example.com)')
  .transform((v) => v.trim().toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(/[@$!%*?&^#~\-_+=<>|]/, 'Password must contain at least one special character');

export const enrollmentNoSchema = z
  .string()
  .regex(REGEX.enrollmentNo, 'Enrollment number must be exactly 10 digits (numbers only)');

export const phoneSchema = z
  .string()
  .regex(REGEX.phone, 'Contact number must be exactly 10 digits (numbers only)');

export const optionalPhoneSchema = z
  .string()
  .optional()
  .refine((v) => !v || REGEX.phone.test(v), {
    message: 'Contact number must be exactly 10 digits (numbers only)',
  });

export const semesterSchema = z
  .number({ invalid_type_error: 'Semester must be a number' })
  .int('Semester must be a whole number')
  .min(1, 'Semester must be between 1 and 8')
  .max(8, 'Semester must be between 1 and 8');

export const cgpaSchema = z
  .number({ invalid_type_error: 'CGPA must be a number' })
  .min(0, 'CGPA must be at least 0')
  .max(10, 'CGPA cannot exceed 10');

export const attendanceSchema = z
  .number({ invalid_type_error: 'Attendance must be a number' })
  .min(0, 'Attendance cannot be negative')
  .max(100, 'Attendance cannot exceed 100%');

export const marksSchema = (totalMarks = 100) =>
  z
    .number({ invalid_type_error: 'Marks must be a number' })
    .min(0, 'Marks cannot be negative')
    .max(totalMarks, `Marks cannot exceed ${totalMarks}`);

export const employeeIdSchema = z
  .string()
  .min(4, 'Employee ID must be at least 4 characters')
  .max(20, 'Employee ID must be at most 20 characters')
  .regex(REGEX.employeeId, 'Employee ID can only contain letters, numbers, hyphens and underscores');

export const departmentSchema = z
  .string()
  .min(1, 'Please select a department');

export const dateSchema = z
  .string()
  .regex(REGEX.dateISO, 'Please enter a valid date (YYYY-MM-DD)');

// ─── Login Schema ─────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// ─── Signup Schema ────────────────────────────────────────────────────────────

export const signupSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: z.enum(['student', 'teacher', 'parent'], {
    errorMap: () => ({ message: 'Please select a valid role' }),
  }),
  isMentor: z.boolean().optional(),
});

export type SignupFormData = z.infer<typeof signupSchema>;

// ─── Student Onboarding Schema ────────────────────────────────────────────────

export const studentOnboardingSchema = z.object({
  enrollment_no: enrollmentNoSchema,
  department: z.string().min(1, 'Please select a department / course'),
  semester: z
    .string()
    .min(1, 'Please select a semester')
    .transform(Number)
    .pipe(semesterSchema),
  year: z
    .number({ invalid_type_error: 'Year must be a number' })
    .min(1, 'Year must be at least 1')
    .max(6, 'Year cannot exceed 6')
    .optional(),
  gender: z.string().min(1, 'Please select a gender').optional(),
  contact: optionalPhoneSchema,
  address: z.string().max(200, 'Address is too long').optional(),
});

export type StudentOnboardingData = z.infer<typeof studentOnboardingSchema>;

// ─── Teacher Onboarding Schema ────────────────────────────────────────────────

export const teacherOnboardingSchema = z.object({
  teacher_id: employeeIdSchema,
  department: departmentSchema,
  contact: optionalPhoneSchema,
  subjects: z.string().optional(),
});

export type TeacherOnboardingData = z.infer<typeof teacherOnboardingSchema>;

// ─── Parent Onboarding Schema ─────────────────────────────────────────────────

export const parentOnboardingSchema = z.object({
  student_enrollment_no: z
    .string()
    .optional()
    .refine((v) => !v || REGEX.enrollmentNo.test(v), {
      message: "Child's enrollment number must be exactly 10 digits",
    }),
  relationship: z.enum(['Father', 'Mother', 'Guardian']),
  father_name: z.string().optional(),
  mother_name: z.string().optional(),
  contact: phoneSchema,
  address: z.string().max(200, 'Address is too long').optional(),
});

export type ParentOnboardingData = z.infer<typeof parentOnboardingSchema>;

// ─── Student Add / Edit Schema (Teacher Dashboard) ───────────────────────────

export const studentFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  enrollment_no: enrollmentNoSchema,
  contact: optionalPhoneSchema,
  department: z.string().min(1, 'Please select a department'),
  semester: z
    .number({ invalid_type_error: 'Semester must be a number' })
    .min(1, 'Semester must be 1–8')
    .max(8, 'Semester must be 1–8'),
  cgpa: cgpaSchema.optional(),
  attendance: attendanceSchema.optional(),
});

export type StudentFormData = z.infer<typeof studentFormSchema>;

// ─── Teacher Profile / Edit Schema ───────────────────────────────────────────

export const teacherProfileSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  teacher_id: employeeIdSchema,
  department: departmentSchema,
  contact: optionalPhoneSchema,
  subjects: z.string().optional(),
});

export type TeacherProfileData = z.infer<typeof teacherProfileSchema>;

// ─── Marks Entry Schema ───────────────────────────────────────────────────────

export const marksEntrySchema = (totalMarks = 100) =>
  z.object({
    marksObtained: marksSchema(totalMarks),
    totalMarks: z
      .number({ invalid_type_error: 'Total marks must be a number' })
      .min(1, 'Total marks must be at least 1')
      .max(1000, 'Total marks cannot exceed 1000'),
  });

// ─── Study Material Schema ────────────────────────────────────────────────────

export const studyMaterialSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title is too long'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description is too long'),
  subject: z.string().min(1, 'Please select a subject'),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  videoLinks: z
    .array(
      z.object({
        label: z.string().optional(),
        url: z.string().url('Please enter a valid URL').or(z.literal('')).optional(),
      })
    )
    .optional(),
});

export type StudyMaterialData = z.infer<typeof studyMaterialSchema>;

// ─── Contact / Message Schema ─────────────────────────────────────────────────

export const contactFormSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(1000, 'Message is too long'),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

// ─── Change Password Schema ───────────────────────────────────────────────────

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ChangePasswordData = z.infer<typeof changePasswordSchema>;

// ─── Event / Counselling Schema ───────────────────────────────────────────────

export const eventSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title is too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').optional(),
  date: dateSchema,
  venue: z.string().min(2, 'Venue must be at least 2 characters').optional(),
  type: z.enum(['academic', 'counselling', 'sports', 'cultural', 'other']).optional(),
});

export type EventFormData = z.infer<typeof eventSchema>;
