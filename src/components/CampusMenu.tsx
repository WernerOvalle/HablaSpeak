'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { ThemeToggle } from './ThemeToggle';

export type MenuItem = {
  href?: string;
  label: string;
  onClick?: () => void;
  accent?: boolean;
};

export function CampusMenu({ items, label }: { items: MenuItem[]; label: string }) {
  const pathname = usePathname();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="mobile-menu">
      <button
        className={open ? 'menu-toggle open' : 'menu-toggle'}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => setOpen((current) => !current)}
      >
        <span />
        <span />
        <span />
      </button>
      {mounted && open ? createPortal(
        <>
          <button className="menu-backdrop" type="button" aria-label="Cerrar menú" onClick={() => setOpen(false)} />
          <nav id={menuId} className="menu-drawer" aria-label={label}>
            <div className="menu-drawer-top">
              <strong>Menú</strong>
              <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>Cerrar</button>
            </div>
            {items.map((item) => (
              item.href ? (
                <Link
                  key={item.label}
                  href={item.href}
                  className={item.accent ? 'btn btn-accent' : pathname === item.href ? 'btn btn-primary' : 'btn btn-ghost'}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    item.onClick?.();
                  }}
                >
                  {item.label}
                </button>
              )
            ))}
            <ThemeToggle />
          </nav>
        </>,
        document.body
      ) : null}
    </div>
  );
}
