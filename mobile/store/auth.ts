import { create } from 'zustand';
import { authService, hooks, type AuthUser } from '@/services/auth';
import { usePlaces } from './places';

/** Decodes the user from the stored access token's payload (display only; the server re-verifies every request). */
function userFromToken(token: string): AuthUser | null {
  try {
    const b = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const j = JSON.parse(globalThis.atob(b + '='.repeat((4 - (b.length % 4)) % 4)));
    return { id: j.sub, email: j.email ?? null };
  } catch { return null; }
}

interface AuthState {
  user: AuthUser | null;
  ready: boolean;
  init: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  /** Resolves true if signed in, false if email confirmation is pending. */
  signUp: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

async function afterSignIn(user: AuthUser, set: (s: Partial<AuthState>) => void) {
  set({ user });
  await authService.claimGuestData().catch(() => {}); // move guest saved places into the account
  await usePlaces.getState().hydrateFromCloud();
}
function localReset() { usePlaces.setState({ saved: [], recent: [] }); } // don't leak one account's cache to the next

export const useAuth = create<AuthState>()((set) => {
  hooks.onExpired = () => { localReset(); set({ user: null }); };
  return {
  user: null, ready: false,
  init: async () => {
    const s = await authService.current();
    set({ user: s ? userFromToken(s.accessToken) : null, ready: true });
  },
  signIn: async (email, password) => { localReset(); await afterSignIn(await authService.signIn(email, password), set); },
  signUp: async (email, password) => {
    const u = await authService.signUp(email, password);
    if (!u) return false;
    await afterSignIn(u, set); return true;
  },
  signOut: async () => { await authService.clear(); localReset(); set({ user: null }); },
  deleteAccount: async () => { await authService.deleteAccount(); await authService.clear(); localReset(); set({ user: null }); },
};
});
