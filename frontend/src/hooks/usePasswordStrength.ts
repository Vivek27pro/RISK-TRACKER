/**
 * usePasswordStrength — Calculates password strength score and label
 * Returns: { score 0-4, label, color, percentage }
 */

import { useMemo } from 'react';

export interface PasswordStrength {
  score: number;       // 0 – 4
  label: string;
  color: string;       // Tailwind bg-* class
  textColor: string;   // Tailwind text-* class
  percentage: number;  // 0 – 100 for progress bar
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export function usePasswordStrength(password: string): PasswordStrength {
  return useMemo(() => {
    const checks = {
      minLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecial: /[@$!%*?&^#~\-_+=<>|]/.test(password),
    };

    const score = Object.values(checks).filter(Boolean).length;

    const levels: Array<{ label: string; color: string; textColor: string }> = [
      { label: '',          color: 'bg-slate-200', textColor: 'text-slate-400' },
      { label: 'Very Weak', color: 'bg-red-500',   textColor: 'text-red-500' },
      { label: 'Weak',      color: 'bg-orange-400',textColor: 'text-orange-500' },
      { label: 'Fair',      color: 'bg-yellow-400',textColor: 'text-yellow-600' },
      { label: 'Strong',    color: 'bg-blue-500',  textColor: 'text-blue-600' },
      { label: 'Very Strong', color: 'bg-emerald-500', textColor: 'text-emerald-600' },
    ];

    const { label, color, textColor } = levels[score] || levels[0];

    return {
      score,
      label,
      color,
      textColor,
      percentage: (score / 5) * 100,
      checks,
    };
  }, [password]);
}
