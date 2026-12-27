import { Trans, useLingui } from '@lingui/react/macro';
import { Check, ChevronDown } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '~/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover';
import { matchesSearch } from '~/components/ui/search-match';
import { cn } from '~/lib/utils';

/** A dropdown for lists too long to scan: type to narrow it down. */
export function SearchSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  'aria-label': ariaLabel,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  'aria-label'?: string;
}) {
  const { t } = useLingui();
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  return (
    // Modal, so the list still scrolls when it sits on top of a dialog.
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          className="flex h-10 w-full items-center justify-between gap-2 rounded-[8px] border border-input bg-foreground/[0.04] px-3 text-left text-sm focus:outline-none focus-visible:border-ring compact:h-[28px] compact:px-[10px] compact:text-[13px]"
        >
          <span className={cn('truncate', !selected && 'text-muted-foreground')}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown className="size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
        <Command
          filter={(_, search, words) => (matchesSearch(words?.join(' ') ?? '', search) ? 1 : 0)}
        >
          <CommandInput
            placeholder={t`Cari…`}
            className="h-8 py-1 text-[13px]"
            // A new search starts from the top, or the best match can be scrolled past.
            onValueChange={() => requestAnimationFrame(() => list.current?.scrollTo({ top: 0 }))}
          />
          <CommandList ref={list} className="max-h-56 p-1">
            <CommandEmpty>
              <Trans>Tidak ada yang cocok.</Trans>
            </CommandEmpty>
            {options.map((o) => (
              <CommandItem
                key={o.value}
                value={o.value}
                keywords={[o.label]}
                className="h-[28px] text-[13px]"
                onSelect={() => {
                  onValueChange(o.value);
                  setOpen(false);
                }}
              >
                <span className="truncate">{o.label}</span>
                {o.value === value ? <Check className="ml-auto" /> : null}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
