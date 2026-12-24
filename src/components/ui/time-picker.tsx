import { Trans, useLingui } from '@lingui/react/macro';
import { Clock } from 'lucide-react';
import { useState } from 'react';
import { Button } from '~/components/ui/button';
import { fieldButtonClass } from '~/components/ui/field-button';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { HOURS, minuteOptions, withPart } from '~/components/ui/time-value';
import { cn } from '~/lib/utils';

export function TimePicker({
  id,
  value,
  onChange,
  disabled,
  className,
  'aria-label': ariaLabel,
}: {
  id?: string;
  /** 'HH:MM', 24 hour; '' when nothing is picked. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  'aria-label'?: string | undefined;
}) {
  const { t } = useLingui();
  const [open, setOpen] = useState(false);
  const [hour, minute] = value.split(':');

  return (
    // Modal, so the columns still scroll when it sits on top of a dialog.
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label={ariaLabel}
          className={cn(fieldButtonClass, 'tabular-nums', className)}
        >
          <Clock />
          {value || <Trans>Pilih waktu</Trans>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-auto gap-1 p-1">
        <Column
          label={t`Jam`}
          options={HOURS}
          selected={hour}
          // With nothing picked, open around now rather than at midnight.
          startAt={hour ?? HOURS[new Date().getHours()]}
          onPick={(picked) => onChange(withPart(value, 'hour', picked))}
        />
        <Column
          label={t`Menit`}
          options={minuteOptions(value)}
          selected={minute}
          startAt={minute}
          onPick={(picked) => {
            onChange(withPart(value, 'minute', picked));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

// A stable function, so picking does not scroll the column again.
const centre = (el: HTMLButtonElement | null) => el?.scrollIntoView({ block: 'center' });

function Column({
  label,
  options,
  selected,
  startAt,
  onPick,
}: {
  label: string;
  options: string[];
  selected: string | undefined;
  /** The option scrolled into view when the column opens. */
  startAt: string | undefined;
  onPick: (value: string) => void;
}) {
  return (
    <fieldset
      aria-label={label}
      className="flex h-48 w-11 flex-col gap-0.5 overflow-y-auto [scrollbar-width:none]"
    >
      {options.map((option) => (
        <Button
          key={option}
          ref={option === startAt ? centre : undefined}
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={option === selected}
          onClick={() => onPick(option)}
          className={cn(
            'h-6 shrink-0 rounded-full px-0 text-xs tabular-nums compact:h-[24px] compact:px-0 compact:text-[12px]',
            option === selected &&
              'bg-selected text-selected-foreground hover:bg-selected hover:text-selected-foreground'
          )}
        >
          {option}
        </Button>
      ))}
    </fieldset>
  );
}
