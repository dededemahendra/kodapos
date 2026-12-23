import { Trans } from '@lingui/react/macro';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Button } from '~/components/ui/button';
import { Calendar } from '~/components/ui/calendar';
import { fieldButtonClass } from '~/components/ui/field-button';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { fromDateValue, toDateValue } from '~/components/ui/time-value';

export function DateField({
  id,
  value,
  onChange,
}: {
  id?: string;
  /** 'YYYY-MM-DD'; '' when nothing is picked. */
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const date = fromDateValue(value);

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button id={id} type="button" variant="outline" className={fieldButtonClass}>
          <CalendarDays />
          {date ? (
            date.toLocaleDateString('id-ID', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })
          ) : (
            <Trans>Pilih tanggal</Trans>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          {...(date ? { defaultMonth: date } : {})}
          selected={date}
          onSelect={(next) => {
            if (next) {
              onChange(toDateValue(next));
              setOpen(false);
            }
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
