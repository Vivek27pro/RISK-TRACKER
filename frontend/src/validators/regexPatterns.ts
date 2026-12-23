/**
 * Global Regex Patterns
 * Centralized regex patterns for form validation across the entire application.
 */

export const REGEX = {
  /** Standard email format validation */
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,

  /** Exactly 10 digits – enrollment number */
  enrollmentNo: /^\d{10}$/,

  /** Exactly 10 digits – phone / contact */
  phone: /^\d{10}$/,

  /** Name: letters and spaces only, 3–60 chars */
  name: /^[a-zA-Z\s'-]{3,60}$/,

  /** Password: min 8 chars, 1 upper, 1 lower, 1 digit, 1 special */
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#~\-_+=<>|])[A-Za-z\d@$!%*?&^#~\-_+=<>|]{8,}$/,

  /** Teacher Employee ID – alphanumeric, 4-20 chars */
  employeeId: /^[A-Za-z0-9\-_]{4,20}$/,

  /** URL for video / resource links */
  url: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?(\?[^\s]*)?$/i,

  /** Date in YYYY-MM-DD */
  dateISO: /^\d{4}-\d{2}-\d{2}$/,

  /** Numeric only (no sign, no decimal) */
  numericOnly: /^\d+$/,

  /** Positive decimal or integer */
  decimal: /^\d+(\.\d+)?$/,
} as const;
