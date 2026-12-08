'use client';

import ClarityLogo from '@/components/ui/ClarityLogo';
import { WifiOff, RefreshCw } from 'lucide-react';

export default function OfflinePage() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'var(--bg-surface)',
        textAlign: 'center',
      }}
    >
      <div style={{ marginBottom: '24px' }}>
        <ClarityLogo variant="light" size={32} wordmarkSize={28} />
      </div>

      <div
        style={{
          maxWidth: '380px',
          width: '100%',
          background: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 10px 32px rgba(0, 0, 0, 0.06)',
          padding: '32px 24px',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '11px',
            background: 'var(--bg-surface)',
            border: '0.5px solid var(--border)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-secondary)',
            marginBottom: '16px',
          }}
        >
          <WifiOff size={20} />
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '22px',
            fontWeight: 700,
            margin: '0 0 8px 0',
          }}
        >
          You’re offline
        </h1>
        <p
          style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            margin: '0 0 22px 0',
          }}
        >
          Clarity needs an internet connection to load your contracts and run AI analysis.
        </p>

        <button
          type="button"
          className="btn-primary"
          onClick={() => window.location.reload()}
          style={{ width: '100%', justifyContent: 'center', gap: '8px' }}
        >
          <RefreshCw size={14} />
          Try again
        </button>
      </div>
    </div>
  );
}
