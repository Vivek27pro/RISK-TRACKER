/**
 * FormErrorBanner — Shows a dismissible error alert at the top of a form.
 * Use when the whole form has a top-level error (e.g. "Invalid credentials").
 */

import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FormErrorBannerProps {
  message: string | null | undefined;
  onDismiss?: () => void;
}

export function FormErrorBanner({ message, onDismiss }: FormErrorBannerProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -8, height: 0 }}
          animate={{ opacity: 1, y: 0, height: 'auto' }}
          exit={{ opacity: 0, y: -8, height: 0 }}
          transition={{ duration: 0.22 }}
          role="alert"
          className="flex items-start gap-2.5 bg-red-50 border border-red-200/80 text-red-700 rounded-xl px-4 py-3"
        >
          <AlertCircle className="size-4 flex-shrink-0 mt-0.5" />
          <p className="text-sm flex-1">{message}</p>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss error"
              className="text-red-400 hover:text-red-600 transition-colors ml-auto"
            >
              <X className="size-4" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
