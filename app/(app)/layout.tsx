'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { FileText, FolderOpen, Network, LogOut, ShieldCheck } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import { MembershipProvider, useMembership } from '@/components/providers/MembershipProvider';

const mainNavItems = [
  { href: '/contracts', label: 'Contracts', icon: <FileText size={16} /> },
  { href: '/documents', label: 'Documents', icon: <FolderOpen size={16} /> },
  { href: '/graph', label: 'Knowledge Graph', icon: <Network size={16} /> },
];

function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { isAdmin, membership } = useMembership();

  const handleSignOut = async () => {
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
        <div style={{ padding: '20px 20px 16px', borderBottom: '0.5px solid var(--sidebar-border)' }}>
          <Link href="/contracts" style={{ textDecoration: 'none' }}>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--sidebar-logo-accent)', margin: 0, letterSpacing: '-0.5px' }}>
              Clarity
            </h1>
          </Link>
        </div>

        {/* Nav */}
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
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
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
      <main style={{ flex: 1, minWidth: 0 }}>{children}</main>

      {/* Bottom navigation — mobile only */}
      <nav className="bottom-nav">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            >
              <span style={{ display: 'flex', alignItems: 'center' }}>{item.icon}</span>
              {item.label === 'Knowledge Graph' ? 'Graph' : item.label}
            </Link>
          );
        })}
      </nav>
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
