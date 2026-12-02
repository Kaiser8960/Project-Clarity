'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Shield, GitBranch, ScanText, Clock, ArrowRight } from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import InteractiveDemo from '@/components/landing/InteractiveDemo';

const features = [
  {
    icon: Shield,
    title: 'AI Risk Analysis',
    description:
      'Upload any PDF contract and Clarity highlights risky clauses — auto-renewals, liability caps, IP traps — with plain-language explanations ranked by severity.',
  },
  {
    icon: GitBranch,
    title: 'Knowledge Graph',
    description:
      'Visualize how your contracts, supporting documents, and flagged clauses connect. Cross-document conflicts surface directly as warning edges.',
  },
  {
    icon: ScanText,
    title: 'OCR Processing',
    description:
      'Scanned contracts and image-based PDFs are no barrier. Built-in OCR extracts text so physical paperwork can be analyzed and cross-referenced.',
  },
  {
    icon: Clock,
    title: 'Data Retention',
    description:
      'Expiry dates are detected automatically so upcoming renewals stay visible and expired records are cleaned up on schedule.',
  },
];

export default function Home() {
  const router = useRouter();
  const supabase = createClient();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        router.replace('/contracts');
      } else {
        setReady(true);
      }
    });
  }, [router, supabase]);

  if (!ready) {
    return <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        style={{
          minHeight: '100vh',
          background: 'var(--bg-primary)',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-sans)',
          overflowX: 'hidden',
        }}
      >
        {/* ── Navbar ─────────────────────────────────────────── */}
        <nav
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 clamp(20px, 4vw, 48px)',
            height: '60px',
            borderBottom: '0.5px solid rgba(255,255,255,0.06)',
            background: 'rgba(20, 20, 20, 0.92)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '20px',
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '-0.3px',
            }}
          >
            Clarity
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => router.push('/login')}
              className="btn-sidebar-ghost"
              style={{ fontSize: '13px', padding: '6px 14px' }}
            >
              Sign In
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push('/signup')}
              style={{
                fontSize: '13px',
                padding: '6px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: '#FFFFFF',
                color: '#0A0A0A',
                border: 'none',
                borderRadius: 'var(--radius)',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Get Started <ArrowRight size={13} />
            </motion.button>
          </div>
        </nav>

        {/* ── Split Hero (Left Editorial Copy · Right Sample Widget) ── */}
        <section
          style={{
            minHeight: 'calc(100vh - 20px)',
            display: 'flex',
            alignItems: 'center',
            padding: '104px clamp(20px, 5vw, 64px) 72px',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
        >
          <div className="landing-hero-split grid grid-cols-1 md:grid-cols-2 items-center gap-11" style={{ width: '100%' }}>
            {/* Left column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ textAlign: 'left' }}
            >
              <h1
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(36px, 4.2vw, 58px)',
                  fontWeight: 700,
                  lineHeight: 1.08,
                  letterSpacing: '-1.2px',
                  color: 'var(--text-primary)',
                  margin: '0 0 20px 0',
                }}
              >
                Read the fine print.
                <br />
                <em style={{ fontStyle: 'italic' }}>Automatically.</em>
              </h1>

              <p
                style={{
                  fontSize: '16px',
                  color: 'var(--text-secondary)',
                  maxWidth: '460px',
                  lineHeight: 1.65,
                  margin: '0 0 34px 0',
                }}
              >
                Spot risky clauses in leases and business agreements, catch cross-document
                conflicts, and manage team access — no legal expertise required.
              </p>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                <motion.button
                  id="hero-get-started"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => router.push('/signup')}
                  className="btn-primary"
                  style={{
                    fontSize: '14px',
                    padding: '12px 24px',
                    borderRadius: '10px',
                    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.16)',
                  }}
                >
                  Get Started Free <ArrowRight size={14} />
                </motion.button>
                <motion.button
                  id="hero-sign-in"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => router.push('/login')}
                  className="btn-secondary"
                  style={{
                    fontSize: '14px',
                    padding: '12px 22px',
                    borderRadius: '10px',
                    background: '#FFFFFF',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
                  }}
                >
                  Sign In
                </motion.button>
              </div>
            </motion.div>

            {/* Right column — stacked sample widget */}
            <InteractiveDemo />
          </div>
        </section>

        {/* ── Features ───────────────────────────────────────── */}
        <section
          style={{
            padding: '72px clamp(20px, 5vw, 64px) 96px',
            maxWidth: '1100px',
            margin: '0 auto',
            borderTop: '0.5px solid var(--border)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: '52px' }}
          >
            <p
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '10px',
              }}
            >
              What Clarity Does
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(26px, 3vw, 38px)',
                fontWeight: 700,
                letterSpacing: '-0.5px',
                margin: 0,
              }}
            >
              Everything you need to understand your contracts
            </h2>
          </motion.div>

          <div className="landing-features-grid">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="card"
                  style={{ padding: '28px', borderRadius: '12px' }}
                >
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      background: 'var(--bg-surface)',
                      border: '0.5px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '16px',
                      color: 'var(--accent)',
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, margin: '0 0 8px 0' }}>
                    {feature.title}
                  </h3>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.65, margin: 0 }}>
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── CTA Banner ─────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          style={{ maxWidth: '1100px', margin: '0 auto 88px', padding: '0 clamp(20px, 5vw, 64px)' }}
        >
          <section
            style={{
              borderRadius: '16px',
              background: '#141414',
              padding: '56px clamp(24px, 5vw, 48px)',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(24px, 2.6vw, 34px)',
                fontWeight: 700,
                letterSpacing: '-0.5px',
                margin: '0 0 12px 0',
                color: '#FFFFFF',
              }}
            >
              Start analyzing your contracts today
            </h2>
            <p
              style={{
                fontSize: '15px',
                color: 'rgba(255,255,255,0.58)',
                maxWidth: '440px',
                margin: '0 auto 28px',
                lineHeight: 1.6,
              }}
            >
              Upload your first contract and get AI-powered risk analysis in under a minute.
            </p>
            <motion.button
              id="cta-get-started"
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push('/signup')}
              style={{
                fontSize: '14px',
                padding: '11px 28px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                borderRadius: '8px',
                background: '#FFFFFF',
                color: '#0A0A0A',
                border: 'none',
                fontFamily: 'var(--font-sans)',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Get Started Free <ArrowRight size={14} />
            </motion.button>
          </section>
        </motion.div>

        {/* ── Footer ─────────────────────────────────────────── */}
        <footer
          style={{
            borderTop: '0.5px solid var(--border)',
            padding: '24px clamp(20px, 4vw, 48px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '15px',
              color: 'var(--accent)',
              fontWeight: 600,
            }}
          >
            Clarity
          </span>
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            Built with Next.js &amp; Google Gemini
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
}
