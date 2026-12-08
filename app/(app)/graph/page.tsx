'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { GraphNode, GraphEdgeUI } from '@/types';
import KnowledgeGraph from '@/components/graph/KnowledgeGraph';
import NodeDetailPanel from '@/components/graph/NodeDetailPanel';
import { useMembership } from '@/components/providers/MembershipProvider';
import { SkeletonGraphCanvas } from '@/components/ui/Skeleton';
import { Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GraphPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdgeUI[]>([]);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterTypes, setFilterTypes] = useState<Set<string>>(
    new Set(['contract', 'document', 'clause'])
  );
  const supabase = createClient();
  const { membership, loading: membershipLoading, can, isAdmin } = useMembership();
  const canViewAll = can('view_all_contracts');
  const isScopedToOwn = !membershipLoading && Boolean(membership) && !isAdmin && !canViewAll;

  const fetchGraphData = useCallback(async () => {
    // Get contracts (scoped to own uploads when view_all_contracts is false)
    let contractsQuery = supabase.from('contracts').select('id, name, word_count');
    if (membership && !isAdmin && !canViewAll) {
      contractsQuery = contractsQuery.eq('user_id', membership.userId);
    }
    const { data: contracts } = await contractsQuery;
    const visibleContractIds = new Set((contracts || []).map((c) => c.id));

    // Get all documents
    const { data: documents } = await supabase
      .from('documents')
      .select('id, name, file_type');

    // Get clauses only for visible contracts
    const { data: clauses } = visibleContractIds.size > 0
      ? await supabase
          .from('contract_clauses')
          .select('id, clause_text, clause_reference, explanation, contract_id')
          .in('contract_id', Array.from(visibleContractIds))
      : { data: [] };

    // Get AI conflict edges (filtered to visible contracts)
    const { data: graphEdgesRaw } = await supabase
      .from('graph_edges')
      .select('*');
    const graphEdges = (graphEdgesRaw || []).filter(
      (e) => e.source_type !== 'contract' || visibleContractIds.has(e.source_id)
    );

    // Get manual contract-document links (filtered to visible contracts)
    const { data: manualLinks } = visibleContractIds.size > 0
      ? await supabase
          .from('contract_documents')
          .select('*')
          .in('contract_id', Array.from(visibleContractIds))
      : { data: [] };

    const allNodes: GraphNode[] = [
      ...(contracts || []).map((c) => ({
        id: c.id,
        type: 'contract' as const,
        label: c.name,
        description: c.word_count ? `${c.word_count.toLocaleString()} words` : 'Contract Document',
      })),
      ...(documents || []).map((d) => ({
        id: d.id,
        type: 'document' as const,
        label: d.name,
        description: `Linked File (${d.file_type || 'Unknown format'})`,
      })),
      ...(clauses || []).map((c) => ({
        id: c.id,
        type: 'clause' as const,
        label: c.clause_reference || c.clause_text.slice(0, 30) + '...',
        description: c.explanation || c.clause_text,
      })),
    ];

    const allEdges: GraphEdgeUI[] = [
      ...(graphEdges || []).map((e) => ({
        id: e.id,
        source: e.source_id,
        target: e.target_id,
        type: e.edge_type as 'linked' | 'conflict',
      })),
      // Add clause -> contract edges
      ...(clauses || []).map((c) => ({
        id: `clause-${c.id}`,
        source: c.contract_id,
        target: c.id,
        type: 'linked' as const,
      })),
      // Add manual contract -> document edges
      ...(manualLinks || []).map((link) => ({
        id: `manual-link-${link.id}`,
        source: link.contract_id,
        target: link.document_id,
        type: 'linked' as const,
      })),
    ];

    setNodes(allNodes);
    setEdges(allEdges);
    setLoading(false);
  }, [supabase, membership, isAdmin, canViewAll]);

  useEffect(() => {
    if (!membershipLoading) {
      fetchGraphData();
    }
  }, [membershipLoading, fetchGraphData]);

  const toggleFilter = (type: string) => {
    setFilterTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const filteredNodes = nodes.filter((n) => filterTypes.has(n.type));
  const filteredEdges = edges.filter(
    (e) =>
      filteredNodes.some((n) => n.id === e.source) &&
      filteredNodes.some((n) => n.id === e.target)
  );

  const contractCount = nodes.filter((n) => n.type === 'contract').length;
  const documentCount = nodes.filter((n) => n.type === 'document').length;
  const clauseCount = nodes.filter((n) => n.type === 'clause').length;
  const conflictCount = edges.filter((e) => e.type === 'conflict').length;

  return (
    <div style={{ display: 'flex', height: '100dvh', overflow: 'hidden', width: '100%' }}>
      {/* Main graph area */}
      <div className="graph-canvas-wrapper" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        {/* Mobile stat chips — hidden on desktop via CSS */}
        <div className="graph-stat-chips" style={{ display: 'none' }}>
          {[
            { label: 'Contracts', value: contractCount, color: '#F59E0B' },
            { label: 'Documents', value: documentCount, color: '#7C3AED' },
            { label: 'Clauses', value: clauseCount, color: '#15803D' },
            { label: 'Conflicts', value: conflictCount, color: '#DC2626' },
          ].map((s) => (
            <div key={s.label} className="graph-stat-chip">
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: s.color, display: 'inline-block' }} />
              {s.label}: <strong style={{ color: s.color }}>{s.value}</strong>
            </div>
          ))}
        </div>

        {/* Header */}
        <div
          className="graph-page-header"
          style={{
            padding: '20px 32px',
            borderBottom: '0.5px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h1
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  margin: '0 0 4px 0',
                  fontFamily: 'var(--font-serif)',
                }}
              >
                Knowledge Graph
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
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: '13px',
                margin: 0,
              }}
            >
              Visualize relationships between contracts, documents, and clauses
            </p>
          </div>

          {/* Filter pills */}
          <div className="filter-pill-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { type: 'contract', label: 'Contracts', color: '#F59E0B' },
              { type: 'document', label: 'Documents', color: '#7C3AED' },
              { type: 'clause', label: 'Clauses', color: '#15803D' },
            ].map((f) => (
              <button
                key={f.type}
                className={`filter-pill ${filterTypes.has(f.type) ? 'active' : ''}`}
                onClick={() => toggleFilter(f.type)}
                style={{
                  borderColor: filterTypes.has(f.type)
                    ? f.color
                    : undefined,
                }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: f.color,
                    opacity: filterTypes.has(f.type) ? 1 : 0.4,
                    display: 'inline-block',
                  }}
                />
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Graph canvas */}
        <div style={{ flex: 1 }}>
          {loading || membershipLoading ? (
            <SkeletonGraphCanvas />
          ) : (
            <KnowledgeGraph
              nodes={filteredNodes}
              edges={filteredEdges}
              onNodeClick={setSelectedNode}
              selectedNodeId={selectedNode?.id}
              emptyMessage={
                isScopedToOwn
                  ? 'No contracts uploaded by you yet. Ask your admin for "View All Contracts" permission to see organization-wide graph nodes.'
                  : undefined
              }
            />
          )}
        </div>
      </div>

      {/* Right sidebar — desktop only */}
      <div
        className="graph-sidebar"
        style={{
          width: '280px',
          maxWidth: '280px',
          borderLeft: '0.5px solid var(--border)',
          background: 'var(--bg-surface)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
        }}
      >
        <div
          style={{
            padding: '20px',
            borderBottom: '0.5px solid var(--border)',
          }}
        >
          <h3
            style={{
              fontSize: '13px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              margin: '0 0 16px 0',
            }}
          >
            Graph Stats
          </h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            {[
              { label: 'Contracts', value: contractCount, color: '#F59E0B' },
              { label: 'Documents', value: documentCount, color: '#7C3AED' },
              { label: 'Clauses Indexed', value: clauseCount, color: '#15803D' },
              { label: 'Conflicts', value: conflictCount, color: '#DC2626' },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    fontSize: '13px',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '2px',
                      background: stat.color,
                      display: 'inline-block',
                    }}
                  />
                  {stat.label}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: stat.color,
                  }}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Node detail */}
        <div style={{ flex: 1 }}>
          <AnimatePresence mode="wait">
            {selectedNode ? (
              <motion.div
                key={selectedNode.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <NodeDetailPanel
                  node={selectedNode}
                  onClose={() => setSelectedNode(null)}
                />
              </motion.div>
            ) : (
              <motion.div
                key="empty-node"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                style={{
                  padding: '32px 20px',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '13px',
                }}
              >
                Click a node to view details
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile floating detail card — shows when a node is selected, hidden on desktop via CSS */}
      {selectedNode && (
        <div className="graph-bottom-sheet">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '10px' }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '10.5px',
                  fontFamily: 'var(--font-mono)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  marginBottom: '6px',
                  background:
                    selectedNode.type === 'contract'
                      ? 'rgba(245, 158, 11, 0.12)'
                      : selectedNode.type === 'document'
                        ? 'rgba(124, 58, 237, 0.10)'
                        : 'rgba(21, 128, 61, 0.10)',
                  color:
                    selectedNode.type === 'contract'
                      ? '#92400E'
                      : selectedNode.type === 'document'
                        ? '#5B21B6'
                        : '#166534',
                  border: `0.5px solid ${
                    selectedNode.type === 'contract'
                      ? 'rgba(245, 158, 11, 0.35)'
                      : selectedNode.type === 'document'
                        ? 'rgba(124, 58, 237, 0.30)'
                        : 'rgba(21, 128, 61, 0.30)'
                  }`,
                }}
              >
                {selectedNode.type}
              </span>
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  overflowWrap: 'anywhere',
                  wordBreak: 'break-word',
                  lineHeight: 1.35,
                }}
              >
                {selectedNode.label}
              </div>
            </div>
            <button
              className="btn-ghost"
              onClick={() => setSelectedNode(null)}
              aria-label="Close node details"
              style={{ padding: '4px 8px', flexShrink: 0 }}
            >
              ✕
            </button>
          </div>
          {selectedNode.description && (
            <p
              style={{
                fontSize: '13px',
                color: 'var(--text-secondary)',
                margin: 0,
                lineHeight: 1.6,
                background: 'var(--bg-surface)',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '0.5px solid var(--border)',
              }}
            >
              {selectedNode.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
