'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import type { Permission, UserMembership } from '@/lib/permissions-shared';

interface MembershipContextValue {
  membership: UserMembership | null;
  loading: boolean;
  isAdmin: boolean;
  can: (permission: Permission) => boolean;
  refresh: () => Promise<void>;
}

const MembershipContext = createContext<MembershipContextValue>({
  membership: null,
  loading: true,
  isAdmin: false,
  can: () => false,
  refresh: async () => {},
});

const ROLE_CACHE_KEY = 'clarity_cached_role';

export function MembershipProvider({ children }: { children: ReactNode }) {
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [cachedIsAdmin, setCachedIsAdmin] = useState<boolean | null>(null);

  // Hydrate cached role synchronously on mount so returning Admin sessions never flash 3->4 icons
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(ROLE_CACHE_KEY);
      if (saved === 'admin') setCachedIsAdmin(true);
      else if (saved === 'staff') setCachedIsAdmin(false);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const fetchMembership = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/me', { cache: 'no-store' });
      if (res.ok) {
        const data: UserMembership = await res.json();
        setMembership(data);
        try {
          sessionStorage.setItem(ROLE_CACHE_KEY, data.role);
        } catch {
          // Ignore storage access errors
        }
      } else {
        setMembership(null);
      }
    } catch {
      setMembership(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembership();
  }, [fetchMembership]);

  const isAdmin = loading
    ? cachedIsAdmin === true
    : membership?.role === 'admin';

  const can = useCallback(
    (permission: Permission): boolean => {
      if (loading) return false;
      // Legacy accounts without an org membership retain access (matches API behavior)
      if (!membership) return true;
      if (membership.role === 'admin') return true;
      return Boolean(membership.permissions?.[permission]);
    },
    [loading, membership]
  );

  return (
    <MembershipContext.Provider
      value={{
        membership,
        loading,
        isAdmin,
        can,
        refresh: fetchMembership,
      }}
    >
      {children}
    </MembershipContext.Provider>
  );
}

export function useMembership() {
  return useContext(MembershipContext);
}
