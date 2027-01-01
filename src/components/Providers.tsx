'use client';

import { SessionProvider } from 'next-auth/react';
import { CampusToaster } from './CampusToaster';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <CampusToaster />
    </SessionProvider>
  );
}
