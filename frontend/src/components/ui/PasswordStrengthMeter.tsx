/**
 * PasswordStrengthMeter — Visual indicator of password quality.
 * Shows a segmented progress bar, strength label, and per-rule checklist.
 */

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { usePasswordStrength } from '../../hooks/usePasswordStrength';

interface PasswordStrengthMeterProps {
  password: string;
  showChecklist?: boolean;
}

export function PasswordStrengthMeter({
  password,
  showChecklist = true,
}: PasswordStrengthMeterProps) {
  const { score, label, color, textColor, percentage, checks } =
    usePasswordStrength(password);

  if (!password) return null;

  const rules = [
    { key: 'minLength', label: 'At least 8 characters', ok: checks.minLength },
    { key: 'hasUpper',  label: 'One uppercase letter',  ok: checks.hasUpper },
    { key: 'hasLower',  label: 'One lowercase letter',  ok: checks.hasLower },
    { key: 'hasNumber', label: 'One number',            ok: checks.hasNumber },
    { key: 'hasSpecial',label: 'One special character', ok: checks.hasSpecial },
  ];

  return (
    <div className="mt-2 space-y-2">
      {/* Progress bar segments */}
      <div className="flex gap-1 h-1.5">
        {[1, 2, 3, 4, 5].map((seg) => (
          <motion.div
            key={seg}
            className={`flex-1 rounded-full transition-colors duration-300 ${
              seg <= score ? color : 'bg-slate-200'
            }`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.2, delay: seg * 0.05 }}
          />
        ))}
      </div>

      {/* Strength label */}
      {label && (
        <p className={`text-xs font-semibold ${textColor}`}>
          Password strength: {label}
        </p>
      )}

      {/* Rules checklist */}
      {showChecklist && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-0.5 mt-1">
          {rules.map(({ key, label, ok }) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-1.5"
            >
              {ok ? (
                <CheckCircle2 className="size-3 text-emerald-500 flex-shrink-0" />
              ) : (
                <XCircle className="size-3 text-slate-300 flex-shrink-0" />
              )}
              <span className={`text-xs ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>
                {label}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
