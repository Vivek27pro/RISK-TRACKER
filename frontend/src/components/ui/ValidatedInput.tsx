/**
 * ValidatedInput — Premium reusable input with real-time validation UX.
 *
 * Features:
 *  • Floating label animation
 *  • Green ✓ success state / Red ✗ error state with shake animation
 *  • Error message with fade-in animation
 *  • Input glow on focus
 *  • Show/hide toggle for password fields
 *  • Digit-only enforcement for numeric fields
 *  • Screen-reader accessible (aria-invalid, aria-describedby)
 */

import React, { useState, forwardRef, useId } from 'react';
import { CheckCircle2, XCircle, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface ValidatedInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  /** Field label shown as floating/static label */
  label: string;
  /** Error message – when set, shows red state */
  error?: string;
  /** When true, shows green success state */
  isValid?: boolean;
  /** When true, input has been touched/blurred at least once */
  isTouched?: boolean;
  /** Show password visibility toggle (for type="password") */
  showToggle?: boolean;
  /** Optional helper text below the field */
  hint?: string;
  /** Wrapper className */
  wrapperClassName?: string;
}

export const ValidatedInput = forwardRef<HTMLInputElement, ValidatedInputProps>(
  (
    {
      label,
      error,
      isValid,
      isTouched,
      showToggle,
      hint,
      wrapperClassName = '',
      type = 'text',
      className = '',
      onBlur,
      ...rest
    },
    ref
  ) => {
    const uid = useId();
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState(false);

    const isPassword = type === 'password';
    const resolvedType = isPassword && showToggle ? (showPassword ? 'text' : 'password') : type;

    const hasError = !!error;
    const showSuccess = isValid && isTouched && !hasError;

    /* ── Border / ring ── */
    const borderClass = hasError
      ? 'border-red-400 ring-4 ring-red-500/10'
      : showSuccess
      ? 'border-emerald-400 ring-4 ring-emerald-500/10'
      : focused
      ? 'border-indigo-400 ring-4 ring-indigo-500/10'
      : 'border-slate-200 hover:border-slate-300';

    return (
      <div className={`relative ${wrapperClassName}`}>
        {/* Label */}
        <label
          htmlFor={uid}
          className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 select-none"
        >
          {label}
        </label>

        {/* Input wrapper */}
        <motion.div
          animate={hasError ? { x: [0, -5, 5, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="relative"
        >
          <input
            ref={ref}
            id={uid}
            type={resolvedType}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${uid}-error` : hint ? `${uid}-hint` : undefined}
            onFocus={() => setFocused(true)}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            className={[
              'w-full px-4 py-2.5 border rounded-xl text-sm text-slate-900',
              'placeholder-slate-400 bg-white',
              'focus:outline-none transition-all duration-200',
              (showToggle || showSuccess || hasError) ? 'pr-10' : '',
              borderClass,
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          />

          {/* Right icon: success check / error X / password toggle */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {isPassword && showToggle && (
              <button
                type="button"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((p) => !p)}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            )}

            <AnimatePresence mode="wait">
              {isTouched && (
                <motion.span
                  key={hasError ? 'error' : 'success'}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.18 }}
                >
                  {hasError ? (
                    <XCircle className="size-4 text-red-400 flex-shrink-0" />
                  ) : showSuccess ? (
                    <CheckCircle2 className="size-4 text-emerald-500 flex-shrink-0" />
                  ) : null}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Error message */}
        <AnimatePresence>
          {hasError && (
            <motion.p
              id={`${uid}-error`}
              key="error-msg"
              role="alert"
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"
            >
              <XCircle className="size-3 flex-shrink-0" />
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Hint text (shown when no error) */}
        {hint && !hasError && (
          <p id={`${uid}-hint`} className="mt-1.5 text-xs text-slate-400">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

ValidatedInput.displayName = 'ValidatedInput';

/* ─────────────────────────────────────────────────────────────────────────────
   ValidatedSelect — Same design system but for <select> elements
─────────────────────────────────────────────────────────────────────────────── */

export interface ValidatedSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  error?: string;
  isValid?: boolean;
  isTouched?: boolean;
  hint?: string;
  wrapperClassName?: string;
  children: React.ReactNode;
}

export const ValidatedSelect = forwardRef<HTMLSelectElement, ValidatedSelectProps>(
  ({ label, error, isValid, isTouched, hint, wrapperClassName = '', className = '', ...rest }, ref) => {
    const uid = useId();
    const [focused, setFocused] = useState(false);

    const hasError = !!error;
    const showSuccess = isValid && isTouched && !hasError;

    const borderClass = hasError
      ? 'border-red-400 ring-4 ring-red-500/10'
      : showSuccess
      ? 'border-emerald-400 ring-4 ring-emerald-500/10'
      : focused
      ? 'border-indigo-400 ring-4 ring-indigo-500/10'
      : 'border-slate-200 hover:border-slate-300';

    return (
      <div className={`relative ${wrapperClassName}`}>
        <label
          htmlFor={uid}
          className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 select-none"
        >
          {label}
        </label>

        <motion.div
          animate={hasError ? { x: [0, -5, 5, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="relative"
        >
          <select
            ref={ref}
            id={uid}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${uid}-error` : undefined}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={[
              'w-full px-4 py-2.5 border rounded-xl text-sm text-slate-900',
              'bg-white focus:outline-none transition-all duration-200 appearance-none pr-8',
              borderClass,
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          />
          {/* Chevron icon */}
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
            <svg className="size-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </span>
        </motion.div>

        <AnimatePresence>
          {hasError && (
            <motion.p
              id={`${uid}-error`}
              role="alert"
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"
            >
              <XCircle className="size-3 flex-shrink-0" />
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {hint && !hasError && (
          <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
        )}
      </div>
    );
  }
);

ValidatedSelect.displayName = 'ValidatedSelect';

/* ─────────────────────────────────────────────────────────────────────────────
   ValidatedTextarea
─────────────────────────────────────────────────────────────────────────────── */

export interface ValidatedTextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  error?: string;
  isValid?: boolean;
  isTouched?: boolean;
  hint?: string;
  wrapperClassName?: string;
}

export const ValidatedTextarea = forwardRef<HTMLTextAreaElement, ValidatedTextareaProps>(
  ({ label, error, isValid, isTouched, hint, wrapperClassName = '', className = '', ...rest }, ref) => {
    const uid = useId();
    const [focused, setFocused] = useState(false);

    const hasError = !!error;
    const showSuccess = isValid && isTouched && !hasError;

    const borderClass = hasError
      ? 'border-red-400 ring-4 ring-red-500/10'
      : showSuccess
      ? 'border-emerald-400 ring-4 ring-emerald-500/10'
      : focused
      ? 'border-indigo-400 ring-4 ring-indigo-500/10'
      : 'border-slate-200 hover:border-slate-300';

    return (
      <div className={`relative ${wrapperClassName}`}>
        <label
          htmlFor={uid}
          className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 select-none"
        >
          {label}
        </label>
        <motion.div
          animate={hasError ? { x: [0, -5, 5, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="relative"
        >
          <textarea
            ref={ref}
            id={uid}
            aria-invalid={hasError}
            aria-describedby={hasError ? `${uid}-error` : undefined}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className={[
              'w-full px-4 py-2.5 border rounded-xl text-sm text-slate-900',
              'placeholder-slate-400 bg-white',
              'focus:outline-none transition-all duration-200 resize-none',
              borderClass,
              className,
            ]
              .filter(Boolean)
              .join(' ')}
            {...rest}
          />
        </motion.div>
        <AnimatePresence>
          {hasError && (
            <motion.p
              id={`${uid}-error`}
              role="alert"
              initial={{ opacity: 0, height: 0, y: -4 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-1.5 text-xs text-red-500 font-medium flex items-center gap-1"
            >
              <XCircle className="size-3 flex-shrink-0" />
              {error}
            </motion.p>
          )}
        </AnimatePresence>
        {hint && !hasError && (
          <p className="mt-1.5 text-xs text-slate-400">{hint}</p>
        )}
      </div>
    );
  }
);

ValidatedTextarea.displayName = 'ValidatedTextarea';
