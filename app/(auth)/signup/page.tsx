'use client';

import Link from 'next/link';
import { Building2, KeyRound, ArrowRight } from 'lucide-react';
import ClarityLogo from '@/components/ui/ClarityLogo';

export default function SignupPage() {
  return (
    <div className="animate-fade-in">
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
          <ClarityLogo variant="light" size={32} wordmarkSize={30} />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px' }}>
          Choose how you’d like to get started
        </p>
      </div>

      {/* Chooser Card */}
      <div className="card" style={{ padding: '28px', display: 'grid', gap: '14px' }}>
        <h2 style={{ fontSize: '19px', fontWeight: 600, margin: '0 0 4px 0' }}>
          Create your account
        </h2>

        <Link
          href="/register"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            padding: '16px',
            borderRadius: '10px',
            border: '0.5px solid var(--border-strong)',
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            transition: 'border-color 0.18s ease, background 0.18s ease',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '9px',
              background: 'var(--bg-card)',
              border: '0.5px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: 'var(--accent)',
            }}
          >
            <Building2 size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14.5px', fontWeight: 600, marginBottom: '2px' }}>
              Register a Business
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Create a new organization workspace as Admin and invite your staff.
            </div>
          </div>
          <ArrowRight size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        </Link>

        <Link
          href="/join"
          style={{
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            padding: '16px',
            borderRadius: '10px',
            border: '0.5px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            transition: 'border-color 0.18s ease, background 0.18s ease',
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '9px',
              background: 'var(--bg-surface)',
              border: '0.5px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#D97706',
            }}
          >
            <KeyRound size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '14.5px', fontWeight: 600, marginBottom: '2px' }}>
              Join with Invite Code
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              Join an existing organization as Staff using your Admin’s invite code.
            </div>
          </div>
          <ArrowRight size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        </Link>

        <div
          style={{
            textAlign: 'center',
            marginTop: '6px',
            paddingTop: '14px',
            borderTop: '0.5px solid var(--border)',
            fontSize: '13px',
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
