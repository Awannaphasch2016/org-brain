// C-005: Auth.js configuration (Node.js runtime only; never imported by middleware).
// Google is registered only when AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET are set; the demo
// provider only when demoSignInEnabled() (never when VERCEL_ENV=production).
// The JWT holds the email and signedInAt (database clock, set once at sign-in, never refreshed).
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import { getRepository } from './lib/server/repository.js';
import { demoSignInEnabled, googleSignInEnabled } from './lib/domain/environment.js';
import { signInAllowed, googleProfileAllowed } from './lib/domain/session.js';
import { normaliseEmail } from './lib/domain/validation.js';

const DENIED = '/signin?error=denied';

export async function activeAccountForSignIn(email) {
  if (!email) return null;
  const repo = await getRepository();
  const account = await repo.findAccountForSignIn(email);
  return signInAllowed(account) ? account : null;
}

function providers(env) {
  const list = [];
  if (googleSignInEnabled(env)) {
    list.push(Google({ clientId: env.AUTH_GOOGLE_ID, clientSecret: env.AUTH_GOOGLE_SECRET }));
  }
  if (demoSignInEnabled(env)) {
    list.push(Credentials({
      id: 'demo',
      name: 'Demo identities',
      credentials: { email: { label: 'Email', type: 'email' } },
      async authorize(credentials) {
        const email = normaliseEmail(credentials?.email);
        const account = await activeAccountForSignIn(email);
        if (!account) return null; // "You do not have access", no session (FR-003)
        return { id: String(account.id), email, signedInAt: account.signedInAt };
      },
    }));
  }
  return list;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: providers(process.env),
  session: { strategy: 'jwt' }, // Auth.js default expiry (30 days) is the product's (FR-005, OI-007)
  pages: { signIn: '/signin', error: '/signin' },
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider === 'google') {
        if (!googleProfileAllowed(profile)) return DENIED;
        const email = normaliseEmail(profile.email);
        const match = await activeAccountForSignIn(email);
        if (!match) return DENIED;
        user.email = email;
        user.signedInAt = match.signedInAt;
        return true;
      }
      return account?.provider === 'demo' && Boolean(user?.signedInAt);
    },
    async jwt({ token, user, account }) {
      if (account && user) {
        token.email = normaliseEmail(user.email);
        token.signedInAt = user.signedInAt;
        if (!token.signedInAt) {
          const match = await activeAccountForSignIn(token.email);
          token.signedInAt = match?.signedInAt ?? null;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user = { email: token.email };
      session.signedInAt = token.signedInAt ?? null;
      return session;
    },
  },
});
