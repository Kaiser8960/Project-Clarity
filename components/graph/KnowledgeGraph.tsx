'use client';

import { GraphNode, GraphEdgeUI } from '@/types';
import dynamic from 'next/dynamic';
import { useCallback, useRef, useEffect, useState, useMemo } from 'react';
import { Plus, Minus, Maximize2 } from 'lucide-react';
import { SkeletonGraphCanvas } from '@/components/ui/Skeleton';

// react-force-graph-2d requires dynamic import with ssr: false for Next.js App Router
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => <SkeletonGraphCanvas />,
});

interface KnowledgeGraphProps {
  nodes: GraphNode[];
  edges: GraphEdgeUI[];
  onNodeClick?: (node: GraphNode) => void;
  selectedNodeId?: string | null;
  emptyMessage?: string;
}

const NODE_COLORS = {
  contract: { border: '#F59E0B', fill: 'rgba(245, 158, 11, 0.14)', text: '#92400E' },
  document: { border: '#7C3AED', fill: 'rgba(124, 58, 237, 0.12)', text: '#5B21B6' },
  clause:   { border: '#15803D', fill: 'rgba(21, 128, 61, 0.12)',  text: '#166534' },
};

const EDGE_COLORS = {
  linked: 'rgba(5, 150, 105, 0.55)',
  conflict: '#DC2626',
};

export default function KnowledgeGraph({
  nodes,
  edges,
  onNodeClick,
  selectedNodeId,
  emptyMessage,
}: KnowledgeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Track the mounted ForceGraph2D instance via state + ref so forces ALWAYS apply
  // immediately once the dynamic import finishes mounting (fixes first-load clumping).
  const graphRef = useRef<any>(null);
  const [graphInstance, setGraphInstance] = useState<any>(null);
  const hasAutoFitRef = useRef(false);

  // Cache settled node coordinates across filter toggles so nodes stay in place
  const positionCacheRef = useRef<Map<string, { x: number; y: number }>>(new Map());

  const [cursor, setCursor] = useState<'default' | 'pointer'>('default');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Detect the exact frame ForceGraph2D finishes dynamic-import mounting
  useEffect(() => {
    if (nodes.length === 0 || graphInstance) return;
    let rafId = 0;
    const checkMounted = () => {
      if (graphRef.current) {
        setGraphInstance(graphRef.current);
      } else {
        rafId = requestAnimationFrame(checkMounted);
      }
    };
    rafId = requestAnimationFrame(checkMounted);
    return () => cancelAnimationFrame(rafId);
  }, [nodes.length, graphInstance]);

  // Build deterministic initial layout (contracts spaced evenly; children fanned in a ring)
  // while restoring cached positions for any node we've already laid out.
  const graphData = useMemo(() => {
    const cache = positionCacheRef.current;

    const contractNodes = nodes.filter((n) => n.type === 'contract');
    const contractCenters = new Map<string, { x: number; y: number }>();

    const cols = Math.min(3, Math.max(1, contractNodes.length));
    const spacingX = 390;
    const spacingY = 340;

    contractNodes.forEach((c, i) => {
      const existing = cache.get(c.id);
      if (existing) {
        contractCenters.set(c.id, existing);
        return;
      }
      const col = i % cols;
      const row = Math.floor(i / cols);
      const totalInRow = Math.min(cols, contractNodes.length - row * cols);
      const x = (col - (totalInRow - 1) / 2) * spacingX;
      const y = row * spacingY;
      contractCenters.set(c.id, { x, y });
    });

    // Map each non-contract node to its parent contract (if linked)
    const parentContractByNode = new Map<string, string>();
    for (const e of edges) {
      if (contractCenters.has(e.source) && !contractCenters.has(e.target)) {
        parentContractByNode.set(e.target, e.source);
      } else if (contractCenters.has(e.target) && !contractCenters.has(e.source)) {
        parentContractByNode.set(e.source, e.target);
      }
    }

    // Group children by parent contract so they fan evenly in a ring
    const childrenByParent = new Map<string, string[]>();
    const orphanNodes: string[] = [];
    for (const n of nodes) {
      if (n.type === 'contract') continue;
      const parent = parentContractByNode.get(n.id);
      if (parent) {
        const list = childrenByParent.get(parent) || [];
        list.push(n.id);
        childrenByParent.set(parent, list);
      } else {
        orphanNodes.push(n.id);
      }
    }

    const seededNodes = nodes.map((n) => {
      const val = n.type === 'contract' ? 3.8 : n.type === 'document' ? 2.8 : 1.7;
      const cached = cache.get(n.id);
      if (cached) {
        return { ...n, val, x: cached.x, y: cached.y };
      }

      if (n.type === 'contract') {
        const center = contractCenters.get(n.id) || { x: 0, y: 0 };
        return { ...n, val, x: center.x, y: center.y };
      }

      const parent = parentContractByNode.get(n.id);
      if (parent) {
        const center = contractCenters.get(parent) || { x: 0, y: 0 };
        const siblings = childrenByParent.get(parent) || [n.id];
        const idx = siblings.indexOf(n.id);
        const angle = (idx / Math.max(1, siblings.length)) * 2 * Math.PI - Math.PI / 2;
        const ringRadius = n.type === 'document' ? 145 : 130;
        return {
          ...n,
          val,
          x: center.x + Math.cos(angle) * ringRadius,
          y: center.y + Math.sin(angle) * ringRadius,
        };
      }

      // Standalone nodes (e.g. unlinked documents or when Contracts filter is off)
      const orphanIdx = orphanNodes.indexOf(n.id);
      const orphanCols = Math.min(5, Math.max(1, orphanNodes.length));
      const oCol = orphanIdx % orphanCols;
      const oRow = Math.floor(orphanIdx / orphanCols);
      return {
        ...n,
        val,
        x: (oCol - (Math.min(orphanCols, orphanNodes.length - oRow * orphanCols) - 1) / 2) * 140,
        y: (contractNodes.length > 0 ? 220 : 0) + oRow * 120,
      };
    });

    return {
      nodes: seededNodes,
      links: edges.map((e) => ({ ...e, source: e.source, target: e.target })),
    };
  }, [nodes, edges]);

  // Pre-compute directly connected neighbors for hover/selection focus highlighting
  const activeFocusId = hoveredNodeId ?? selectedNodeId ?? null;
  const connectedNodeIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeFocusId) return set;
    set.add(activeFocusId);
    for (const e of edges) {
      if (e.source === activeFocusId) set.add(e.target);
      if (e.target === activeFocusId) set.add(e.source);
    }
    return set;
  }, [activeFocusId, edges]);

  // Save current positions into the cache
  const saveNodePositions = useCallback(() => {
    const cache = positionCacheRef.current;
    for (const n of graphData.nodes as any[]) {
      if (typeof n.x === 'number' && typeof n.y === 'number') {
        cache.set(n.id, { x: n.x, y: n.y });
      }
    }
  }, [graphData.nodes]);

  // Resize observer to keep the graph canvas responsive
  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries[0]) {
        const { width, height } = entries[0].contentRect;
        if (width > 0 && height > 0) {
          setDimensions({ width, height });
        }
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Configure force spacing immediately when ForceGraph2D mounts OR graphData changes
  useEffect(() => {
    if (!graphInstance || graphData.nodes.length === 0) return;

    const linkForce = graphInstance.d3Force('link');
    if (linkForce) {
      linkForce.distance((link: any) => (link.type === 'conflict' ? 165 : 135));
    }
    const chargeForce = graphInstance.d3Force('charge');
    if (chargeForce) {
      chargeForce.strength(-260);
    }

    // Reheat simulation with our configured forces so the very first render is well-spaced
    graphInstance.d3ReheatSimulation?.();
  }, [graphInstance, graphData]);

  // Helper: find node under pointer using graph coordinates
  const findNodeAtEvent = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!graphRef.current) return null;
      const rect = event.currentTarget.getBoundingClientRect();
      const screenX = event.clientX - rect.left;
      const screenY = event.clientY - rect.top;
      const { x: gx, y: gy } = graphRef.current.screen2GraphCoords(screenX, screenY);

      let closestNode: any = null;
      let closestDist = Infinity;

      for (const node of graphData.nodes as any[]) {
        if (node.x == null || node.y == null) continue;
        const dist = Math.sqrt((node.x - gx) ** 2 + (node.y - gy) ** 2);
        const hitRadius = node.val * 4 + 10;
        if (dist <= hitRadius && dist < closestDist) {
          closestNode = node;
          closestDist = dist;
        }
      }
      return closestNode;
    },
    [graphData.nodes]
  );

  // Smooth camera glide + select on click
  const handleManualClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!onNodeClick) return;
      const closestNode = findNodeAtEvent(event);
      if (closestNode) {
        onNodeClick(closestNode as GraphNode);
        if (graphRef.current && closestNode.x != null && closestNode.y != null) {
          graphRef.current.centerAt(closestNode.x, closestNode.y, 450);
          const currentZoom = graphRef.current.zoom?.() ?? 1;
          if (currentZoom < 1.25) {
            graphRef.current.zoom(1.35, 450);
          }
        }
      }
    },
    [findNodeAtEvent, onNodeClick]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const hovered = findNodeAtEvent(event);
      setCursor(hovered ? 'pointer' : 'default');
      setHoveredNodeId(hovered ? hovered.id : null);
    },
    [findNodeAtEvent]
  );

  const handleZoomIn = () => {
    if (!graphRef.current) return;
    const z = graphRef.current.zoom?.() ?? 1;
    graphRef.current.zoom(z * 1.35, 300);
  };

  const handleZoomOut = () => {
    if (!graphRef.current) return;
    const z = graphRef.current.zoom?.() ?? 1;
    graphRef.current.zoom(Math.max(0.25, z / 1.35), 300);
  };

  const handleFitView = () => {
    if (!graphRef.current) return;
    graphRef.current.zoomToFit(450, 100);
  };

  return (
    <div
      ref={containerRef}
      onClick={handleManualClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setCursor('default');
        setHoveredNodeId(null);
      }}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        background: 'var(--bg-primary)',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        cursor,
      }}
    >
      {nodes.length > 0 ? (
        <ForceGraph2D
          ref={graphRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeLabel=""
          nodeColor={(node: any) => NODE_COLORS[node.type as keyof typeof NODE_COLORS]?.fill || '#999'}
          onNodeDragEnd={() => saveNodePositions()}
          onEngineStop={() => {
            saveNodePositions();
            if (!hasAutoFitRef.current && graphRef.current) {
              hasAutoFitRef.current = true;
              graphRef.current.zoomToFit(450, 100);
            }
          }}
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const colors = NODE_COLORS[node.type as keyof typeof NODE_COLORS];
            if (!colors || node.x == null || node.y == null) return;

            const isSelected = selectedNodeId === node.id;
            const isHovered = hoveredNodeId === node.id;
            const isDimmed = Boolean(activeFocusId) && !connectedNodeIds.has(node.id);
            const radius = node.val * 4;

            ctx.save();
            if (isDimmed) {
              ctx.globalAlpha = 0.22;
            }

            // Soft halo for selected or hovered node
            if (isSelected || isHovered) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + (isSelected ? 6 : 4) / globalScale, 0, 2 * Math.PI, false);
              ctx.fillStyle = colors.border;
              ctx.globalAlpha = isSelected ? 0.22 : 0.12;
              ctx.fill();
              ctx.globalAlpha = isDimmed ? 0.22 : 1;
            }

            // Core node circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
            ctx.fillStyle = colors.fill;
            ctx.fill();
            ctx.lineWidth = (isSelected ? 2.2 : isHovered ? 1.7 : 1.2) / globalScale;
            ctx.strokeStyle = colors.border;
            ctx.stroke();

            // Zoom-aware crisp pill label (stays proportional at all zoom levels)
            const showLabel =
              node.type !== 'clause' || globalScale >= 0.7 || isSelected || isHovered;
            if (!showLabel) {
              ctx.restore();
              return;
            }

            const rawLabel = node.label || '';
            const label = rawLabel.length > 24 ? rawLabel.slice(0, 22) + '…' : rawLabel;
            // Keep screen-space label size consistent (~11px) so zoomed-in labels never swell over nodes
            const fontSize = Math.max(3.5, Math.min(13, 11 / globalScale));
            ctx.font = `${isSelected || isHovered ? 600 : 500} ${fontSize}px "DM Mono", monospace`;

            const textWidth = ctx.measureText(label).width;
            const padX = 5 / globalScale;
            const padY = 2.5 / globalScale;
            const labelY = node.y + radius + fontSize * 1.15;

            const pillX = node.x - textWidth / 2 - padX;
            const pillY = labelY - fontSize / 2 - padY;
            const pillW = textWidth + padX * 2;
            const pillH = fontSize + padY * 2;
            const pillR = 4 / globalScale;

            ctx.beginPath();
            ctx.roundRect(pillX, pillY, pillW, pillH, pillR);
            ctx.fillStyle = isSelected ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.9)';
            ctx.fill();
            ctx.lineWidth = 0.6 / globalScale;
            ctx.strokeStyle = isSelected ? colors.border : 'rgba(0, 0, 0, 0.08)';
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = colors.text;
            ctx.fillText(label, node.x, labelY);

            ctx.restore();
          }}
          linkColor={(link: any) => {
            const src = typeof link.source === 'object' ? link.source.id : link.source;
            const tgt = typeof link.target === 'object' ? link.target.id : link.target;
            if (activeFocusId && src !== activeFocusId && tgt !== activeFocusId) {
              return 'rgba(160, 160, 160, 0.16)';
            }
            return EDGE_COLORS[link.type as keyof typeof EDGE_COLORS] || '#999';
          }}
          linkWidth={(link: any) => {
            const src = typeof link.source === 'object' ? link.source.id : link.source;
            const tgt = typeof link.target === 'object' ? link.target.id : link.target;
            const isHighlighted = activeFocusId && (src === activeFocusId || tgt === activeFocusId);
            if (link.type === 'conflict') return isHighlighted ? 2.6 : 2;
            return isHighlighted ? 1.8 : 1.1;
          }}
          linkLineDash={(link: any) => (link.type === 'conflict' ? [5, 4] : null)}
          linkDirectionalParticles={(link: any) => (link.type === 'conflict' ? 2 : 0)}
          linkDirectionalParticleWidth={2.5}
          linkDirectionalParticleSpeed={0.004}
          d3AlphaDecay={0.03}
          d3VelocityDecay={0.38}
          warmupTicks={40}
          cooldownTicks={90}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: 'var(--text-muted)',
            fontSize: '14px',
            textAlign: 'center',
            maxWidth: '340px',
            lineHeight: 1.6,
          }}
        >
          {emptyMessage ? (
            emptyMessage
          ) : (
            <>
              No graph data yet.<br />
              Upload contracts and run analysis to build the graph.
            </>
          )}
        </div>
      )}

      {/* Compact Legend overlay */}
      <div
        className="graph-legend"
        style={{
          position: 'absolute',
          bottom: '14px',
          left: '14px',
          background: 'rgba(255, 255, 255, 0.92)',
          border: '0.5px solid var(--border)',
          borderRadius: '8px',
          padding: '8px 12px',
          backdropFilter: 'blur(8px)',
          fontSize: '10.5px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          pointerEvents: 'none',
          boxShadow: 'var(--shadow)',
        }}
      >
        <span style={{ color: 'var(--text-muted)', fontSize: '9.5px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '1px' }}>
          Legend
        </span>
        {[
          { color: '#F59E0B', label: 'Contract' },
          { color: '#7C3AED', label: 'Document' },
          { color: '#15803D', label: 'Clause' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color, flexShrink: 0, display: 'inline-block' }} />
            {label}
          </div>
        ))}
        <div style={{ borderTop: '0.5px solid var(--border)', marginTop: '2px', paddingTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: '14px', height: '1.5px', background: '#059669', display: 'inline-block', flexShrink: 0 }} />
            Linked
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <span style={{ width: '14px', height: '0px', display: 'inline-block', flexShrink: 0, borderTop: '1.5px dashed #DC2626', boxSizing: 'border-box' }} />
            Conflict
          </div>
        </div>
      </div>

      {/* Floating Zoom / Fit controls */}
      {nodes.length > 0 && (
        <div
          className="graph-zoom-controls"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            bottom: '14px',
            right: '14px',
            display: 'flex',
            flexDirection: 'column',
            background: 'rgba(255, 255, 255, 0.92)',
            border: '0.5px solid var(--border)',
            borderRadius: '8px',
            backdropFilter: 'blur(8px)',
            boxShadow: 'var(--shadow)',
            overflow: 'hidden',
          }}
        >
          {[
            { icon: <Plus size={14} />, onClick: handleZoomIn, title: 'Zoom in' },
            { icon: <Minus size={14} />, onClick: handleZoomOut, title: 'Zoom out' },
            { icon: <Maximize2 size={13} />, onClick: handleFitView, title: 'Fit graph to view' },
          ].map((btn, i) => (
            <button
              key={btn.title}
              type="button"
              onClick={btn.onClick}
              title={btn.title}
              className="btn-ghost"
              style={{
                padding: '8px',
                borderRadius: 0,
                borderTop: i > 0 ? '0.5px solid var(--border)' : 'none',
                color: 'var(--text-secondary)',
                justifyContent: 'center',
              }}
            >
              {btn.icon}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
