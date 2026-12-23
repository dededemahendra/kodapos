import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '~/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        // Flat fills, no lift. `default` is the one lime element per view;
        // everything else stays neutral so it never competes with it.
        // Disabled goes grey: half-opacity lime on near-black turns olive.
        default:
          'bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80',
        outline:
          'inset-ring inset-ring-input bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground',
        // The chosen option in a row of toggles, paired with `outline`.
        selected: 'bg-selected text-selected-foreground hover:bg-selected/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-input',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-foreground underline decoration-muted-foreground/60 underline-offset-4 hover:decoration-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

// Inside the app panel controls take the reference's compact pill shape.
const panelText =
  'in-data-app-panel:h-[28px] in-data-app-panel:gap-[6px] in-data-app-panel:rounded-full in-data-app-panel:px-[10px] in-data-app-panel:text-[12px] in-data-app-panel:[&_svg]:size-[14px]';
const panelIcon =
  'in-data-app-panel:size-[28px] in-data-app-panel:rounded-full in-data-app-panel:[&_svg]:size-[14px]';

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size }),
          variant !== 'link' && (size?.startsWith('icon') ? panelIcon : panelText),
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
