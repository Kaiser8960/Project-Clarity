'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Document } from '@/types';
import { getRetentionStatus } from '@/lib/retention';
import DocumentTable from '@/components/dms/DocumentTable';
import UploadDropzone from '@/components/dms/UploadDropzone';
import Toast, { ToastMessage } from '@/components/ui/Toast';
import { useMembership } from '@/components/providers/MembershipProvider';
import { RestrictedNoticeCard } from '@/components/ui/PermissionGuard';
import { SkeletonStatCards, SkeletonDocumentTable } from '@/components/ui/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';

let toastCounter = 0;

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const supabase = createClient();
  const { loading: membershipLoading, can } = useMembership();

  const canUpload = can('upload_documents');
  const canDelete = can('delete_records');

  const addToast = (type: 'success' | 'error', message: string) => {
    const id = ++toastCounter;
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const fetchDocuments = useCallback(async () => {
    const { data } = await supabase
      .from('documents')
      .select('*, contract_documents(contract_id)')
      .order('created_at', { ascending: false });
    setDocuments((data as Document[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleUpload = async (files: File[]) => {
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await fetch('/api/documents/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();

        if (!res.ok) {
          addToast('error', data.error || `Failed to upload "${file.name}".`);
          continue;
        }

        // Trigger OCR text extraction and AWAIT it so expiry_date is saved before we refresh
        if (data.document && data.document.id) {
          await fetch(`/api/documents/${data.document.id}/ocr`, {
            method: 'POST',
          });
        }

        addToast('success', `"${file.name}" uploaded and processed.`);
      } catch (err) {
        console.error('Upload failed:', err);
        addToast('error', `Network error uploading "${file.name}".`);
      }
    }
    await fetchDocuments();
  };

  const handleProcessOcr = async (id: string) => {
    try {
      await fetch(`/api/documents/${id}/ocr`, { method: 'POST' });
      await fetchDocuments();
    } catch (err) {
      console.error('OCR trigger failed:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== id));
        addToast('success', 'Document deleted.');
      } else {
        const body = await res.json().catch(() => ({}));
        addToast('error', body.error || 'You do not have permission to delete this document.');
      }
    } catch {
      addToast('error', 'Network error. Failed to delete document.');
    }
  };

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch =
      !searchQuery.trim() ||
      doc.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
    if (!matchesSearch) return false;
    switch (activeTab) {
      case 'ocr':
        return doc.ocr_status === 'pending' || doc.ocr_status === 'processing' || doc.ocr_status === 'failed';
      case 'expiring':
        return getRetentionStatus(doc.expiry_date) === 'expiring';
      case 'deleted':
        return getRetentionStatus(doc.expiry_date) === 'expired';
      default:
        return true;
    }
  });

  const ocrCount = documents.filter(
    (d) => d.extraction_method === 'ocr' || d.ocr_status === 'done'
  ).length;
  const expiringCount = documents.filter(
    (d) => getRetentionStatus(d.expiry_date) === 'expiring'
  ).length;
  const expiredCount = documents.filter(
    (d) => getRetentionStatus(d.expiry_date) === 'expired'
  ).length;

  const tabs = [
    { id: 'all', label: `All files (${documents.length})` },
    { id: 'ocr', label: 'OCR queue' },
    { id: 'expiring', label: 'Expiring soon' },
    { id: 'deleted', label: 'Deleted' },
  ];

  const isLoading = loading || membershipLoading;

  return (
    <div className="page-wrapper animate-page-enter" style={{ padding: '32px 40px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1
          style={{
            fontSize: '28px',
            fontWeight: 700,
            margin: '0 0 4px 0',
            fontFamily: 'var(--font-serif)',
          }}
        >
          Document Management
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
          All uploaded files with OCR status and retention management
        </p>
      </div>

      {/* Stat cards */}
      {isLoading ? (
        <SkeletonStatCards count={4} />
      ) : (
        <div
          className="card-stat-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          {[
            { label: 'Total Documents', value: documents.length, color: 'var(--accent)' },
            { label: 'OCR Processed', value: ocrCount, color: 'var(--risk-crossdoc-text)' },
            { label: 'Expiring in 30d', value: expiringCount, color: 'var(--retention-expiring)' },
            { label: 'Scheduled Delete', value: expiredCount, color: 'var(--retention-expired)' },
          ].map((stat, idx) => (
            <div
              className="card-stat animate-fade-in"
              style={{ animationDelay: `${idx * 40}ms` }}
              key={stat.label}
            >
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
                {stat.label}
              </div>
              <div style={{ fontSize: '28px', fontWeight: 700, color: stat.color }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab filters + Search */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px',
        }}
      >
        <div className="filter-pill-row" style={{ display: 'flex', gap: '8px' }}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                className={`filter-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                style={{ position: 'relative', background: isActive ? 'transparent' : undefined }}
              >
                {isActive && (
                  <motion.span
                    layoutId="documents-active-tab"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: '99px',
                      background: 'var(--accent-glow)',
                      border: '0.5px solid rgba(26, 26, 26, 0.16)',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: '280px' }}>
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
            placeholder="Search documents..."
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
      </div>

      {/* Table */}
      <div className="surface" style={{ marginBottom: '24px', overflow: 'hidden' }}>
        {isLoading ? (
          <SkeletonDocumentTable rows={5} />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <DocumentTable
                documents={filteredDocs}
                onDelete={canDelete ? handleDelete : undefined}
                onProcess={handleProcessOcr}
              />
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Upload zone (or restricted notice) */}
      {!membershipLoading && (
        canUpload ? (
          <UploadDropzone onUpload={handleUpload} />
        ) : (
          <RestrictedNoticeCard
            title="Document uploads are restricted"
            description="Your organization admin has disabled document uploads for your account."
          />
        )
      )}

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
