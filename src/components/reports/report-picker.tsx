import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { Link, useLocation } from '@tanstack/react-router';
import { Check, ChevronDown } from 'lucide-react';
import { Button } from '~/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu';
import { REPORT_TABS } from './report-tabs';
import type { ReportSearch } from './use-report-range';

const GROUPS = [
  { key: 'sales', label: msg`Penjualan` },
  { key: 'money', label: msg`Keuangan` },
] as const;

/** One button that names the open report and lists the rest, in two groups. */
export function ReportPicker() {
  const { t } = useLingui();
  const path = useLocation().pathname;
  const current = REPORT_TABS.find((r) => r.to === path) ?? REPORT_TABS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          {t(current.label)}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        {GROUPS.map((group, i) => (
          <div key={group.key}>
            {i > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
              {t(group.label)}
            </DropdownMenuLabel>
            {REPORT_TABS.filter((r) => r.group === group.key).map((report) => (
              <DropdownMenuItem key={report.to} asChild>
                {/* validateSearch guarantees prev is already a valid ReportSearch. */}
                <Link to={report.to} search={(prev) => prev as ReportSearch}>
                  {t(report.label)}
                  {report.to === current.to ? <Check className="ml-auto" /> : null}
                </Link>
              </DropdownMenuItem>
            ))}
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
