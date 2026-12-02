'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Sparkles } from 'lucide-react';

interface SampleRisk {
  id: string;
  severity: 'high' | 'crossdoc' | 'medium';
  badge: string;
  clauseRef: string;
  excerptBefore: string;
  highlight: string;
  excerptAfter: string;
  explanation: string;
}

const SAMPLE_RISKS: SampleRisk[] = [
  {
    id: 'r1',
    severity: 'high',
    badge: 'HIGH RISK',
    clauseRef: 'Section 4 · Auto-Renewal',
    excerptBefore: 'Unless written notice is given 90 days prior, this Lease ',
    highlight: 'automatically renews for 24 months at a 15% increased rate',
    excerptAfter: '.',
    explanation:
      'Missing the 90-day window locks your business into a 2-year extension with an automatic 15% rent hike.',
  },
  {
    id: 'r2',
    severity: 'crossdoc',
    badge: 'CROSS-DOC',
    clauseRef: 'Section 7 · Repairs',
    excerptBefore: 'Lessee shall bear ',
    highlight: 'sole financial responsibility for all structural repairs',
    excerptAfter: ' regardless of prior condition.',
    explanation:
      'Contradicts your linked Maintenance Addendum, where the landlord is responsible for structural repairs.',
  },
  {
    id: 'r3',
    severity: 'medium',
    badge: 'MEDIUM RISK',
    clauseRef: 'Section 11 · Deposit',
    excerptBefore: 'Lessor may withhold the deposit and ',
    highlight: 'deduct for normal wear and tear at sole discretion',
    excerptAfter: '.',
    explanation:
      'Standard leases exclude normal wear and tear from deposit deductions.',
  },
];

function underlineClass(severity: SampleRisk['severity']) {
  if (severity === 'high') return 'risk-underline-high';
  if (severity === 'crossdoc') return 'risk-underline-crossdoc';
  return 'risk-underline-medium';
}

function badgeClass(severity: SampleRisk['severity']) {
  if (severity === 'high') return 'severity-high';
  if (severity === 'crossdoc') return 'severity-crossdoc';
  return 'severity-medium';
}

export default function InteractiveDemo() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scanStep, setScanStep] = useState<1 | 2 | 3>(3);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const handleAnalyze = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setScanStep(1);

    const t1 = setTimeout(() => setScanStep(2), 260);
    const t2 = setTimeout(() => {
      setScanStep(3);
      setSelectedIndex((prev) => (prev + 1) % SAMPLE_RISKS.length);
    }, 850);
    timersRef.current = [t1, t2];
  };

  const activeRisk = SAMPLE_RISKS[selectedIndex];
  const isScanning = scanStep < 3;
  const progressWidth = scanStep === 1 ? '12%' : scanStep === 2 ? '56%' : '100%';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: '#F5F5F5',
        border: '0.5px solid #E5E5E5',
        borderRadius: '16px',
        padding: '6px',
      }}
    >
      <div
        style={{
          background: '#FFFFFF',
          border: '0.5px solid #E5E5E5',
          borderRadius: '11px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.06)',
          overflow: 'hidden',
        }}
      >
        {/* ── Apple macOS Window Titlebar ── */}
        <div
          style={{
            padding: '11px 16px',
            background: '#FAFAFA',
            borderBottom: '0.5px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FF5F56', border: '0.5px solid rgba(0,0,0,0.1)' }} />
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FFBD2E', border: '0.5px solid rgba(0,0,0,0.1)' }} />
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#27C93F', border: '0.5px solid rgba(0,0,0,0.1)' }} />
          </div>

          <span
            style={{
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-secondary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            Commercial_Lease.pdf
          </span>

          {/* Balance spacer so filename stays centered like macOS */}
          <span style={{ width: '44px', flexShrink: 0 }} aria-hidden />
        </div>

        {/* ── Clause Excerpt ── */}
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '0.5px solid var(--border)',
            display: 'grid',
            gap: '10px',
            fontSize: '13px',
            lineHeight: 1.7,
            color: 'var(--text-secondary)',
            textAlign: 'left',
          }}
        >
          {SAMPLE_RISKS.map((risk, idx) => {
            const isActive = selectedIndex === idx && !isScanning;
            return (
              <p key={risk.id} style={{ margin: 0 }}>
                {risk.excerptBefore}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (!isScanning) setSelectedIndex(idx);
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isScanning) {
                      e.preventDefault();
                      setSelectedIndex(idx);
                    }
                  }}
                  className={isScanning ? undefined : underlineClass(risk.severity)}
                  style={{
                    color: 'var(--text-primary)',
                    padding: '1px 3px',
                    borderRadius: '3px',
                    backgroundColor: isActive ? 'rgba(26, 26, 26, 0.07)' : 'transparent',
                    transition: 'background-color 0.2s ease',
                  }}
                >
                  {risk.highlight}
                </span>
                {risk.excerptAfter}
              </p>
            );
          })}
        </div>

        {/* ── Progress + Active Risk Insight ── */}
        <div style={{ padding: '16px 20px', background: 'var(--bg-surface)', textAlign: 'left' }}>
          {/* Subtle animated progress bar */}
          <div style={{ marginBottom: '14px' }}>
            <div
              style={{
                position: 'relative',
                height: '2px',
                background: 'var(--border)',
                borderRadius: '99px',
                marginBottom: '8px',
              }}
            >
              <motion.div
                animate={{ width: progressWidth }}
                transition={{ type: 'spring', stiffness: 240, damping: 28 }}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  background: 'var(--accent)',
                  borderRadius: '99px',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', fontFamily: 'var(--font-mono)' }}>
              <span style={{ color: scanStep >= 1 ? 'var(--text-primary)' : 'var(--text-muted)' }}>Extracted</span>
              <span style={{ color: scanStep >= 2 ? 'var(--text-primary)' : 'var(--text-muted)' }}>AI Analysis</span>
              <span style={{ color: scanStep >= 3 ? 'var(--text-primary)' : 'var(--text-muted)' }}>3 Risks Found</span>
            </div>
          </div>

          {/* Focused explanation */}
          <div style={{ minHeight: '68px' }}>
            <AnimatePresence mode="wait">
              {isScanning ? (
                <motion.div
                  key="scanning"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
                >
                  Evaluating clauses with Gemini…
                </motion.div>
              ) : (
                <motion.div
                  key={activeRisk.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                    <span className={`severity-badge ${badgeClass(activeRisk.severity)}`}>
                      {activeRisk.badge}
                    </span>
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {activeRisk.clauseRef}
                    </span>
                  </div>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.55 }}>
                    {activeRisk.explanation}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Footer Action Row ── */}
        <div
          style={{
            padding: '11px 20px',
            borderTop: '0.5px solid var(--border)',
            background: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            Click any underlined clause
          </span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={handleAnalyze}
            disabled={isScanning}
            className="btn-primary"
            style={{
              padding: '7px 14px',
              fontSize: '12px',
              borderRadius: '7px',
            }}
          >
            {isScanning ? (
              <>
                <RefreshCw size={12} className="animate-spin" />
                Scanning
              </>
            ) : (
              <>
                <Sparkles size={12} />
                Re-analyze
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
