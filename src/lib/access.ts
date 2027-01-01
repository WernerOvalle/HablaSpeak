import type { User } from '@prisma/client';

export function accountActive(user: Pick<User, 'role' | 'active'>) {
  return user.active || user.role === 'ADMIN';
}

export function canAccessCourse(user: Pick<User, 'role' | 'active'>) {
  return accountActive(user);
}
