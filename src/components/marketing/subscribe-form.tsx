import { useLingui } from '@lingui/react';
import { Trans, useLingui as useLinguiMacro } from '@lingui/react/macro';
import { api } from 'convex/_generated/api';
import { useMutation } from 'convex/react';
import { ArrowRight, Check } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { useLocale } from '~/components/locale-provider';
import { Spinner } from '~/components/ui/spinner';
import { validateEmail } from '~/lib/auth-validation';
import { toast } from '~/lib/toast';

/** Product news by email. Problems are shown as toasts, like everywhere else. */
export function SubscribeForm() {
  const id = useId();
  const { i18n } = useLingui();
  const { t } = useLinguiMacro();
  const { locale } = useLocale();
  const subscribe = useMutation(api.newsletter.subscribe);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (state === 'sending') return;
    const problem = validateEmail(email);
    if (problem) {
      toast.error(i18n._(problem));
      return;
    }
    setState('sending');
    try {
      await subscribe({ email, locale });
      toast.dismiss(); // An earlier problem is no longer true.
      setState('done');
    } catch {
      setState('idle');
      toast.error(t`Email Anda belum tersimpan. Coba lagi sebentar lagi.`);
    }
  };

  return (
    <div className="mt-[32px] max-w-[360px]">
      <label htmlFor={id} className="block text-[13px]/[22px] font-medium">
        <Trans>Kabar fitur baru lewat email</Trans>
      </label>
      <div aria-live="polite" className="mt-[8px] min-h-[40px]">
        {state === 'done' ? (
          <p className="mk-swap flex h-[40px] items-center gap-[8px] text-[14px] text-foreground">
            <Check aria-hidden="true" className="size-[16px] text-heading" strokeWidth={1.75} />
            <Trans>Terima kasih, email Anda sudah tercatat.</Trans>
          </p>
        ) : (
          <form
            noValidate
            onSubmit={submit}
            className="flex h-[40px] items-center rounded-full border border-input bg-card pr-[4px] pl-[16px] transition-colors duration-150 focus-within:border-ring"
          >
            <input
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t`nama@kafe.com`}
              value={email}
              // What is typed while sending would be lost when the form goes away.
              readOnly={state === 'sending'}
              onChange={(event) => setEmail(event.target.value)}
              // 16px on phones, or iOS zooms the page in when it is tapped.
              className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-heading outline-none placeholder:text-muted-foreground md:text-[14px]"
            />
            <button
              type="submit"
              disabled={state === 'sending'}
              className="group inline-flex h-[32px] shrink-0 items-center rounded-full bg-selected px-[9px] text-[13px] font-medium text-selected-foreground transition-[background-color,scale] duration-150 hover:bg-white active:scale-[0.97] disabled:opacity-60"
            >
              {/* A round arrow that opens to show its name, which screen readers always get. */}
              <span className="grid grid-cols-[0fr] opacity-0 transition-[grid-template-columns,opacity] duration-250 ease-out group-hover:grid-cols-[1fr] group-hover:opacity-100 group-focus-visible:grid-cols-[1fr] group-focus-visible:opacity-100 motion-reduce:transition-none">
                <span className="min-w-0 overflow-hidden whitespace-nowrap">
                  <span className="pr-[6px] pl-[4px]">
                    <Trans>Langganan</Trans>
                  </span>
                </span>
              </span>
              {state === 'sending' ? (
                <Spinner className="size-[14px]" />
              ) : (
                <ArrowRight aria-hidden="true" className="size-[14px]" strokeWidth={1.75} />
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
