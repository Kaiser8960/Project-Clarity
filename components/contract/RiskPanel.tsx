'use client';

import { RiskResult } from '@/types';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface RiskPanelProps {
  risks: RiskResult[];
  selectedRiskIndex: number | null;
  onRiskClick: (index: number) => void;
  onRiskInspect?: (index: number) => void;
  analyzing?: boolean;
}

type SeverityFilter = 'all' | 'high' | 'medium' | 'low' | 'crossdoc';

export default function RiskPanel({
  risks,
  selectedRiskIndex,
  onRiskClick,
  onRiskInspect,
  analyzing = false,
}: RiskPanelProps) {
  const itemRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [filter, setFilter] = useState<SeverityFilter>('all');

  useEffect(() => {
    if (selectedRiskIndex !== null && itemRefs.current[selectedRiskIndex]) {
      itemRefs.current[selectedRiskIndex]!.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [selectedRiskIndex]);

  // Reset filter when a fresh analysis finishes
  useEffect(() => {
    if (analyzing) setFilter('all');
  }, [analyzing]);

  if (analyzing) {
    return (
      <div style={{ padding: '18px 16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: '8px',
            background: 'var(--bg-card)',
            border: '0.5px solid var(--border)',
            marginBottom: '18px',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            lineHeight: 1.45,
          }}
        >
          <Sparkles size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
          <span>Reviewing clauses for liability traps, renewals, and cross-document conflicts…</span>
        </div>
        <div style={{ display: 'grid', gap: '16px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                paddingBottom: '16px',
                borderBottom: i === 3 ? 'none' : '0.5px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                <Skeleton width={56} height={18} radius={4} />
                <Skeleton width={96} height={14} />
              </div>
              <Skeleton width="100%" height={12} style={{ marginBottom: '6px' }} />
              <Skeleton width="82%" height={12} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const highCount = risks.filter((r) => r.risk_type !== 'cross-document-conflict' && r.severity === 'high').length;
  const mediumCount = risks.filter((r) => r.risk_type !== 'cross-document-conflict' && r.severity === 'medium').length;
  const lowCount = risks.filter((r) => r.risk_type !== 'cross-document-conflict' && r.severity === 'low').length;
  const crossDocCount = risks.filter((r) => r.risk_type === 'cross-document-conflict').length;

  const matchesFilter = (risk: RiskResult) => {
    if (filter === 'all') return true;
    if (filter === 'crossdoc') return risk.risk_type === 'cross-document-conflict';
    return risk.risk_type !== 'cross-document-conflict' && risk.severity === filter;
  };

  const visibleRisks = risks.filter(matchesFilter);
  const contractRisks = visibleRisks.filter(
    (r) => r.risk_type !== 'cross-document-conflict'
  );
  const crossDocConflicts = visibleRisks.filter(
    (r) => r.risk_type === 'cross-document-conflict'
  );

  const getSeverityBadgeClass = (risk: RiskResult) => {
    if (risk.risk_type === 'cross-document-conflict') return 'severity-crossdoc';
    switch (risk.severity) {
      case 'high': return 'severity-high';
      case 'medium': return 'severity-medium';
      case 'low': return 'severity-low';
      default: return 'severity-low';
    }
  };

  const renderRisk = (risk: RiskResult, index: number) => {
    const globalIndex = risks.indexOf(risk);
    const isActive = selectedRiskIndex === globalIndex;

    return (
      <motion.div
        key={`${globalIndex}-${risk.clause_reference || index}`}
        ref={(el) => { itemRefs.current[globalIndex] = el; }}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, delay: Math.min(index * 0.035, 0.25), ease: [0.16, 1, 0.3, 1] }}
        onClick={() => {
          if (isActive && onRiskInspect) {
            onRiskInspect(globalIndex);
          } else {
            onRiskClick(globalIndex);
          }
        }}
        title={isActive ? 'Click again for in-depth breakdown' : 'Click to locate in contract'}
        style={{
          padding: '12px 16px',
          borderBottom: '0.5px solid var(--border)',
          borderLeft: isActive ? '2.5px solid var(--accent)' : '2.5px solid transparent',
          cursor: 'pointer',
          background: isActive ? 'var(--bg-card)' : 'transparent',
          transition: 'background 0.18s ease, border-color 0.18s ease',
        }}
        onMouseEnter={(e) => {
          if (!isActive)
            (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)';
        }}
        onMouseLeave={(e) => {
          if (!isActive)
            (e.currentTarget as HTMLElement).style.background = 'transparent';
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '6px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span className={`severity-badge ${getSeverityBadgeClass(risk)}`}>
              {risk.risk_type === 'cross-document-conflict'
                ? 'CROSS-DOC'
                : risk.severity.toUpperCase()}
            </span>
            <span
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {risk.clause_reference || risk.risk_type}
            </span>
          </div>
          {isActive && onRiskInspect && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRiskInspect(globalIndex);
              }}
              className="btn-ghost"
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                padding: '2px 6px',
                gap: '3px',
                color: 'var(--accent)',
                flexShrink: 0,
              }}
            >
              Details <ArrowUpRight size={11} />
            </button>
          )}
        </div>
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            margin: 0,
            lineHeight: '1.5',
          }}
        >
          {risk.explanation}
        </p>
        {risk.conflicting_document && (
          <p
            style={{
              fontSize: '12px',
              color: 'var(--risk-crossdoc-text)',
              margin: '6px 0 0 0',
              fontFamily: 'var(--font-mono)',
            }}
          >
            ↔ Conflicts with: {risk.conflicting_document}
          </p>
        )}
      </motion.div>
    );
  };

  const filterChips: { id: SeverityFilter; label: string; count: number; dot?: string }[] = [
    { id: 'all', label: 'All', count: risks.length },
    ...(highCount > 0 ? [{ id: 'high' as const, label: 'High', count: highCount, dot: 'var(--risk-high)' }] : []),
    ...(mediumCount > 0 ? [{ id: 'medium' as const, label: 'Med', count: mediumCount, dot: 'var(--risk-medium)' }] : []),
    ...(lowCount > 0 ? [{ id: 'low' as const, label: 'Low', count: lowCount, dot: 'var(--risk-low)' }] : []),
    ...(crossDocCount > 0 ? [{ id: 'crossdoc' as const, label: 'Conflict', count: crossDocCount, dot: 'var(--risk-crossdoc)' }] : []),
  ];

  return (
    <div>
      {/* Compact severity breakdown & filter chips */}
      {risks.length > 0 && (
        <div
          style={{
            padding: '10px 14px',
            borderBottom: '0.5px solid var(--border)',
            background: 'var(--bg-card)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px',
          }}
        >
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`filter-pill ${active ? 'active' : ''}`}
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  padding: '3px 9px',
                  gap: '5px',
                }}
              >
                {chip.dot && (
                  <span
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      background: chip.dot,
                      display: 'inline-block',
                    }}
                  />
                )}
                {chip.label} ({chip.count})
              </button>
            );
          })}
        </div>
      )}

      {/* Contract risks */}
      {contractRisks.length > 0 && (
        <div>
          <div
            style={{
              padding: '12px 16px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              borderBottom: '0.5px solid var(--border)',
            }}
          >
            Contract Risks ({contractRisks.length})
          </div>
          {contractRisks.map((risk, i) => renderRisk(risk, i))}
        </div>
      )}

      {/* Cross-document conflicts */}
      {crossDocConflicts.length > 0 && (
        <div>
          <div
            style={{
              padding: '12px 16px',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--risk-crossdoc-text)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              borderBottom: '0.5px solid var(--border)',
              background: 'rgba(124, 58, 237, 0.05)',
            }}
          >
            Cross-Document Conflicts ({crossDocConflicts.length})
          </div>
          {crossDocConflicts.map((risk, i) => renderRisk(risk, i))}
        </div>
      )}

      {risks.length === 0 && (
        <div
          style={{
            padding: '32px 16px',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '14px',
          }}
        >
          No risks detected yet. Run analysis to scan for risks.
        </div>
      )}
    </div>
  );
}
