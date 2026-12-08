'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Building2, KeyRound, ArrowRight } from 'lucide-react';
import ClarityLogo from '@/components/ui/ClarityLogo';

interface OptionItem {
  id: string;
  href: string;
  badge: string;
  title: string;
  description: string;
  accent: 'dark' | 'amber';
  icon: typeof Building2;
}

const OPTIONS: OptionItem[] = [
  {
    id: 'register',
    href: '/register',
    badge: 'ADMIN',
    title: 'Register a Business',
    description: 'Create a new organization workspace as Admin and invite your staff.',
    accent: 'dark',
    icon: Building2,
  },
  {
    id: 'join',
    href: '/join',
    badge: 'STAFF',
    title: 'Join with Invite Code',
    description: 'Join an existing organization using the invite code shared by your Admin.',
    accent: 'amber',
    icon: KeyRound,
  },
];

export default function SignupPage() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
          <ClarityLogo variant="light" size={34} wordmarkSize={30} />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px', marginBottom: 0 }}>
          Choose how you’d like to get started
        </p>
      </div>

      {/* Clean Shadow-Only Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 10px 32px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03)',
          padding: '28px',
          display: 'grid',
          gap: '14px',
        }}
      >
          <div style={{ marginBottom: '2px' }}>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '24px',
                fontWeight: 700,
                letterSpacing: '-0.4px',
                margin: '0 0 4px 0',
                color: 'var(--text-primary)',
              }}
            >
              Create your account
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
              Select your role to set up your workspace.
            </p>
          </div>

          {OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isHovered = hoveredId === opt.id;
            const isAmber = opt.accent === 'amber';

            return (
              <Link
                key={opt.id}
                href={opt.href}
                onMouseEnter={() => setHoveredId(opt.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{ textDecoration: 'none', display: 'block' }}
              >
                <motion.div
                  animate={{ y: isHovered ? -2 : 0 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '16px 18px',
                    borderRadius: '11px',
                    border: `0.5px solid ${
                      isHovered
                        ? isAmber
                          ? 'rgba(217, 119, 6, 0.55)'
                          : 'var(--accent)'
                        : 'var(--border-strong)'
                    }`,
                    background: isHovered
                      ? isAmber
                        ? 'rgba(217, 119, 6, 0.035)'
                        : '#FAFAFA'
                      : '#FFFFFF',
                    boxShadow: isHovered
                      ? '0 10px 24px rgba(0, 0, 0, 0.07)'
                      : '0 1px 2px rgba(0, 0, 0, 0.02)',
                    color: 'var(--text-primary)',
                    transition: 'border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease',
                  }}
                >
                  {/* Icon badge */}
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      background: isHovered
                        ? isAmber
                          ? '#D97706'
                          : '#141414'
                        : isAmber
                          ? 'rgba(217, 119, 6, 0.10)'
                          : 'var(--bg-surface)',
                      border: `0.5px solid ${
                        isHovered
                          ? 'transparent'
                          : isAmber
                            ? 'rgba(217, 119, 6, 0.25)'
                            : 'var(--border)'
                      }`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: isHovered ? '#FFFFFF' : isAmber ? '#D97706' : 'var(--accent)',
                      transition: 'background 0.2s ease, color 0.2s ease, border-color 0.2s ease',
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {opt.title}
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontFamily: 'var(--font-mono)',
                          letterSpacing: '0.5px',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          background: isAmber ? 'rgba(217, 119, 6, 0.10)' : 'var(--bg-surface)',
                          color: isAmber ? 'var(--risk-medium-text)' : 'var(--text-secondary)',
                          border: `0.5px solid ${isAmber ? 'rgba(217, 119, 6, 0.22)' : 'var(--border)'}`,
                        }}
                      >
                        {opt.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      {opt.description}
                    </div>
                  </div>

                  {/* Gliding arrow */}
                  <motion.span
                    animate={{ x: isHovered ? 4 : 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexShrink: 0,
                      color: isHovered ? (isAmber ? '#D97706' : 'var(--accent)') : 'var(--text-muted)',
                      transition: 'color 0.2s ease',
                    }}
                  >
                    <ArrowRight size={16} />
                  </motion.span>
                </motion.div>
              </Link>
            );
          })}

          <div
            style={{
              textAlign: 'center',
              marginTop: '4px',
              paddingTop: '14px',
              borderTop: '0.5px solid var(--border)',
              fontSize: '13.5px',
              color: 'var(--text-secondary)',
            }}
          >
            Already have an account?{' '}
            <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
              Sign in
            </Link>
          </div>
      </div>
    </div>
  );
}
