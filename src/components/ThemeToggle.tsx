'use client';

import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('hablacampus-theme', next ? 'dark' : 'light');
    setDark(next);
  }

  return (
    <button className="btn btn-ghost" type="button" onClick={toggle} aria-label="Cambiar tema">
      {dark ? 'Claro' : 'Oscuro'}
    </button>
  );
}
