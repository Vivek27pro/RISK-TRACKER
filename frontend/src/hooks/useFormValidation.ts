/**
 * useFormValidation — Global form validation hook
 * Wraps React Hook Form + Zod resolver with field-level error/success state.
 * Usage:
 *   const { register, handleSubmit, fieldState, errors } = useFormValidation(schema, defaultValues);
 */

import { useForm, UseFormReturn, DefaultValues, FieldValues, Path } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ZodSchema } from 'zod';

export interface UseFormValidationReturn<T extends FieldValues> extends UseFormReturn<T> {
  /** Returns { isValid, isError, errorMessage } for any registered field */
  fieldState: (name: Path<T>) => {
    isValid: boolean;
    isError: boolean;
    errorMessage: string | undefined;
    isTouched: boolean;
  };
}

export function useFormValidation<T extends FieldValues>(
  schema: ZodSchema<T>,
  defaultValues?: DefaultValues<T>
): UseFormValidationReturn<T> {
  const form = useForm<T>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onChange',       // validate on every keystroke
    reValidateMode: 'onChange',
  });

  const fieldState = (name: Path<T>) => {
    const state = form.getFieldState(name, form.formState);
    const error = form.formState.errors[name] as { message?: string } | undefined;
    const value = form.watch(name);
    const hasValue = value !== undefined && value !== '' && value !== null;

    return {
      isError: !!state.error,
      isValid: !state.error && state.isTouched && hasValue,
      isTouched: state.isTouched,
      errorMessage: error?.message,
    };
  };

  return { ...form, fieldState };
}
