import type { User } from '@prisma/client';

export function membershipActive(user: Pick<User, 'role' | 'active'>) {
  return user.role === 'ADMIN' || user.active;
}

export function accountActive(user: Pick<User, 'role' | 'active'>) {
  return membershipActive(user);
}

export function canAccessCourse(user: Pick<User, 'role' | 'active'>) {
  return membershipActive(user);
}

export function membershipLabel(active: boolean) {
  return active ? 'Membresía activa' : 'Membresía inactiva';
}
