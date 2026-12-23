import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react';
import { useCallback } from 'react';
import { toast } from '~/lib/toast';

/** One id, so a new form error replaces the last one instead of stacking. */
export const FORM_ERROR_ID = 'form-error';
export const FORM_ERROR_TITLE = msg`Belum bisa diproses`;

export function fieldProblem(validity: { valueMissing: boolean }): 'missing' | 'invalid' {
  return validity.valueMissing ? 'missing' : 'invalid';
}

/**
 * Reports a form error as a toast. Drop-in for an error state setter: pass the
 * message, or null to clear (nothing to do, the toast leaves on its own).
 */
export function useErrorToast() {
  const { i18n } = useLingui();
  return useCallback(
    (message: string | null) => {
      if (message) {
        toast.error(i18n._(FORM_ERROR_TITLE), { id: FORM_ERROR_ID, description: message });
      }
    },
    [i18n]
  );
}
