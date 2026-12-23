// Single import site for app toasts. Pages import from here, never from
// 'sonner' directly, so the toast backend can change in one place.
import { i18n } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { type ExternalToast, toast as sonner } from 'sonner';
import { withHeading } from '~/lib/toast-heading';

export const ERROR_TITLE = msg`Belum bisa diproses`;

export const toast = Object.assign(
  (message: string, data?: ExternalToast) => sonner(message, data),
  sonner,
  {
    error: (message: string, data?: ExternalToast) =>
      sonner.error(...withHeading(message, data, i18n._(ERROR_TITLE))),
  }
);
