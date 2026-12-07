'use client';

import { useEffect, useState, use, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Contract, RiskResult, Document, PipelineState } from '@/types';
import ContractViewer from '@/components/contract/ContractViewer';
import Toast, { ToastMessage } from '@/components/ui/Toast';
import { useMembership } from '@/components/providers/MembershipProvider';
import { AccessRestricted } from '@/components/ui/PermissionGuard';
import { SkeletonContractViewer } from '@/components/ui/Skeleton';

let toastCounter = 0;

export default function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [contract, setContract] = useState<Contract | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [risks, setRisks] = useState<RiskResult[]>([]);
  const [linkedDocs, setLinkedDocs] = useState<Document[]>([]);
  const [availableDocs, setAvailableDocs] = useState<Document[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pipeline, setPipeline] = useState<PipelineState[]>([
    { step: 'text-extract', status: 'pending', label: 'Text Ready' },
    { step: 'ocr-docs', status: 'pending', label: 'Docs Linked' },
    { step: 'gemini-analysis', status: 'pending', label: 'AI Analysis' },
    { step: 'risks-ready', status: 'pending', label: 'Risks Found' },
  ]);
  const supabase = createClient();
  const { membership, loading: membershipLoading, can, isAdmin } = useMembership();

  const canAnalyze = can('run_analysis');
  const canViewAll = can('view_all_contracts');

  const addToast = (type: 'success' | 'error', message: string) => {
    const idNum = ++toastCounter;
    setToasts((prev) => [...prev, { id: idNum, type, message }]);
  };

  const dismissToast = (toastId: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  };

  const fetchData = useCallback(async () => {
    const { data: contractData } = await supabase
      .from('contracts')
      .select('*')
      .eq('id', id)
      .single();

    if (contractData) {
      // Enforce view_all_contracts for direct URL access
      if (membership && !isAdmin && !canViewAll && contractData.user_id !== membership.userId) {
        setAccessDenied(true);
        setLoading(false);
        return;
      }

      setAccessDenied(false);
      setContract(contractData);

      setPipeline((prev) =>
        prev.map((p) =>
          p.step === 'text-extract'
            ? { ...p, status: contractData.raw_text ? 'done' : 'pending' }
            : p
        )
      );
    }

    // Fetch risks via server API (also self-heals legacy clauses missing org_id for staff)
    const risksRes = await fetch(`/api/contracts/${id}/risks`);
    const risksJson = risksRes.ok ? await risksRes.json() : { clauses: [] };
    const clauseData = risksJson.clauses as any[] | undefined;

    if (clauseData && clauseData.length > 0) {
      setRisks(
        clauseData.map((c) => ({
          clause_text: c.clause_text,
          clause_reference: c.clause_reference,
          risk_type: c.risk_type || 'other',
          severity: c.severity || 'low',
          explanation: c.explanation || '',
        })) as RiskResult[]
      );

      setPipeline((prev) =>
        prev.map((p) => {
          if (p.step === 'gemini-analysis' || p.step === 'risks-ready') {
            return { ...p, status: 'done' };
          }
          return p;
        })
      );
    }

    // Fetch linked documents
    const { data: links } = await supabase
      .from('contract_documents')
      .select('document_id')
      .eq('contract_id', id);

    const linkedIds = new Set(links?.map((l) => l.document_id) || []);

    if (links && links.length > 0) {
      const docIds = Array.from(linkedIds);
      const { data: docs } = await supabase
        .from('documents')
        .select('*')
        .in('id', docIds);

      if (docs) {
        setLinkedDocs(docs as Document[]);
        setPipeline((prev) =>
          prev.map((p) =>
            p.step === 'ocr-docs'
              ? {
                  ...p,
                  status: docs.every((d) => d.ocr_status === 'done')
                    ? 'done'
                    : 'pending',
                }
              : p
          )
        );
      }
    } else {
      setLinkedDocs([]);
    }

    // Fetch available documents to link
    const { data: allDocs } = await supabase.from('documents').select('*');
    if (allDocs) {
      setAvailableDocs(allDocs.filter((d) => !linkedIds.has(d.id)) as Document[]);
    }

    setLoading(false);
  }, [supabase, id, membership, isAdmin, canViewAll]);

  useEffect(() => {
    if (!membershipLoading) {
      fetchData();
    }
  }, [membershipLoading, fetchData]);

  const handleLinkDocument = async (documentId: string) => {
    try {
      const res = await fetch(`/api/contracts/${id}/link-document`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        addToast('error', body.error || 'Failed to link document.');
        return;
      }
      addToast('success', 'Document linked to contract.');
      fetchData();
    } catch (err) {
      console.error('Failed to link document:', err);
      addToast('error', 'Network error linking document.');
    }
  };

  const handleAnalyze = async () => {
    if (!canAnalyze) {
      addToast('error', 'You do not have permission to run AI analysis.');
      return;
    }

    setAnalyzing(true);
    setPipeline((prev) =>
      prev.map((p) =>
        p.step === 'gemini-analysis' ? { ...p, status: 'processing' } : p
      )
    );

    try {
      const res = await fetch(`/api/contracts/${id}/analyze`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.risks) {
        setRisks(data.risks);
        setPipeline((prev) =>
          prev.map((p) => {
            if (p.step === 'gemini-analysis' || p.step === 'risks-ready') {
              return { ...p, status: 'done' };
            }
            return p;
          })
        );
        addToast('success', `Analysis complete — ${data.risks.length} clause(s) flagged.`);
      } else {
        throw new Error(data.error || 'Analysis failed. Please try again.');
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Analysis failed. Please try again.';
      console.error('Analysis failed:', err);
      addToast('error', message);
      setPipeline((prev) =>
        prev.map((p) =>
          p.step === 'gemini-analysis' ? { ...p, status: 'error' } : p
        )
      );
    }

    setAnalyzing(false);
  };

  const handleExportReport = async () => {
    if (!contract) return;
    setExporting(true);
    try {
      const res = await fetch(`/api/reports/${id}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format: 'txt' }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        addToast('error', body.error || 'Failed to export report.');
        setExporting(false);
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${contract.name.replace(/\.pdf$/i, '')}-risk-report.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      addToast('success', 'Risk report exported.');
    } catch {
      addToast('error', 'Network error exporting report.');
    }
    setExporting(false);
  };

  if (loading || membershipLoading) {
    return <SkeletonContractViewer />;
  }

  if (accessDenied) {
    return (
      <AccessRestricted
        title="Contract Access Restricted"
        description="You only have permission to view contracts you uploaded. Ask your organization admin to enable View All Contracts if you need access."
      />
    );
  }

  if (!contract) {
    return (
      <AccessRestricted
        title="Contract Not Found"
        description="This contract may have been deleted or does not belong to your organization."
      />
    );
  }

  return (
    <>
      <ContractViewer
        contractName={contract.name}
        contractText={contract.raw_text || ''}
        risks={risks}
        linkedDocuments={linkedDocs}
        availableDocuments={availableDocs}
        pipeline={pipeline}
        expiryDate={contract.expiry_date}
        onAnalyze={handleAnalyze}
        onLinkDocument={handleLinkDocument}
        onExport={handleExportReport}
        analyzing={analyzing}
        exporting={exporting}
        canAnalyze={canAnalyze}
      />
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
