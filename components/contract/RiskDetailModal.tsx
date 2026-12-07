'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Copy, Check, FileWarning } from 'lucide-react';
import { RiskResult } from '@/types';

interface RiskDetailModalProps {
  risks: RiskResult[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

function getSeverityBadgeClass(risk: RiskResult) {
  if (risk.risk_type === 'cross-document-conflict') return 'severity-crossdoc';
  switch (risk.severity) {
    case 'high':
      return 'severity-high';
    case 'medium':
      return 'severity-medium';
    case 'low':
      return 'severity-low';
    default:
      return 'severity-low';
  }
}

function formatRiskType(riskType: string) {
  return riskType
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function RiskDetailModal({
  risks,
  activeIndex,
  onClose,
  onNavigate,
}: RiskDetailModalProps) {
  const [copied, setCopied] = useState(false);

  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < risks.length;
  const risk = isOpen ? risks[activeIndex] : null;

  // Keyboard navigation: Esc to close, Left/Right arrows to step through risks
  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && activeIndex > 0) {
        onNavigate(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && activeIndex < risks.length - 1) {
        onNavigate(activeIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, risks.length, onClose, onNavigate]);

  useEffect(() => {
    setCopied(false);
  }, [activeIndex]);

  const handleCopyClause = async () => {
    if (!risk) return;
    try {
      await navigator.clipboard.writeText(risk.clause_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <AnimatePresence>
      {isOpen && risk && activeIndex !== null && (
        <motion.div
          key="risk-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            background: 'rgba(10, 10, 10, 0.45)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <motion.div
            key="risk-modal-panel"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '600px',
              maxHeight: '85vh',
              background: 'var(--bg-card)',
              border: '0.5px solid var(--border-strong)',
              borderRadius: '14px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '18px 22px',
                borderBottom: '0.5px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <span className={`severity-badge ${getSeverityBadgeClass(risk)}`}>
                  {risk.risk_type === 'cross-document-conflict'
                    ? 'CROSS-DOC CONFLICT'
                    : `${risk.severity.toUpperCase()} RISK`}
                </span>
                <span
                  style={{
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {formatRiskType(risk.risk_type)}
                </span>
                {risk.clause_reference && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    · {risk.clause_reference}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="btn-ghost"
                aria-label="Close risk detail"
                style={{ padding: '6px', color: 'var(--text-muted)' }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div style={{ padding: '22px', overflowY: 'auto', display: 'grid', gap: '20px' }}>
              {/* Quoted Clause */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '8px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                    }}
                  >
                    Flagged Clause
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyClause}
                    className="btn-ghost"
                    style={{ fontSize: '11px', padding: '3px 8px', gap: '5px', fontFamily: 'var(--font-mono)' }}
                  >
                    {copied ? <Check size={12} color="var(--retention-safe)" /> : <Copy size={12} />}
                    {copied ? 'Copied' : 'Copy Clause'}
                  </button>
                </div>
                <blockquote
                  style={{
                    margin: 0,
                    padding: '14px 16px',
                    borderRadius: '8px',
                    background: 'var(--bg-surface)',
                    border: '0.5px solid var(--border)',
                    borderLeft: '3px solid var(--accent)',
                    fontSize: '13.5px',
                    lineHeight: 1.7,
                    color: 'var(--text-primary)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  “{risk.clause_text}”
                </blockquote>
              </div>

              {/* In-Depth Explanation */}
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.6px',
                    marginBottom: '8px',
                  }}
                >
                  Risk Breakdown &amp; Guidance
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: '14.5px',
                    lineHeight: 1.75,
                    color: 'var(--text-secondary)',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {risk.explanation}
                </p>
              </div>

              {/* Cross-Doc Conflict Callout */}
              {risk.conflicting_document && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: 'rgba(124, 58, 237, 0.08)',
                    border: '0.5px solid rgba(124, 58, 237, 0.28)',
                    color: 'var(--risk-crossdoc-text)',
                  }}
                >
                  <FileWarning size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ fontSize: '13px', lineHeight: 1.5 }}>
                    <strong>Conflicting Document:</strong> {risk.conflicting_document}
                    {risk.conflicting_reference ? ` (${risk.conflicting_reference})` : ''}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Navigation */}
            <div
              style={{
                padding: '12px 22px',
                borderTop: '0.5px solid var(--border)',
                background: 'var(--bg-surface)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                Risk {activeIndex + 1} of {risks.length}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={activeIndex === 0}
                  onClick={() => onNavigate(activeIndex - 1)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '12px',
                    gap: '4px',
                    opacity: activeIndex === 0 ? 0.45 : 1,
                    cursor: activeIndex === 0 ? 'not-allowed' : 'pointer',
                  }}
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={activeIndex >= risks.length - 1}
                  onClick={() => onNavigate(activeIndex + 1)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '12px',
                    gap: '4px',
                    opacity: activeIndex >= risks.length - 1 ? 0.45 : 1,
                    cursor: activeIndex >= risks.length - 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
