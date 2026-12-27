import { Trans } from '@lingui/react/macro';
import { Check, FileSpreadsheet } from 'lucide-react';

import { timing } from './motion';

const ROWS = [
  ['Es Kopi Susu', '24.000'],
  ['Cappuccino', '32.000'],
  ['Matcha Latte', '34.000'],
  ['Croissant', '28.000'],
];

/** A menu file with every row read in. Drawn for a white card, and plays with it. */
export function ImportSheet() {
  return (
    <div
      aria-hidden="true"
      data-scene
      className="pointer-events-none mt-[28px] overflow-hidden rounded-[10px] border border-black/10 text-[13px]/[18px] tracking-[-0.01em] select-none"
    >
      <p className="flex h-[40px] items-center gap-[8px] bg-black/[0.03] px-[14px] font-medium">
        <FileSpreadsheet className="size-[15px] opacity-60" strokeWidth={1.75} />
        menu.csv
        <span className="ml-auto font-normal opacity-60">
          <Trans>4 item</Trans>
        </span>
      </p>
      {ROWS.map(([name, price], i) => (
        <p
          key={name}
          style={timing(300 + i * 160)}
          className="mk-rise flex h-[38px] items-center gap-[10px] border-t border-black/10 px-[14px]"
        >
          <span className="flex size-[16px] items-center justify-center rounded-full bg-selected-foreground text-white">
            <Check className="size-[10px]" strokeWidth={3.5} />
          </span>
          {name}
          <span className="ml-auto opacity-60">{price}</span>
        </p>
      ))}
    </div>
  );
}
