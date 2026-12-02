'use client';

import type { CSSProperties } from 'react';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  dark?: boolean;
  style?: CSSProperties;
}

export function Skeleton({
  width = '100%',
  height = 16,
  radius = 6,
  dark = false,
  style,
}: SkeletonProps) {
  return (
    <div
      className={dark ? 'skeleton-dark' : 'skeleton'}
      style={{
        width,
        height,
        borderRadius: radius,
        flexShrink: 0,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

export function SkeletonStatCards({ count = 3 }: { count?: number }) {
  return (
    <div
      className="card-stat-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '28px',
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div className="card-stat" key={i}>
          <Skeleton width="52%" height={11} style={{ marginBottom: '12px' }} />
          <Skeleton width="34%" height={30} radius={6} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonContractList({ rows = 5 }: { rows?: number }) {
  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="card"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 16px',
            pointerEvents: 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
            <Skeleton width={40} height={40} radius={8} />
            <div style={{ flex: 1, maxWidth: '380px' }}>
              <Skeleton width="68%" height={15} style={{ marginBottom: '8px' }} />
              <div style={{ display: 'flex', gap: '12px' }}>
                <Skeleton width={72} height={11} />
                <Skeleton width={56} height={11} />
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Skeleton width={88} height={24} radius={99} />
            <Skeleton width={26} height={26} radius={6} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonDocumentTable({ rows = 5 }: { rows?: number }) {
  return (
    <div style={{ padding: '4px 0' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2.2fr 1fr 0.9fr 1fr 1fr 0.8fr',
          gap: '16px',
          padding: '12px 16px',
          borderBottom: '0.5px solid var(--border)',
        }}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} width="65%" height={11} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'grid',
            gridTemplateColumns: '2.2fr 1fr 0.9fr 1fr 1fr 0.8fr',
            gap: '16px',
            alignItems: 'center',
            padding: '14px 16px',
            borderBottom: i === rows - 1 ? 'none' : '0.5px solid var(--border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Skeleton width={18} height={18} radius={4} />
            <div style={{ flex: 1 }}>
              <Skeleton width="76%" height={14} style={{ marginBottom: '6px' }} />
              <Skeleton width="44%" height={10} />
            </div>
          </div>
          <Skeleton width={76} height={22} radius={4} />
          <Skeleton width={64} height={20} radius={4} />
          <Skeleton width={80} height={13} />
          <Skeleton width={84} height={24} radius={99} />
          <Skeleton width={32} height={24} radius={4} />
        </div>
      ))}
    </div>
  );
}

export function SkeletonContractViewer() {
  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 64px)', overflow: 'hidden' }}>
      {/* Left sidebar skeleton */}
      <div
        className="contract-viewer-desktop"
        style={{
          width: '260px',
          borderRight: '0.5px solid var(--border)',
          background: 'var(--bg-surface)',
          padding: '16px',
          flexShrink: 0,
        }}
      >
        <Skeleton width={100} height={13} style={{ marginBottom: '24px' }} />
        <Skeleton width={110} height={11} style={{ marginBottom: '14px' }} />
        <div style={{ display: 'grid', gap: '10px', marginBottom: '28px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} width="100%" height={28} radius={99} />
          ))}
        </div>
        <Skeleton width={120} height={11} style={{ marginBottom: '12px' }} />
        <div style={{ display: 'grid', gap: '8px' }}>
          <Skeleton width="100%" height={40} radius={8} />
          <Skeleton width="100%" height={40} radius={8} />
        </div>
      </div>

      {/* Center contract text skeleton */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '0.5px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Skeleton width={220} height={18} />
          <Skeleton width={104} height={34} radius={8} />
        </div>
        <div style={{ padding: '32px 40px', display: 'grid', gap: '14px' }}>
          <Skeleton width="42%" height={20} style={{ marginBottom: '8px' }} />
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton
              key={i}
              width={i % 4 === 3 ? '72%' : i % 3 === 0 ? '96%' : '88%'}
              height={13}
            />
          ))}
        </div>
      </div>

      {/* Right risk panel skeleton */}
      <div
        className="contract-viewer-desktop"
        style={{
          width: '360px',
          borderLeft: '0.5px solid var(--border)',
          background: 'var(--bg-surface)',
          flexShrink: 0,
        }}
      >
        <div style={{ padding: '14px 16px', borderBottom: '0.5px solid var(--border)' }}>
          <Skeleton width={130} height={13} />
        </div>
        <div style={{ padding: '16px', display: 'grid', gap: '16px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ paddingBottom: '16px', borderBottom: '0.5px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <Skeleton width={56} height={18} radius={4} />
                <Skeleton width={90} height={14} />
              </div>
              <Skeleton width="100%" height={12} style={{ marginBottom: '6px' }} />
              <Skeleton width="84%" height={12} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonGraphCanvas() {
  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        background: '#0D1117',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '18px',
        padding: '32px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
        <Skeleton dark width={54} height={54} radius="50%" />
        <Skeleton dark width={74} height={74} radius="50%" />
        <Skeleton dark width={46} height={46} radius="50%" />
      </div>
      <div style={{ display: 'flex', gap: '20px' }}>
        <Skeleton dark width={42} height={42} radius="50%" />
        <Skeleton dark width={52} height={52} radius="50%" />
      </div>
      <Skeleton dark width={160} height={12} radius={99} />
    </div>
  );
}

export function SkeletonAdminDashboard() {
  return (
    <div className="page-wrapper" style={{ padding: '40px 48px', minHeight: '100vh' }}>
      <div style={{ marginBottom: '32px' }}>
        <Skeleton width={220} height={28} style={{ marginBottom: '8px' }} />
        <Skeleton width={280} height={14} />
      </div>
      <SkeletonStatCards count={3} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px', alignItems: 'start' }}>
        <div className="surface" style={{ padding: '16px', display: 'grid', gap: '14px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
              <Skeleton width="32%" height={14} />
              <Skeleton width={60} height={20} radius={99} />
              <Skeleton width={96} height={13} />
              <Skeleton width={72} height={13} />
              <Skeleton width={56} height={24} radius={6} />
            </div>
          ))}
        </div>
        <div className="card" style={{ padding: '20px', display: 'grid', gap: '12px' }}>
          <Skeleton width="75%" height={13} />
          <Skeleton width="100%" height={52} radius={8} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <Skeleton width="50%" height={34} radius={6} />
            <Skeleton width="50%" height={34} radius={6} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonStaffPermissions() {
  return (
    <div className="page-wrapper" style={{ padding: '32px 40px', maxWidth: '640px' }}>
      <Skeleton width={110} height={28} radius={6} style={{ marginBottom: '24px' }} />
      <Skeleton width={180} height={26} style={{ marginBottom: '8px' }} />
      <Skeleton width={220} height={14} style={{ marginBottom: '6px' }} />
      <Skeleton width={140} height={12} style={{ marginBottom: '24px' }} />
      <Skeleton width={200} height={30} radius={99} style={{ marginBottom: '24px' }} />
      <div style={{ display: 'grid', gap: '12px', marginBottom: '32px' }}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="card"
            style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div style={{ flex: 1 }}>
              <Skeleton width="42%" height={14} style={{ marginBottom: '6px' }} />
              <Skeleton width="72%" height={12} />
            </div>
            <Skeleton width={44} height={24} radius={12} />
          </div>
        ))}
      </div>
      <Skeleton width="100%" height={40} radius={8} />
    </div>
  );
}
