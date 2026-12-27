import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { pressClass } from '~/components/ui/press';
import { cn } from '~/lib/utils';

const buttonVariants = cva(
  `${pressClass} inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0`,
  {
    variants: {
      variant: {
        // Flat fills, no lift. `default` is the one indigo element per view;
        // everything else stays neutral so it never competes with it.
        // Disabled goes grey so it never reads as the live action.
        default:
          'bg-primary text-primary-foreground focus-visible:ring-offset-1 hover:bg-primary/90 active:bg-primary/80 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80',
        outline:
          'inset-ring inset-ring-input focus-visible:ring-0 focus-visible:inset-ring-ring bg-transparent text-foreground hover:bg-accent hover:text-accent-foreground',
        // The chosen option in a row of toggles, paired with `outline`.
        selected: 'bg-selected text-selected-foreground hover:bg-selected/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-foreground/20',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'active:scale-100 text-foreground underline decoration-muted-foreground/60 underline-offset-4 hover:decoration-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-full px-3',
        lg: 'h-11 rounded-full px-8',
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

// In the desktop app controls take the reference's compact pill shape.
const panelText =
  'compact:h-[28px] compact:gap-[6px] compact:rounded-full compact:px-[10px] compact:text-[12px] compact:[&_svg]:size-[14px]';
const panelIcon = 'compact:size-[28px] compact:rounded-full compact:[&_svg]:size-[14px]';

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
