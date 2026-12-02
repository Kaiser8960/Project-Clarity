'use client';

import Link from 'next/link';
import { Lock, ArrowLeft } from 'lucide-react';

interface AccessRestrictedProps {
  title?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

export function AccessRestricted({
  title = 'Access Restricted',
  description = 'You do not have permission to view this resource. Contact your organization admin if you need access.',
  backHref = '/contracts',
  backLabel = 'Back to Contracts',
}: AccessRestrictedProps) {
  return (
    <div
      className="animate-page-enter"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 64px)',
        padding: '32px 20px',
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: '420px',
          width: '100%',
          textAlign: 'center',
          padding: '36px 28px',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'var(--bg-surface)',
            border: '0.5px solid var(--border-strong)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            color: 'var(--text-secondary)',
          }}
        >
          <Lock size={20} />
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '22px',
            fontWeight: 700,
            margin: '0 0 8px 0',
            color: 'var(--text-primary)',
          }}
        >
          {title}
        </h2>
        <p
          style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            margin: '0 0 24px 0',
          }}
        >
          {description}
        </p>
        <Link
          href={backHref}
          className="btn-secondary"
          style={{ textDecoration: 'none', display: 'inline-flex' }}
        >
          <ArrowLeft size={14} />
          {backLabel}
        </Link>
      </div>
    </div>
  );
}

interface RestrictedNoticeCardProps {
  title: string;
  description: string;
}

export function RestrictedNoticeCard({ title, description }: RestrictedNoticeCardProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        padding: '20px 24px',
        border: '1px dashed var(--border-strong)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--bg-surface)',
        color: 'var(--text-secondary)',
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          background: 'var(--bg-card)',
          border: '0.5px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: 'var(--text-muted)',
        }}
      >
        <Lock size={16} />
      </div>
      <div>
        <div style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '2px' }}>
          {title}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
          {description}
        </div>
      </div>
    </div>
  );
}
