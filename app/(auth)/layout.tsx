import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        minHeight: '100vh',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-surface)',
        padding: '64px 20px 32px',
      }}
    >
      {/* Back to Home link across all auth pages */}
      <Link
        href="/"
        className="btn-ghost"
        style={{
          position: 'absolute',
          top: '20px',
          left: '24px',
          textDecoration: 'none',
          fontSize: '13px',
          gap: '6px',
          color: 'var(--text-secondary)',
        }}
      >
        <ArrowLeft size={14} />
        Back to Home
      </Link>

      <div style={{ position: 'relative', width: '100%', maxWidth: '420px' }}>
        {children}
      </div>
    </div>
  );
}
