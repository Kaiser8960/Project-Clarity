'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { FileText, FolderOpen, Network, LogOut, ShieldCheck } from 'lucide-react';
import { motion, MotionConfig, LayoutGroup } from 'framer-motion';
import { MembershipProvider, useMembership } from '@/components/providers/MembershipProvider';
import ClarityLogo from '@/components/ui/ClarityLogo';

const mainNavItems = [
  { href: '/contracts', label: 'Contracts', icon: <FileText size={16} /> },
  { href: '/documents', label: 'Documents', icon: <FolderOpen size={16} /> },
  { href: '/graph', label: 'Knowledge Graph', icon: <Network size={16} /> },
];

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { isAdmin, membership, loading: membershipLoading } = useMembership();

  const handleSignOut = async () => {
    try {
      sessionStorage.removeItem('clarity_cached_role');
    } catch {
      // Ignore storage errors
    }
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  const navItems = isAdmin
    ? [...mainNavItems, { href: '/admin', label: 'Admin', icon: <ShieldCheck size={16} /> }]
    : mainNavItems;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside
        className="sidebar"
        style={{
          width: '220px',
          background: 'var(--sidebar-bg)',
          borderRight: '0.5px solid var(--sidebar-border)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div style={{ padding: '18px 18px 16px', borderBottom: '0.5px solid var(--sidebar-border)' }}>
          <Link href="/contracts" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
            <ClarityLogo variant="dark" size={26} wordmarkSize={22} />
          </Link>
        </div>

        {/* Nav */}
        <LayoutGroup id="desktop-sidebar-nav">
          <nav style={{ flex: 1, padding: '12px 8px' }}>
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: 'var(--radius)',
                    fontSize: '14px',
                    fontWeight: isActive ? 500 : 400,
                    color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-text)',
                    textDecoration: 'none',
                    marginBottom: '2px',
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      layout="position"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: 'var(--radius)',
                        background: 'var(--sidebar-active-bg)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      color: isActive ? 'var(--sidebar-active-text)' : 'var(--sidebar-text-muted)',
                    }}
                  >
                    {item.icon}
                  </span>
                  <span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </LayoutGroup>

        {/* Role, User Email & Sign out */}
        <div style={{ padding: '12px 8px', borderTop: '0.5px solid var(--sidebar-border)' }}>
          {membership && (
            <div style={{ padding: '4px 12px 10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '6px',
                  marginBottom: membership.email ? '3px' : 0,
                }}
              >
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--sidebar-text)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={membership.orgName}
                >
                  {membership.orgName}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: 'rgba(255,255,255,0.08)',
                    color: isAdmin ? '#FFFFFF' : 'var(--sidebar-text)',
                    flexShrink: 0,
                  }}
                >
                  {membership.role}
                </span>
              </div>
              {membership.email && (
                <div
                  style={{
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--sidebar-text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={membership.email}
                >
                  {membership.email}
                </div>
              )}
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="btn-sidebar-ghost"
            style={{ width: '100%', justifyContent: 'flex-start', fontSize: '13px', gap: '8px' }}
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="app-main" style={{ flex: 1, minWidth: 0 }}>
        {/* Slim frosted mobile header (portrait & landscape phones only) */}
        <header className="mobile-top-header">
          <Link href="/contracts" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
            <ClarityLogo variant="light" size={22} wordmarkSize={19} />
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {membership && (
              <span
                style={{
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.4px',
                  padding: '2px 7px',
                  borderRadius: '99px',
                  background: 'var(--bg-surface)',
                  border: '0.5px solid var(--border-strong)',
                  color: 'var(--text-secondary)',
                }}
              >
                {membership.role}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="btn-ghost"
              style={{ padding: '6px', color: 'var(--text-secondary)' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {children}
      </main>

      {/* Floating frosted-glass bottom pill navigation — mobile portrait & landscape */}
      {!membershipLoading && (
        <LayoutGroup id="mobile-bottom-nav">
          <motion.nav
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bottom-nav"
            aria-label="Primary navigation"
          >
            <div className="bottom-nav-pill">
              {navItems.map((item) => {
                const isActive = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`bottom-nav-item ${isActive ? 'active' : ''}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-bottom-active-pill"
                        layout="position"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="bottom-nav-active-bg"
                      />
                    )}
                    <span style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center' }}>
                      {item.icon}
                    </span>
                    <span style={{ position: 'relative', zIndex: 1 }}>
                      {item.label === 'Knowledge Graph' ? 'Graph' : item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.nav>
        </LayoutGroup>
      )}
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <MembershipProvider>
        <AppShell>{children}</AppShell>
      </MembershipProvider>
    </MotionConfig>
  );
}
