import type { Membership, User } from '@prisma/client';

const RANK: Record<Membership, number> = {
  TRIAL: 0,
  VIP: 1,
  SILVER: 2,
  GOLD: 3,
};

export function membershipActive(user: Pick<User, 'membership' | 'membershipEndsAt' | 'role' | 'active'>) {
  if (!user.active) return false;
  if (user.role === 'ADMIN') return true;
  if (!user.membershipEndsAt) return user.membership === 'TRIAL';
  return user.membershipEndsAt.getTime() > Date.now();
}

export function canAccessMembership(
  user: Pick<User, 'membership' | 'membershipEndsAt' | 'role' | 'active'>,
  required: Membership
) {
  if (user.role === 'ADMIN') return true;
  if (!membershipActive(user)) return false;
  return RANK[user.membership] >= RANK[required];
}

export function membershipLabel(membership: Membership) {
  if (membership === 'TRIAL') return 'Prueba 7 días';
  if (membership === 'VIP') return 'VIP · 3 meses';
  if (membership === 'SILVER') return 'Silver · 6 meses';
  return 'Gold · 11 meses';
}
