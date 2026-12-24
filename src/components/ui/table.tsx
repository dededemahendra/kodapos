import * as React from 'react';

import { cn } from '~/lib/utils';

const Table = React.forwardRef<HTMLTableElement, React.HTMLAttributes<HTMLTableElement>>(
  ({ className, ...props }, ref) => (
    <div className="relative w-full overflow-auto">
      <table
        ref={ref}
        className={cn(
          'w-full caption-bottom text-sm in-data-app-panel:border-separate in-data-app-panel:border-spacing-0 in-data-app-panel:text-[13px]',
          className
        )}
        {...props}
      />
    </div>
  )
);
Table.displayName = 'Table';

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('[&_tr]:border-b in-data-app-panel:[&_tr]:border-b-0', className)}
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    // The empty ::before row keeps the header bar and the first row apart.
    className={cn(
      "[&_tr:last-child]:border-0 in-data-app-panel:before:table-row in-data-app-panel:before:h-[4px] in-data-app-panel:before:content-['']",
      className
    )}
    {...props}
  />
));
TableBody.displayName = 'TableBody';

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
    {...props}
  />
));
TableFooter.displayName = 'TableFooter';

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        'border-b transition-colors hover:bg-accent/40 data-[state=selected]:bg-accent',
        'in-data-app-panel:border-b-0 in-data-app-panel:hover:bg-transparent in-data-app-panel:[&>td:first-child]:rounded-l-[8px] in-data-app-panel:[&>td:last-child]:rounded-r-[8px] in-data-app-panel:hover:[&>td]:bg-row',
        // A lone spanning cell is the empty-table message, not a row to pick.
        'has-[>td[colspan]]:hover:bg-transparent in-data-app-panel:has-[>td[colspan]]:hover:[&>td]:bg-transparent',
        className
      )}
      {...props}
    />
  )
);
TableRow.displayName = 'TableRow';

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      'h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0',
      'in-data-app-panel:h-[36px] in-data-app-panel:bg-row in-data-app-panel:px-[12px] in-data-app-panel:text-[12px] in-data-app-panel:[font-weight:500] in-data-app-panel:first:rounded-l-[8px] in-data-app-panel:first:pl-[16px] in-data-app-panel:last:rounded-r-[8px]',
      className
    )}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      'p-4 align-middle [&:has([role=checkbox])]:pr-0',
      'in-data-app-panel:h-[44px] in-data-app-panel:px-[12px] in-data-app-panel:py-0 in-data-app-panel:first:pl-[16px]',
      className
    )}
    {...props}
  />
));
TableCell.displayName = 'TableCell';

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn('mt-4 text-sm text-muted-foreground', className)} {...props} />
));
TableCaption.displayName = 'TableCaption';

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow };
