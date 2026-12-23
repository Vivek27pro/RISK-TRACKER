import React from 'react';
import { AlertCircle, WifiOff, RefreshCcw, ServerCrash, FileQuestion } from 'lucide-react';
import { motion } from 'framer-motion';

export type ErrorStateType = 'offline' | 'server_error' | 'not_found' | 'unauthorized' | 'generic';

interface ErrorStateProps {
  type?: ErrorStateType;
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

const ERROR_CONFIG: Record<ErrorStateType, { icon: React.ElementType; defaultTitle: string; defaultMessage: string; colorClass: string }> = {
  offline: {
    icon: WifiOff,
    defaultTitle: 'You are offline',
    defaultMessage: 'Please check your internet connection and try again.',
    colorClass: 'text-slate-500 bg-slate-100',
  },
  server_error: {
    icon: ServerCrash,
    defaultTitle: 'Server Error',
    defaultMessage: 'Our servers are experiencing issues. We are working on it.',
    colorClass: 'text-red-500 bg-red-50',
  },
  not_found: {
    icon: FileQuestion,
    defaultTitle: 'Not Found',
    defaultMessage: 'The resource you are looking for could not be found.',
    colorClass: 'text-indigo-500 bg-indigo-50',
  },
  unauthorized: {
    icon: AlertCircle,
    defaultTitle: 'Access Denied',
    defaultMessage: 'You do not have permission to view this content.',
    colorClass: 'text-amber-500 bg-amber-50',
  },
  generic: {
    icon: AlertCircle,
    defaultTitle: 'Something went wrong',
    defaultMessage: 'An unexpected error occurred. Please try again.',
    colorClass: 'text-slate-500 bg-slate-100',
  },
};

export function ErrorState({ type = 'generic', title, message, onRetry, className = '' }: ErrorStateProps) {
  const config = ERROR_CONFIG[type];
  const Icon = config.icon;

  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center min-h-[300px] w-full ${className}`}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className={`p-4 rounded-full mb-6 ${config.colorClass}`}
      >
        <Icon className="w-8 h-8" />
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="text-xl font-bold text-slate-900 mb-2"
      >
        {title || config.defaultTitle}
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="text-sm text-slate-500 max-w-sm mb-8"
      >
        {message || config.defaultMessage}
      </motion.p>

      {onRetry && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onRetry}
          className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-sm"
        >
          <RefreshCcw className="w-4 h-4" />
          Try Again
        </motion.button>
      )}
    </div>
  );
}
