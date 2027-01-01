'use client';

import { useEffect, useState } from 'react';
import { Toaster } from 'sileo';
import 'sileo/styles.css';

export function CampusToaster() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const sync = () => setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return (
    <Toaster
      theme={theme}
      position="bottom-center"
      offset={18}
      options={{ fill: theme === 'dark' ? '#182128' : '#fffaf3', roundness: 18 }}
    />
  );
}
