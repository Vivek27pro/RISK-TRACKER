import { toast } from 'sonner';

/**
 * Global Toast Service for standardized, beautiful notifications across the app.
 * Wraps Sonner to provide consistent styling, icons, and behavior.
 */
export const toastService = {
  success: (message: string, description?: string) => {
    toast.success(message, {
      description,
      style: {
        background: 'rgba(16, 185, 129, 0.05)',
        border: '1px solid rgba(16, 185, 129, 0.2)',
        color: '#065f46',
      },
    });
  },

  error: (message: string, description?: string) => {
    toast.error(message, {
      description,
      duration: 5000,
      style: {
        background: 'rgba(239, 68, 68, 0.05)',
        border: '1px solid rgba(239, 68, 68, 0.2)',
        color: '#991b1b',
      },
    });
  },

  warning: (message: string, description?: string) => {
    toast.warning(message, {
      description,
      style: {
        background: 'rgba(245, 158, 11, 0.05)',
        border: '1px solid rgba(245, 158, 11, 0.2)',
        color: '#92400e',
      },
    });
  },

  info: (message: string, description?: string) => {
    toast.info(message, {
      description,
      style: {
        background: 'rgba(59, 130, 246, 0.05)',
        border: '1px solid rgba(59, 130, 246, 0.2)',
        color: '#1e40af',
      },
    });
  },

  loading: (message: string, description?: string) => {
    return toast.loading(message, { description });
  },

  dismiss: (toastId?: string | number) => {
    toast.dismiss(toastId);
  },

  promise: <T>(
    promise: Promise<T>,
    msgs: { loading: string; success: string | ((data: T) => string); error: string | ((err: any) => string) }
  ) => {
    return toast.promise(promise, {
      loading: msgs.loading,
      success: msgs.success,
      error: msgs.error,
    });
  },
};
