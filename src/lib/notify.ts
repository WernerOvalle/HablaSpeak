'use client';

import { sileo } from 'sileo';

function toastFill() {
  return document.documentElement.classList.contains('dark') ? '#182128' : '#fffaf3';
}

const styles = {
  title: 'campus-toast-title',
  description: 'campus-toast-description',
};

export function notifyOk(title: string, description?: string) {
  sileo.success({ title, description, fill: toastFill(), styles, duration: 4200 });
}

export function notifyError(title: string, description?: string) {
  sileo.error({ title, description, fill: toastFill(), styles, duration: 5200 });
}

export function notifyInfo(title: string, description?: string) {
  sileo.info({ title, description, fill: toastFill(), styles, duration: 4200 });
}
