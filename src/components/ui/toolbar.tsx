import type { ReactNode } from 'react';
import { Input } from '~/components/ui/input';
import { pillActiveClass, pillClass, pillIdleClass } from '~/components/ui/pill';
import { cn } from '~/lib/utils';

export interface ToolbarFilter {
  label: ReactNode;
  value: string;
  count?: number;
}

export function Toolbar({
  search,
  onSearch,
  searchPlaceholder,
  filters,
  active,
  onFilter,
  children,
}: {
  /** Omit search + onSearch to render a toolbar without a search box. */
  search?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  filters: ToolbarFilter[];
  active: string;
  onFilter: (value: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 mb-3 flex-wrap">
      {onSearch ? (
        <Input
          aria-label={searchPlaceholder}
          placeholder={searchPlaceholder}
          value={search ?? ''}
          onChange={(e) => onSearch(e.target.value)}
          className="max-w-xs in-data-app-panel:h-[28px] in-data-app-panel:rounded-[8px] in-data-app-panel:px-[10px] in-data-app-panel:py-0 in-data-app-panel:text-[12px]"
        />
      ) : null}
      <div className="flex items-center gap-[8px]">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={active === f.value}
            onClick={() => onFilter(f.value)}
            className={cn(pillClass, active === f.value ? pillActiveClass : pillIdleClass)}
          >
            {f.label}
            {f.count !== undefined ? (
              <span className="ml-1 tabular-nums opacity-70">{f.count}</span>
            ) : null}
          </button>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-[8px] in-data-app-panel:[&_button[role=combobox]]:h-[28px] in-data-app-panel:[&_button[role=combobox]]:rounded-full in-data-app-panel:[&_button[role=combobox]]:text-[12px]">
        {children}
        {/* The table below puts its filter and display buttons here. */}
        <div id="table-tools" />
      </div>
    </div>
  );
}
