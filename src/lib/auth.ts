import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from './prisma';
import { verifyPassword } from './password';
import { writeAudit } from './audit';

const MAX_FAILURES = 8;
const LOCK_MS = 15 * 60 * 1000;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
          return null;
        }

        const valid = verifyPassword(password, user.hashedPassword);
        if (valid && !user.active && user.role !== 'ADMIN') {
          throw new Error('MEMBERSHIP_INACTIVE');
        }
        if (!valid) {
          const failedLogins = user.failedLogins + 1;
          await prisma.user.update({
            where: { id: user.id },
            data: {
              failedLogins,
              lockedUntil: failedLogins >= MAX_FAILURES ? new Date(Date.now() + LOCK_MS) : null,
            },
          });
          await writeAudit('login.failed', email, user.id);
          return null;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const sameDay = user.lastSeenAt.toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10);
        const continued = user.lastSeenAt.toISOString().slice(0, 10) === yesterday.toISOString().slice(0, 10);

        await prisma.user.update({
          where: { id: user.id },
          data: {
            failedLogins: 0,
            lockedUntil: null,
            lastSeenAt: new Date(),
            streakCurrent: sameDay ? user.streakCurrent : continued ? user.streakCurrent + 1 : 1,
          },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          membership: user.membership,
        };
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 60 * 60 * 8 },
  pages: { signIn: '/login' },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.membership = user.membership;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id || '';
        session.user.role = token.role;
        session.user.membership = token.membership;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
