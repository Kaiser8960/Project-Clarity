'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Shield,
  GitBranch,
  ScanText,
  Clock,
  ArrowRight,
  UploadCloud,
  Sparkles,
  Users,
  Lock,
  CheckCircle2,
  FileCheck2,
} from 'lucide-react';
import { motion, MotionConfig } from 'framer-motion';
import InteractiveDemo from '@/components/landing/InteractiveDemo';
import TiltCard from '@/components/landing/TiltCard';
import ClarityLogo from '@/components/ui/ClarityLogo';

const aboutPillars = [
  {
    value: '4 Risk Tiers',
    label: 'High, Medium, Low & Cross-Doc',
    detail: 'Every flagged clause is ranked by severity and explained in plain English.',
  },
  {
    value: '5 Controls',
    label: 'Granular Staff Permissions',
    detail: 'Admins decide who can upload, view all contracts, run AI analysis, or delete records.',
  },
  {
    value: 'OCR + AI',
    label: 'Digital & Scanned PDFs',
    detail: 'Even photographed leases and signed addenda are extracted and cross-checked.',
  },
];

const steps = [
  {
    num: '01',
    icon: UploadCloud,
    title: 'Upload Contracts & Supporting Files',
    description:
      'Drop digital PDFs or scanned images into your private workspace. Clarity extracts text and detects expiry dates automatically.',
  },
  {
    num: '02',
    icon: Sparkles,
    title: 'AI Flags Risks & Conflicts',
    description:
      'Google Gemini reviews every clause for auto-renewals, liability traps, and contradictions against your linked addenda.',
  },
  {
    num: '03',
    icon: FileCheck2,
    title: 'Review, Export & Control Access',
    description:
      'Inspect highlighted clauses side-by-side, explore the Knowledge Graph, export risk summaries, and manage staff permissions.',
  },
];

const features = [
  {
    icon: Shield,
    tag: 'AI RISK ANALYSIS',
    title: 'Plain-English Clause Review',
    description:
      'Upload any lease, vendor deal, or service agreement and Clarity highlights risky clauses — auto-renewals, liability caps, IP traps — ranked by severity.',
  },
  {
    icon: GitBranch,
    tag: 'KNOWLEDGE GRAPH',
    title: 'Visual Conflict Mapping',
    description:
      'Visualize how your contracts, supporting documents, and flagged clauses connect. Cross-document conflicts surface directly as dashed warning edges.',
  },
  {
    icon: ScanText,
    tag: 'OCR PIPELINE',
    title: 'Scanned PDF & Image Support',
    description:
      'Physical paperwork is no barrier. Built-in OCR extracts searchable text from scanned contracts, IDs, and signed attachments.',
  },
  {
    icon: Clock,
    tag: 'DATA RETENTION',
    title: 'Automated Expiry Tracking',
    description:
      'Expiry dates are detected automatically so upcoming renewals stay visible and expired records are cleaned up on schedule.',
  },
];

const trustPillars = [
  {
    icon: Lock,
    title: 'Organization-Level Isolation',
    description: 'Row-Level Security ensures your contracts, clauses, and supporting files remain strictly scoped to your organization.',
  },
  {
    icon: Users,
    title: 'Least-Privilege Team Access',
    description: 'Onboard staff with a revocable invite code and toggle exact capabilities per team member from the Admin dashboard.',
  },
  {
    icon: CheckCircle2,
    title: 'Built for Real SMB Workflows',
    description: 'Designed for business owners reviewing leases and supplier agreements without needing a full-time legal department.',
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

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    if (targetId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            padding: '0 clamp(20px, 4vw, 48px)',
            height: '66px',
            borderBottom: '0.5px solid rgba(255,255,255,0.06)',
            background: 'rgba(20, 20, 20, 0.92)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          <a
            href="#"
            onClick={(e) => scrollToSection(e, 'top')}
            style={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifySelf: 'start',
            }}
          >
            <ClarityLogo variant="dark" size={26} wordmarkSize={21} />
          </a>

          <div className="landing-nav-links" style={{ justifySelf: 'center' }}>
            {[
              { id: 'about', label: 'About' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'features', label: 'Features' },
            ].map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className="btn-sidebar-ghost"
                style={{ fontSize: '14px', padding: '8px 14px', textDecoration: 'none' }}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', justifySelf: 'end', gridColumn: 3 }}>
            <button
              onClick={() => router.push('/login')}
              className="btn-sidebar-ghost landing-nav-signin"
              style={{ fontSize: '14px', padding: '7px 14px' }}
            >
              Sign In
            </button>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push('/signup')}
              className="landing-nav-cta"
              style={{
                fontSize: '14px',
                padding: '7px 18px',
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
              Get Started <ArrowRight size={14} />
            </motion.button>
          </div>
        </nav>

        {/* ── Split Hero (Left Editorial Copy · Right Sample Widget) ── */}
        <section
          className="landing-hero-section"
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
                  margin: '0 0 32px 0',
                }}
              >
                Spot risky clauses in leases and business agreements, catch cross-document
                conflicts, and manage team access — no legal expertise required.
              </p>

              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '28px' }}>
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

              {/* Subtle capability bar */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '14px',
                  paddingTop: '18px',
                  borderTop: '0.5px solid var(--border)',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                }}
              >
                <span>Built for SMBs</span>
                <span aria-hidden>·</span>
                <span>Granular Staff Controls</span>
                <span aria-hidden>·</span>
                <span>Auto-Retention</span>
              </div>
            </motion.div>

            {/* Right column — interactive macOS sample widget */}
            <InteractiveDemo />
          </div>
        </section>

        {/* ── About Clarity (Alternating: Pillar Cards Left · About Copy Right) ── */}
        <section
          id="about"
          style={{
            scrollMarginTop: '66px',
            padding: '104px clamp(20px, 5vw, 64px)',
            background: 'var(--bg-surface)',
            borderTop: '0.5px solid var(--border)',
            borderBottom: '0.5px solid var(--border)',
          }}
        >
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div className="landing-about-grid">
              {/* Left: Substantial Pillar Cards */}
              <div className="landing-about-cards" style={{ display: 'grid', gap: '18px' }}>
                {aboutPillars.map((item, i) => (
                  <TiltCard
                    key={item.value}
                    delay={i * 0.06}
                    maxTilt={4}
                    style={{ padding: '24px 28px', borderRadius: '14px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {item.value}
                      </span>
                      <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--risk-medium-text)' }}>
                        {item.label}
                      </span>
                    </div>
                    <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.65 }}>
                      {item.detail}
                    </p>
                  </TiltCard>
                ))}
              </div>

              {/* Right: Editorial About Clarity Copy */}
              <motion.div
                className="landing-about-copy"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <p
                  style={{
                    fontSize: '12px',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--risk-medium-text)',
                    textTransform: 'uppercase',
                    letterSpacing: '1.2px',
                    margin: '0 0 14px 0',
                  }}
                >
                  About Clarity
                </p>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(32px, 3.6vw, 46px)',
                    fontWeight: 700,
                    lineHeight: 1.12,
                    letterSpacing: '-0.8px',
                    margin: '0 0 22px 0',
                  }}
                >
                  Contract clarity shouldn’t require a legal retainer.
                </h2>
                <p
                  style={{
                    fontSize: '16.5px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.75,
                    margin: '0 0 16px 0',
                  }}
                >
                  Small and medium business owners sign property leases, supplier terms, and service
                  agreements every month—often burying costly auto-renewals, one-sided repair clauses,
                  or contradictions against earlier addenda inside dense pages of legalese.
                </p>
                <p
                  style={{
                    fontSize: '16.5px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.75,
                    margin: 0,
                  }}
                >
                  Project Clarity pairs AI-powered clause analysis with a private document vault,
                  OCR scanning, and a visual Knowledge Graph so owners and authorized staff can spot
                  hidden risks before signing.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ── How It Works ───────────────────────────────────── */}
        <section
          id="how-it-works"
          style={{
            scrollMarginTop: '66px',
            padding: '96px clamp(20px, 5vw, 64px)',
            maxWidth: '1200px',
            margin: '0 auto',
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
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '1.2px',
                marginBottom: '12px',
              }}
            >
              How It Works
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(30px, 3.4vw, 44px)',
                fontWeight: 700,
                letterSpacing: '-0.6px',
                margin: 0,
              }}
            >
              From raw PDF to confident decisions in three steps
            </h2>
          </motion.div>

          <div className="landing-three-col">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <TiltCard
                  key={step.num}
                  delay={i * 0.07}
                  maxTilt={5}
                  style={{ padding: '32px', borderRadius: '14px', height: '100%' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '22px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--risk-medium-text)',
                        background: 'rgba(217, 119, 6, 0.10)',
                        padding: '4px 10px',
                        borderRadius: '6px',
                      }}
                    >
                      {step.num}
                    </span>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'var(--bg-surface)',
                        border: '0.5px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent)',
                      }}
                    >
                      <Icon size={19} />
                    </div>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 10px 0' }}>
                    {step.title}
                  </h3>
                  <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                    {step.description}
                  </p>
                </TiltCard>
              );
            })}
          </div>
        </section>

        {/* ── Features (with 3D Tilt Cards) ──────────────────── */}
        <section
          id="features"
          style={{
            scrollMarginTop: '66px',
            padding: '84px clamp(20px, 5vw, 64px) 92px',
            maxWidth: '1200px',
            margin: '0 auto',
            borderTop: '0.5px solid var(--border)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: '56px' }}
          >
            <p
              style={{
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '1.2px',
                marginBottom: '12px',
              }}
            >
              What Clarity Does
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(30px, 3.4vw, 44px)',
                fontWeight: 700,
                letterSpacing: '-0.6px',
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
                <TiltCard
                  key={feature.title}
                  delay={i * 0.06}
                  maxTilt={5}
                  style={{ padding: '32px', borderRadius: '14px', height: '100%' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        background: 'var(--bg-surface)',
                        border: '0.5px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--accent)',
                      }}
                    >
                      <Icon size={19} />
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontFamily: 'var(--font-mono)',
                        letterSpacing: '0.5px',
                        color: 'var(--text-muted)',
                        padding: '4px 9px',
                        borderRadius: '5px',
                        background: 'var(--bg-surface)',
                        border: '0.5px solid var(--border)',
                      }}
                    >
                      {feature.tag}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 10px 0' }}>
                    {feature.title}
                  </h3>
                  <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>
                    {feature.description}
                  </p>
                </TiltCard>
              );
            })}
          </div>
        </section>

        {/* ── Security & Trust Strip ─────────────────────────── */}
        <section
          style={{
            padding: '56px clamp(20px, 5vw, 64px) 84px',
            maxWidth: '1200px',
            margin: '0 auto',
          }}
        >
          <div
            style={{
              borderTop: '0.5px solid var(--border)',
              paddingTop: '48px',
            }}
          >
            <div className="landing-three-col">
              {trustPillars.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
                      <Icon size={15} color="#D97706" />
                      <h3 style={{ fontSize: '14px', fontWeight: 600, margin: 0 }}>{item.title}</h3>
                    </div>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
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
          <ClarityLogo variant="light" size={20} wordmarkSize={16} />
          <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
            Built with Next.js &amp; Google Gemini
          </span>
        </footer>
      </div>
    </MotionConfig>
  );
}
