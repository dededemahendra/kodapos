import { useLingui } from '@lingui/react/macro';
import { MoreHorizontal } from 'lucide-react';
import { Fragment, type ReactNode, useState } from 'react';
import { Button } from '~/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { actionForKey, shortcutLabel } from '~/components/ui/row-action-keys';
import { toast } from '~/lib/toast';

export interface RowAction {
  label: ReactNode;
  onSelect?: () => void;
  /** Text this action puts on the clipboard. */
  copy?: string;
  /** Key that runs the action while the menu is open, e.g. 'E' or 'Backspace'. */
  shortcut?: string;
  icon?: ReactNode;
  destructive?: boolean;
  separatorBefore?: boolean;
}

export function RowActions({
  items,
  label,
}: {
  items: RowAction[];
  /** Accessible label for the trigger, e.g. t`Aksi baris`. */
  label: string;
}) {
  const { t } = useLingui();
  const [open, setOpen] = useState(false);

  async function run(item: RowAction) {
    if (item.copy !== undefined) {
      try {
        await navigator.clipboard.writeText(item.copy);
        toast.success(t`Disalin`, { description: item.copy });
      } catch {
        toast.error(t`Tidak bisa menyalin.`);
      }
    }
    item.onSelect?.();
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-[10rem]"
        onKeyDown={(e) => {
          const item = actionForKey(items, e);
          if (!item) return;
          // Stops the menu's own type-to-find from also handling the key.
          e.preventDefault();
          setOpen(false);
          void run(item);
        }}
      >
        {items.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: action list is static per render
          <Fragment key={i}>
            {item.separatorBefore ? <DropdownMenuSeparator /> : null}
            <DropdownMenuItem
              variant={item.destructive ? 'destructive' : 'default'}
              onSelect={() => void run(item)}
            >
              {item.icon}
              {item.label}
              {item.shortcut ? (
                <DropdownMenuShortcut>{shortcutLabel(item.shortcut)}</DropdownMenuShortcut>
              ) : null}
            </DropdownMenuItem>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
