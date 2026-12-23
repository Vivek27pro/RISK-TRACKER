/**
 * Input Sanitizer Utilities
 * Clean and normalize all user inputs before validation or submission.
 */

/** Trim and collapse extra internal spaces */
export const trimSpaces = (value: string): string =>
  value.trim().replace(/\s+/g, ' ');

/** Convert email to lowercase and strip spaces */
export const sanitizeEmail = (value: string): string =>
  value.trim().toLowerCase();

/** Remove all non-digit characters */
export const digitsOnly = (value: string): string =>
  value.replace(/\D/g, '');

/** Capitalize first letter of each word */
export const capitalizeName = (value: string): string =>
  trimSpaces(value)
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

/** Strip HTML tags to prevent XSS */
export const stripHtml = (value: string): string =>
  value.replace(/<[^>]*>/g, '');

/** Normalize CGPA to 2 decimal places – clamp 0–10 */
export const sanitizeCGPA = (value: string): string => {
  const num = parseFloat(value);
  if (isNaN(num)) return '';
  return Math.min(10, Math.max(0, num)).toFixed(2);
};

/** Normalize percentage – clamp 0–100 */
export const sanitizePercentage = (value: string): string => {
  const num = parseFloat(value.replace('%', ''));
  if (isNaN(num)) return '';
  return String(Math.min(100, Math.max(0, num)));
};

/** Normalize marks – clamp 0 to totalMarks */
export const sanitizeMarks = (value: string, total = 100): string => {
  const num = parseFloat(value);
  if (isNaN(num)) return '';
  return String(Math.min(total, Math.max(0, num)));
};

/** Apply all common text sanitizers */
export const sanitizeText = (value: string): string =>
  stripHtml(trimSpaces(value));
