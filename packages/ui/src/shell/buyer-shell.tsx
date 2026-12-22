import type { ReactNode } from 'react';
import { ShellLayout, type ShellNavItem, type ShellUser } from './shell-layout';

export interface BuyerShellProps {
  children: ReactNode;
  navItems: ShellNavItem[];
  user: ShellUser;
  promo?: ReactNode;
}

export function BuyerShell({ children, navItems, user, promo }: BuyerShellProps) {
  return (
    <ShellLayout navItems={navItems} user={user} promo={promo}>
      {children}
    </ShellLayout>
  );
}
