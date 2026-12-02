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

export function MembershipProvider({ children }: { children: ReactNode }) {
  const [membership, setMembership] = useState<UserMembership | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMembership = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/me', { cache: 'no-store' });
      if (res.ok) {
        const data: UserMembership = await res.json();
        setMembership(data);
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

  const isAdmin = membership?.role === 'admin';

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
