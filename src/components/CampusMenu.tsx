'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ThemeToggle } from './ThemeToggle';

export type MenuItem = {
  href?: string;
  label: string;
  onClick?: () => void;
  accent?: boolean;
  group?: string;
};

export function CampusMenu({
  items,
  label,
  greeting,
}: {
  items: MenuItem[];
  label: string;
  greeting?: string;
}) {
  const pathname = usePathname();
  const menuId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (open) {
      setVisible(true);
      return;
    }
    setEntered(false);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setVisible(false), reduce ? 0 : 360);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!visible || !open) return;
    const frame = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, [visible, open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const groups: { name: string; items: MenuItem[] }[] = [];
  for (const item of items) {
    const name = item.group || '';
    const current = groups[groups.length - 1];
    if (!current || current.name !== name) groups.push({ name, items: [item] });
    else current.items.push(item);
  }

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
        <span className="menu-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
      {mounted && visible ? createPortal(
        <>
          <button
            className={entered ? 'menu-backdrop open' : 'menu-backdrop'}
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
          />
          <nav
            id={menuId}
            className={entered ? 'menu-drawer open' : 'menu-drawer'}
            aria-label={label}
            aria-hidden={!open}
          >
            <div className="menu-drawer-top">
              <div>
                <strong className="display">HablaCampus</strong>
                {greeting ? <p className="muted">{greeting}</p> : <p className="muted">Menú del campus</p>}
              </div>
              <button ref={closeRef} className="menu-close" type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú">
                <span />
                <span />
              </button>
            </div>
            <div className="menu-drawer-links">
              {groups.map((group) => (
                <section key={group.name || group.items[0]?.label} className="menu-group">
                  {group.name ? <p className="menu-group-label">{group.name}</p> : null}
                  {group.items.map((item) => (
                    item.href ? (
                      <Link
                        key={item.label}
                        href={item.href}
                        className={item.accent ? 'menu-link accent' : (item.href === '/app' || item.href === '/admin' ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)) ? 'menu-link active' : 'menu-link'}
                        aria-current={(item.href === '/app' || item.href === '/admin' ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)) ? 'page' : undefined}
                        onClick={() => setOpen(false)}
                      >
                        <span>{item.label}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    ) : (
                      <button
                        key={item.label}
                        className="menu-link"
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          item.onClick?.();
                        }}
                      >
                        <span>{item.label}</span>
                        <span aria-hidden="true">→</span>
                      </button>
                    )
                  ))}
                </section>
              ))}
            </div>
            <div className="menu-drawer-foot">
              <span>Apariencia</span>
              <ThemeToggle />
            </div>
          </nav>
        </>,
        document.body
      ) : null}
    </div>
  );
}
