'use client';

import { GraphNode } from '@/types';

interface NodeDetailPanelProps {
  node: GraphNode | null;
  onClose: () => void;
}

export default function NodeDetailPanel({ node, onClose }: NodeDetailPanelProps) {
  if (!node) return null;

  const typeColors = {
    contract: { bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.35)', text: '#92400E' },
    document: { bg: 'rgba(124, 58, 237, 0.10)', border: 'rgba(124, 58, 237, 0.30)', text: '#5B21B6' },
    clause:   { bg: 'rgba(21, 128, 61, 0.10)',  border: 'rgba(21, 128, 61, 0.30)',  text: '#166534' },
  };

  const colors = typeColors[node.type];

  return (
    <div
      className="animate-slide-in"
      style={{
        padding: '20px',
        borderTop: '0.5px solid var(--border)',
        background: 'var(--bg-card)',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '8px',
          marginBottom: '16px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              background: colors.bg,
              color: colors.text,
              border: `0.5px solid ${colors.border}`,
              marginBottom: '8px',
            }}
          >
            {node.type}
          </span>
          <h3
            style={{
              fontSize: '15px',
              fontWeight: 600,
              margin: 0,
              overflowWrap: 'anywhere',
              wordBreak: 'break-word',
              lineHeight: 1.35,
            }}
          >
            {node.label}
          </h3>
        </div>
        <button
          className="btn-ghost"
          onClick={onClose}
          style={{ fontSize: '16px', padding: '4px 8px', flexShrink: 0 }}
        >
          ✕
        </button>
      </div>

      <div
        style={{
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
          marginBottom: '16px',
        }}
      >
        ID: {node.id.slice(0, 8)}...
      </div>

      {node.description && (
        <div
          style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            background: 'var(--bg-surface)',
            padding: '12px',
            borderRadius: '6px',
            border: '0.5px solid var(--border)',
          }}
        >
          {node.description}
        </div>
      )}
    </div>
  );
}
