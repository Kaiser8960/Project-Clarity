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
  const graphRef = useRef<any>(null);
  const hasAutoFitRef = useRef(false);
  const [cursor, setCursor] = useState<'default' | 'pointer'>('default');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Memoize graphData so D3's x/y/vx/vy mutations remain stable between renders
  const graphData = useMemo(() => ({
    nodes: nodes.map((n) => ({
      ...n,
      val: n.type === 'contract' ? 3.8 : n.type === 'document' ? 2.8 : 1.7,
    })),
    links: edges.map((e) => ({ ...e, source: e.source, target: e.target })),
  }), [nodes, edges]);

  // Reset auto-fit when node set changes substantially
  useEffect(() => {
    hasAutoFitRef.current = false;
  }, [nodes.length]);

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

  // Configure force spacing & smooth damping
  useEffect(() => {
    if (graphRef.current && graphData.nodes.length > 0) {
      const linkForce = graphRef.current.d3Force('link');
      if (linkForce) {
        linkForce.distance((link: any) => (link.type === 'conflict' ? 165 : 130));
      }
      const chargeForce = graphRef.current.d3Force('charge');
      if (chargeForce) {
        chargeForce.strength(-220);
      }
    }
  }, [graphData.nodes.length]);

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
          if (currentZoom < 1.35) {
            graphRef.current.zoom(1.45, 450);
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
    graphRef.current.zoomToFit(450, 60);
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
          onEngineStop={() => {
            if (!hasAutoFitRef.current && graphRef.current) {
              hasAutoFitRef.current = true;
              graphRef.current.zoomToFit(450, 60);
            }
          }}
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const colors = NODE_COLORS[node.type as keyof typeof NODE_COLORS];
            if (!colors || node.x == null || node.y == null) return;

            const isSelected = selectedNodeId === node.id;
            const isHovered = hoveredNodeId === node.id;
            const radius = node.val * 4;

            // Soft halo for selected or hovered node
            if (isSelected || isHovered) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + (isSelected ? 6 : 4) / globalScale, 0, 2 * Math.PI, false);
              ctx.fillStyle = colors.border;
              ctx.globalAlpha = isSelected ? 0.22 : 0.12;
              ctx.fill();
              ctx.globalAlpha = 1;
            }

            // Core node circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
            ctx.fillStyle = colors.fill;
            ctx.fill();
            ctx.lineWidth = (isSelected ? 2.2 : isHovered ? 1.7 : 1.2) / globalScale;
            ctx.strokeStyle = colors.border;
            ctx.stroke();

            // Zoom-aware crisp pill label (always show contracts/docs; show clauses when zoomed in or active)
            const showLabel =
              node.type !== 'clause' || globalScale >= 0.75 || isSelected || isHovered;
            if (!showLabel) return;

            const rawLabel = node.label || '';
            const label = rawLabel.length > 24 ? rawLabel.slice(0, 22) + '…' : rawLabel;
            const fontSize = Math.max(9, Math.min(13, 12 / globalScale));
            ctx.font = `${isSelected || isHovered ? 600 : 500} ${fontSize}px "DM Mono", monospace`;

            const textWidth = ctx.measureText(label).width;
            const padX = 5 / globalScale;
            const padY = 2.5 / globalScale;
            const labelY = node.y + radius + fontSize * 1.15;

            // Crisp pill background behind label so edges never obscure text
            const pillX = node.x - textWidth / 2 - padX;
            const pillY = labelY - fontSize / 2 - padY;
            const pillW = textWidth + padX * 2;
            const pillH = fontSize + padY * 2;
            const pillR = 4 / globalScale;

            ctx.beginPath();
            ctx.roundRect(pillX, pillY, pillW, pillH, pillR);
            ctx.fillStyle = isSelected ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.88)';
            ctx.fill();
            ctx.lineWidth = 0.6 / globalScale;
            ctx.strokeStyle = isSelected ? colors.border : 'rgba(0, 0, 0, 0.08)';
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = colors.text;
            ctx.fillText(label, node.x, labelY);
          }}
          linkColor={(link: any) => EDGE_COLORS[link.type as keyof typeof EDGE_COLORS] || '#999'}
          linkWidth={(link: any) => (link.type === 'conflict' ? 2 : 1.1)}
          linkLineDash={(link: any) => (link.type === 'conflict' ? [5, 4] : null)}
          linkDirectionalParticles={(link: any) => (link.type === 'conflict' ? 2 : 0)}
          linkDirectionalParticleWidth={2.5}
          linkDirectionalParticleSpeed={0.004}
          d3AlphaDecay={0.025}
          d3VelocityDecay={0.35}
          warmupTicks={60}
          cooldownTicks={120}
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

      {/* Legend overlay */}
      <div
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '16px',
          background: 'rgba(255, 255, 255, 0.94)',
          border: '0.5px solid var(--border)',
          borderRadius: '8px',
          padding: '10px 14px',
          backdropFilter: 'blur(8px)',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-secondary)',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          pointerEvents: 'none',
          boxShadow: 'var(--shadow)',
        }}
      >
        <span style={{ color: 'var(--text-muted)', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '2px' }}>
          Legend
        </span>
        {[
          { color: '#F59E0B', label: 'Contract' },
          { color: '#7C3AED', label: 'Linked Document' },
          { color: '#15803D', label: 'Risk Clause' },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: color, flexShrink: 0, display: 'inline-block', border: `1.5px solid ${color}` }} />
            {label}
          </div>
        ))}
        <div style={{ borderTop: '0.5px solid var(--border)', marginTop: '2px', paddingTop: '6px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '18px', height: '1.5px', background: '#059669', display: 'inline-block', flexShrink: 0 }} />
            Linked
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '18px', height: '0px', display: 'inline-block', flexShrink: 0, borderTop: '2px dashed #DC2626', boxSizing: 'border-box' }} />
            Conflict
          </div>
        </div>
      </div>

      {/* Floating Zoom / Fit controls */}
      {nodes.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            bottom: '16px',
            right: '16px',
            display: 'flex',
            flexDirection: 'column',
            background: 'rgba(255, 255, 255, 0.94)',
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
