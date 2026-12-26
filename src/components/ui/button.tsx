import { Slot } from '@radix-ui/react-slot';
import { clsx } from 'clsx';
import type { ComponentProps } from 'react';
export function Button({
  className,
  variant = 'primary',
  asChild = false,
  ...props
}: ComponentProps<'button'> & { variant?: 'primary' | 'secondary' | 'ghost'; asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={clsx('button', `button-${variant}`, className)} {...props} />;
}
