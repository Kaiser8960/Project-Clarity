'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Contract } from '@/types';
import { getRetentionStatus } from '@/lib/retention';
import RetentionPill from '@/components/dms/RetentionPill';
import Link from 'next/link';
import { FileText, Trash2, Lock, Eye, Search, X } from 'lucide-react';
import Toast, { ToastMessage } from '@/components/ui/Toast';
import { useMembership } from '@/components/providers/MembershipProvider';
import { SkeletonStatCards, SkeletonContractList } from '@/components/ui/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';

let toastCounter = 0;

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [analyzedIds, setAnalyzedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'analyzed' | 'pending' | 'expiring'>('all');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const supabase = createClient();
  const { membership, loading: membershipLoading, can, isAdmin } = useMembership();

  const canUpload = can('upload_contracts');
  const canDelete = can('delete_records');
  const canViewAll = can('view_all_contracts');
  const isScopedToOwn = !membershipLoading && Boolean(membership) && !isAdmin && !canViewAll;

  const addToast = (type: 'success' | 'error', message: string) => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchContracts = useCallback(async () => {
    let query = supabase
      .from('contracts')
      .select('*')
      .order('created_at', { ascending: false });

    // Enforce view_all_contracts scoping for restricted staff
    if (membership && !isAdmin && !canViewAll) {
      query = query.eq('user_id', membership.userId);
    }

    const { data } = await query;
    const list = data || [];
    setContracts(list);

    // Fetch which visible contracts have actual AI-analyzed clauses saved
    if (list.length > 0) {
      const { data: clauses } = await supabase
        .from('contract_clauses')
        .select('contract_id')
        .in('contract_id', list.map((c) => c.id));
      if (clauses) {
        setAnalyzedIds(new Set(clauses.map((c) => c.contract_id)));
      }
    } else {
      setAnalyzedIds(new Set());
    }

    setLoading(false);
  }, [supabase, membership, isAdmin, canViewAll]);

  useEffect(() => {
    if (!membershipLoading) {
      fetchContracts();
    }
  }, [membershipLoading, fetchContracts]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/contracts/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        await fetchContracts();
        addToast('success', `"${file.name}" uploaded successfully.`);
      } else {
        const body = await res.json().catch(() => ({}));
        addToast('error', body.error || 'Upload failed. Please try again.');
      }
    } catch (err) {
      console.error('Upload failed:', err);
      addToast('error', 'Network error. Check your connection and try again.');
    }
    setUploading(false);
    e.target.value = '';
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/contracts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setContracts((prev) => prev.filter((c) => c.id !== id));
        addToast('success', 'Contract deleted.');
      } else {
        const body = await res.json().catch(() => ({}));
        addToast('error', body.error || 'You do not have permission to delete this contract.');
      }
    } catch {
      addToast('error', 'Network error. Failed to delete contract.');
    }
    setConfirmingDeleteId(null);
  };

  const isLoading = loading || membershipLoading;

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      !searchQuery.trim() ||
      c.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    if (!matchesSearch) return false;
    switch (statusFilter) {
      case 'analyzed':
        return analyzedIds.has(c.id);
      case 'pending':
        return !analyzedIds.has(c.id);
      case 'expiring':
        return getRetentionStatus(c.expiry_date) === 'expiring';
      default:
        return true;
    }
  });

  return (
    <div className="page-wrapper animate-page-enter" style={{ padding: '32px 40px' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '32px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <h1
              style={{
                fontSize: '28px',
                fontWeight: 700,
                margin: '0 0 4px 0',
                fontFamily: 'var(--font-serif)',
              }}
            >
              Contracts
            </h1>
            {isScopedToOwn && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-surface)',
                  border: '0.5px solid var(--border-strong)',
                  padding: '3px 9px',
                  borderRadius: '99px',
                }}
                title="Your admin has restricted your view to contracts you uploaded"
              >
                <Eye size={11} />
                Your uploads only
              </span>
            )}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
            Upload and analyze legal contracts with AI
          </p>
        </div>

        {!membershipLoading && (
          canUpload ? (
            <label className="btn-primary" style={{ cursor: 'pointer' }}>
              {uploading ? (
                <>
                  <span
                    className="animate-spin"
                    style={{
                      width: '14px',
                      height: '14px',
                      border: '2px solid transparent',
                      borderTop: '2px solid var(--bg-primary)',
                      borderRadius: '50%',
                      display: 'inline-block',
                    }}
                  />
                  Uploading...
                </>
              ) : (
                '+ Upload Contract'
              )}
              <input
                type="file"
                accept=".pdf"
                style={{ display: 'none' }}
                onChange={handleUpload}
                disabled={uploading}
              />
            </label>
          ) : (
            <button
              type="button"
              className="btn-locked"
              disabled
              title="Your organization admin has restricted contract uploads for your account"
            >
              <Lock size={13} />
              Upload Restricted
            </button>
          )
        )}
      </div>

      {/* Stats */}
      {isLoading ? (
        <SkeletonStatCards count={3} />
      ) : (
        <div
          className="card-stat-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '32px',
          }}
        >
          <div className="card-stat animate-fade-in" style={{ animationDelay: '0ms' }}>
            <div
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '4px',
              }}
            >
              Total Contracts
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--accent)' }}>
              {contracts.length}
            </div>
          </div>
          <div className="card-stat animate-fade-in" style={{ animationDelay: '40ms' }}>
            <div
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '4px',
              }}
            >
              Analyzed
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--retention-safe)' }}>
              {contracts.filter((c) => analyzedIds.has(c.id)).length}
            </div>
          </div>
          <div className="card-stat animate-fade-in" style={{ animationDelay: '80ms' }}>
            <div
              style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '4px',
              }}
            >
              Expiring Soon
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--retention-expiring)' }}>
              {contracts.filter((c) => getRetentionStatus(c.expiry_date) === 'expiring').length}
            </div>
          </div>
        </div>
      )}

      {/* Search & Quick Filters */}
      {!isLoading && contracts.length > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px' }}>
            <Search
              size={14}
              color="var(--text-muted)"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="text"
              className="input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contracts..."
              style={{ paddingLeft: '34px', paddingRight: searchQuery ? '32px' : '12px', paddingTop: '7px', paddingBottom: '7px', fontSize: '13px', background: 'var(--bg-card)' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  padding: '2px',
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="filter-pill-row" style={{ display: 'flex', gap: '6px' }}>
            {[
              { id: 'all' as const, label: 'All' },
              { id: 'analyzed' as const, label: 'Analyzed' },
              { id: 'pending' as const, label: 'Needs Analysis' },
              { id: 'expiring' as const, label: 'Expiring' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className={`filter-pill ${statusFilter === pill.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(pill.id)}
                style={{ fontSize: '12px', padding: '5px 12px' }}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contract list */}
      {isLoading ? (
        <SkeletonContractList rows={5} />
      ) : contracts.length === 0 ? (
        <div
          className="animate-fade-in"
          style={{
            textAlign: 'center',
            padding: '80px 20px',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', opacity: 0.3 }}>
            <FileText size={48} color="var(--text-muted)" />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 500, margin: '0 0 8px 0', color: 'var(--text-secondary)' }}>
            {isScopedToOwn ? 'No contracts uploaded by you yet' : 'No contracts yet'}
          </h3>
          <p style={{ fontSize: '14px', margin: 0 }}>
            {canUpload
              ? 'Upload your first contract to get started with AI risk analysis'
              : 'Contact your organization admin to request upload or view-all permissions'}
          </p>
        </div>
      ) : filteredContracts.length === 0 ? (
        <div
          className="animate-fade-in"
          style={{
            textAlign: 'center',
            padding: '56px 20px',
            color: 'var(--text-muted)',
            fontSize: '14px',
          }}
        >
          No contracts match your current search or filter.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          <AnimatePresence initial={false}>
          {filteredContracts.map((contract, i) => (
            <motion.div
              key={contract.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -4 }}
              transition={{ duration: 0.22, delay: Math.min(i * 0.03, 0.2), ease: [0.16, 1, 0.3, 1] }}
              className="card contract-list-card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 16px',
                minWidth: 0,
              }}
            >
              {/* Left: clickable link area */}
              <Link
                href={`/contracts/${contract.id}`}
                style={{
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    background: 'var(--bg-elevated)',
                    border: '0.5px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <FileText size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {contract.name}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--text-muted)',
                      display: 'flex',
                      gap: '12px',
                      marginTop: '2px',
                    }}
                  >
                    <span>{contract.word_count ? `${contract.word_count.toLocaleString()} words` : 'No text'}</span>
                    <span>
                      {new Date(contract.upload_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
              </Link>

              {/* Right: retention + conditional delete */}
              <div className="contract-list-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0, marginLeft: '16px' }}>
                <RetentionPill status={getRetentionStatus(contract.expiry_date)} />

                {canDelete && (
                  confirmingDeleteId === contract.id ? (
                    <div className="animate-expand-x" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Delete?</span>
                      <button
                        className="btn-ghost"
                        onClick={() => handleDelete(contract.id)}
                        style={{ fontSize: '12px', padding: '4px 10px', color: 'var(--risk-high-text)' }}
                      >
                        Yes
                      </button>
                      <button
                        className="btn-ghost"
                        onClick={() => setConfirmingDeleteId(null)}
                        style={{ fontSize: '12px', padding: '4px 10px' }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      className="btn-ghost"
                      onClick={() => setConfirmingDeleteId(contract.id)}
                      style={{ padding: '6px', color: 'var(--text-muted)' }}
                      title="Delete contract"
                    >
                      <Trash2 size={15} />
                    </button>
                  )
                )}
              </div>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>
      )}

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
