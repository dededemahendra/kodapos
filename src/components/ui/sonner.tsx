import type * as React from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

// App-wide toast surface, mounted once in the POS layout. Surface colors map to
// our CSS tokens so toasts match popovers and borders everywhere.
export function Toaster({ style, ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          ...style,
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
