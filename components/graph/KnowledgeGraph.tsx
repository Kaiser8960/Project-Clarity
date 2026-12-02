'use client';

import { GraphNode, GraphEdgeUI } from '@/types';
import dynamic from 'next/dynamic';
import { useCallback, useRef, useEffect, useState, useMemo } from 'react';
import { SkeletonGraphCanvas } from '@/components/ui/Skeleton';

// react-force-graph-2d requires exactly this dynamic import pattern for Next.js app router 
// to prevent window is not defined errors during SSR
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
  contract: { border: '#F59E0B', fill: 'rgba(245, 158, 11, 0.12)', text: '#B45309' },
  document: { border: '#7C3AED', fill: 'rgba(124, 58, 237, 0.10)', text: '#5B21B6' },
  clause:   { border: '#15803D', fill: 'rgba(21, 128, 61, 0.10)',  text: '#15803D' },
};

const EDGE_COLORS = {
  linked: '#059669',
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
  const [cursor, setCursor] = useState<'default' | 'pointer'>('default');

  // Memoize graphData so node object identity is stable between renders.
  // D3 mutates node objects to add x/y/vx/vy — recreating objects every render
  // causes those mutations to be lost, breaking hit detection and position tracking.
  const graphData = useMemo(() => ({
    nodes: nodes.map(n => ({
      ...n,
      val: n.type === 'contract' ? 3.5 : n.type === 'document' ? 2.5 : 1.5,
    })),
    links: edges.map(e => ({ ...e, source: e.source, target: e.target })),
  }), [nodes, edges]);

  // Resize observer to keep the graph canvas perfectly responsive
  useEffect(() => {
    if (containerRef.current) {
      const resizeObserver = new ResizeObserver((entries) => {
        if (entries[0]) {
          const { width, height } = entries[0].contentRect;
          setDimensions({ width, height });
        }
      });
      resizeObserver.observe(containerRef.current);
      return () => resizeObserver.disconnect();
    }
  }, []);

  // Pre-configure link distance BEFORE the engine starts so spacing is correct on the first frame.
  // Using onEngineStop caused the graph to start squished and expand later — this prevents that.
  useEffect(() => {
    if (graphRef.current && graphData.nodes.length > 0) {
      const force = graphRef.current.d3Force('link');
      if (force) {
        force.distance(180);
      }
      const chargeForce = graphRef.current.d3Force('charge');
      if (chargeForce) {
        chargeForce.strength(-120);
      }
    }
  }, [graphData.nodes.length]);

  // Manual click handler — bypasses react-force-graph-2d's internal hit detection entirely.
  // The library's canvas-based hit detection is unreliable when nodeCanvasObject uses dark
  // fill colors that blend with the canvas background. Instead, we convert the click's screen
  // coordinates to graph coordinates via the library's own API, then find the nearest node.
  const handleManualClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!graphRef.current || !onNodeClick) return;

    const rect = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;

    // Convert screen pixel position → graph coordinate space
    const { x: gx, y: gy } = graphRef.current.screen2GraphCoords(screenX, screenY);

    // Find the node closest to the click within its visual radius (+8px buffer)
    let closestNode: any = null;
    let closestDist = Infinity;

    for (const node of graphData.nodes as any[]) {
      if (node.x == null || node.y == null) continue;
      const dist = Math.sqrt((node.x - gx) ** 2 + (node.y - gy) ** 2);
      const hitRadius = node.val * 4 + 8;
      if (dist <= hitRadius && dist < closestDist) {
        closestNode = node;
        closestDist = dist;
      }
    }

    if (closestNode) {
      onNodeClick(closestNode as GraphNode);
    }
  }, [graphData.nodes, onNodeClick]);

  // Manual hover handler — updates cursor to pointer when over a node
  const handleMouseMove = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!graphRef.current) return;

    const rect = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
    const screenX = event.clientX - rect.left;
    const screenY = event.clientY - rect.top;

    const { x: gx, y: gy } = graphRef.current.screen2GraphCoords(screenX, screenY);

    const isOverNode = (graphData.nodes as any[]).some((node) => {
      if (node.x == null || node.y == null) return false;
      const dist = Math.sqrt((node.x - gx) ** 2 + (node.y - gy) ** 2);
      return dist <= node.val * 4 + 8;
    });

    setCursor(isOverNode ? 'pointer' : 'default');
  }, [graphData.nodes]);

  return (
    <div
      ref={containerRef}
      onClick={handleManualClick}
      onMouseMove={handleMouseMove}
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
          nodeLabel="label"
          nodeColor={(node: any) => NODE_COLORS[node.type as keyof typeof NODE_COLORS]?.fill || '#999'}
          nodeCanvasObject={(node: any, ctx, globalScale) => {
            const label = node.label.length > 22 ? node.label.slice(0, 20) + '…' : node.label;
            const fontSize = 12 / globalScale;
            ctx.font = `${fontSize}px "DM Mono", monospace`;

            const colors = NODE_COLORS[node.type as keyof typeof NODE_COLORS];
            const isSelected = selectedNodeId === node.id;
            const radius = node.val * 4;

            // Optional glow effect for selected nodes
            if (isSelected) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + 4 / globalScale, 0, 2 * Math.PI, false);
              ctx.fillStyle = colors.border;
              ctx.globalAlpha = 0.3;
              ctx.fill();
              ctx.globalAlpha = 1;
            }

            // Draw core node circle
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
            ctx.fillStyle = colors.fill;
            ctx.fill();
            ctx.lineWidth = isSelected ? 2 / globalScale : 1 / globalScale;
            ctx.strokeStyle = colors.border;
            ctx.stroke();

            // Draw text label below the node with generous spacing
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = colors.text;
            ctx.fillText(label, node.x, node.y + radius + fontSize * 1.4);
          }}
          linkColor={(link: any) => EDGE_COLORS[link.type as keyof typeof EDGE_COLORS] || '#999'}
          linkWidth={(link: any) => link.type === 'conflict' ? 2 : 1}
          linkLineDash={(link: any) => link.type === 'conflict' ? [4, 4] : null}
          d3AlphaDecay={0.02}
          d3VelocityDecay={0.3}
          warmupTicks={100}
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
          background: 'rgba(255, 255, 255, 0.95)',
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
    </div>
  );
}
