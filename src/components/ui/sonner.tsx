import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react';
import { CircleCheck, CircleX, Info, Loader2, TriangleAlert } from 'lucide-react';
import * as React from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { FORM_ERROR_ID, FORM_ERROR_TITLE, fieldProblem } from '~/lib/form-errors';
import { toast } from '~/lib/toast';

const PROBLEMS = {
  missing: msg`wajib diisi`,
  invalid: msg`belum sesuai`,
};

/** Shows the first invalid field as a toast instead of the browser's bubble. */
function useInvalidFieldToast() {
  const { i18n } = useLingui();
  React.useEffect(() => {
    let reported = false;
    function onInvalid(event: Event) {
      event.preventDefault();
      // A submit fires once per bad field; only the first one is worth saying.
      if (reported) return;
      reported = true;
      setTimeout(() => {
        reported = false;
      });
      const field = event.target as HTMLInputElement;
      const label =
        field.labels?.[0]?.textContent || field.getAttribute('aria-label') || field.placeholder;
      const problem = i18n._(PROBLEMS[fieldProblem(field.validity)]);
      toast.error(i18n._(FORM_ERROR_TITLE), {
        id: FORM_ERROR_ID,
        description: label ? `${label}: ${problem}` : problem,
      });
      field.focus();
    }
    // `invalid` does not bubble, so listen on the way down.
    document.addEventListener('invalid', onInvalid, true);
    return () => document.removeEventListener('invalid', onInvalid, true);
  }, [i18n]);
}

// App-wide toast surface, mounted once at the root. Every toast is an icon and a
// heading, with a description and an action when the caller passes them.
export function Toaster({ style, ...props }: ToasterProps) {
  useInvalidFieldToast();
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-success" />,
        error: <CircleX className="size-4 text-destructive" />,
        warning: <TriangleAlert className="size-4 text-warning" />,
        info: <Info className="size-4 text-muted-foreground" />,
        loading: <Loader2 className="size-4 animate-spin text-muted-foreground" />,
      }}
      toastOptions={{
        classNames: {
          toast: '!items-start !gap-[10px] !rounded-[8px] !p-[12px]',
          icon: '!m-0 !mt-px',
          title: '!font-medium !text-[13px] !text-heading',
          description: '!text-[12px] !text-muted-foreground',
          actionButton:
            '!h-[28px] !self-center !rounded-full !bg-secondary !px-[10px] !text-[12px] !text-secondary-foreground',
        },
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
