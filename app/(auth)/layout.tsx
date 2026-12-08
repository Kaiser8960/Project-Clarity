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
        backgroundColor: '#F6F6F6',
        backgroundImage: 'radial-gradient(rgba(20, 20, 20, 0.08) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        padding: '68px 20px 36px',
        overflow: 'hidden',
      }}
    >
      {/* Soft radial fade over dot grid so the center card pops cleanly */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 68% 60% at 50% 45%, rgba(255, 255, 255, 0.72) 0%, rgba(246, 246, 246, 0.35) 60%, rgba(246, 246, 246, 0.92) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Back to Home link across all auth pages */}
      <Link
        href="/"
        className="btn-ghost"
        style={{
          position: 'absolute',
          top: '20px',
          left: '24px',
          zIndex: 2,
          textDecoration: 'none',
          fontSize: '13px',
          gap: '6px',
          color: 'var(--text-secondary)',
          background: 'rgba(255, 255, 255, 0.78)',
          border: '0.5px solid var(--border)',
          borderRadius: '8px',
          padding: '6px 12px',
          backdropFilter: 'blur(8px)',
        }}
      >
        <ArrowLeft size={14} />
        Back to Home
      </Link>

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '444px' }}>
        {children}
      </div>
    </div>
  );
}
