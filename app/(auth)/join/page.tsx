'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { KeyRound, User, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import ClarityLogo from '@/components/ui/ClarityLogo';

export default function JoinPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!joinCode.trim()) {
      setError('Join code is required');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    // Step 1: Create the Supabase auth account
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Step 2: Validate the join code and create staff membership
    const res = await fetch('/api/auth/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ joinCode: joinCode.trim() }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to join organization');
      setLoading(false);
      return;
    }

    router.push('/contracts');
    router.refresh();
  };

  return (
    <div>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '26px' }}>
        <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
          <ClarityLogo variant="light" size={34} wordmarkSize={30} />
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px', marginBottom: 0 }}>
          Join your team on Clarity
        </p>
      </div>

      {/* Clean Shadow-Only Card */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 10px 32px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.03)',
          padding: '28px 30px',
        }}
      >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(217, 119, 6, 0.10)',
                border: '0.5px solid rgba(217, 119, 6, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D97706',
              }}
            >
              <KeyRound size={16} />
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '-0.3px',
                margin: 0,
              }}
            >
              Join your organization
            </h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', margin: '0 0 20px 0' }}>
            Use the invite code your admin shared with you
          </p>

          <form onSubmit={handleJoin}>
            {/* Join Code — prominent placement */}
            <div
              style={{
                marginBottom: '18px',
                padding: '14px 16px',
                background: 'rgba(217, 119, 6, 0.05)',
                borderRadius: '10px',
                border: '0.5px solid rgba(217, 119, 6, 0.30)',
              }}
            >
              <label
                htmlFor="join-code"
                style={{
                  display: 'block',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--risk-medium-text)',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                  fontWeight: 600,
                }}
              >
                Invite Code
              </label>
              <input
                id="join-code"
                type="text"
                className="input"
                placeholder="CLARITY-XXXXX"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '17px',
                  letterSpacing: '2px',
                  textAlign: 'center',
                  fontWeight: 600,
                  background: '#FFFFFF',
                }}
                required
              />
            </div>

            {/* Full Name */}
            <div style={{ marginBottom: '14px' }}>
              <label
                htmlFor="join-name"
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User
                  size={15}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  id="join-name"
                  type="text"
                  className="input"
                  placeholder="Jane Smith"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  style={{ paddingLeft: '36px', background: '#FAFAFA' }}
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ marginBottom: '14px' }}>
              <label
                htmlFor="join-email"
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={15}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  id="join-email"
                  type="email"
                  className="input"
                  placeholder="you@yourcompany.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '36px', background: '#FAFAFA' }}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '22px' }}>
              <label
                htmlFor="join-password"
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={15}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                />
                <input
                  id="join-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '36px', paddingRight: '38px', background: '#FAFAFA' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    display: 'flex',
                    padding: '4px',
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  style={{
                    padding: '10px 14px',
                    background: 'rgba(220, 38, 38, 0.08)',
                    border: '0.5px solid rgba(220, 38, 38, 0.25)',
                    borderRadius: '8px',
                    color: 'var(--risk-high-text)',
                    fontSize: '13px',
                    marginBottom: '16px',
                  }}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              whileTap={{ scale: 0.985 }}
              className="btn-primary"
              disabled={loading}
              style={{
                width: '100%',
                justifyContent: 'center',
                padding: '11px 20px',
                borderRadius: '9px',
                boxShadow: '0 6px 16px rgba(0, 0, 0, 0.14)',
              }}
            >
              {loading ? (
                <span
                  className="animate-spin"
                  style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid transparent',
                    borderTop: '2px solid var(--bg-primary)',
                    borderRadius: '50%',
                    display: 'inline-block',
                  }}
                />
              ) : (
                <>
                  Join Team <ArrowRight size={14} />
                </>
              )}
            </motion.button>
          </form>
      </div>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
          Sign in
        </Link>
        {' · '}
        <Link href="/register" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
          Register business
        </Link>
      </p>
    </div>
  );
}
