import { useLingui } from '@lingui/react/macro';
import { useEffect, useRef, useState } from 'react';
import { authFieldClass } from '~/components/auth/auth-card';
import { Input } from '~/components/ui/input';
import { cn } from '~/lib/utils';

export const CODE_LENGTH = 8;

/**
 * The emailed code, typed or pasted into one field. Spaces and dashes from a
 * pasted code are dropped. Empties itself after a refused code.
 */
export function CodeField({
  onChange,
  invalid,
  disabled,
}: {
  onChange: (code: string) => void;
  invalid?: boolean;
  disabled?: boolean;
}) {
  const { t } = useLingui();
  const [value, setValue] = useState('');
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  useEffect(() => {
    if (!invalid) return;
    setValue('');
    ref.current?.focus();
  }, [invalid]);

  return (
    <Input
      ref={ref}
      name="code"
      inputMode="numeric"
      autoComplete="one-time-code"
      aria-label={t`Kode`}
      aria-invalid={invalid}
      placeholder={t`Masukkan kode`}
      disabled={disabled}
      className={cn(authFieldClass, 'text-center tabular-nums', value && 'tracking-[4px]')}
      value={value}
      onChange={(e) => {
        const next = e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH);
        setValue(next);
        onChange(next);
      }}
    />
  );
}
