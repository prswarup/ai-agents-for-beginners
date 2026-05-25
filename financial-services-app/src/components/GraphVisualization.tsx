'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { GraphData, GraphNode, GraphEdge, RiskLevel } from '@/lib/types';

interface SimNode extends d3.SimulationNodeDatum {
  id: string;
  label: string;
  type: 'individual' | 'organization';
  riskLevel: RiskLevel;
  riskScore: number;
  country: string;
  countryCode: string;
  volume: number;
  txnCount: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  id: string;
  totalAmount: number;
  transactionCount: number;
  hasSuspicious: boolean;
}

const RISK_COLOR: Record<RiskLevel, string> = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`;
  return `$${n}`;
}

interface TooltipState {
  x: number;
  y: number;
  content: React.ReactNode;
}

export default function GraphVisualization({ data }: { data: GraphData }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [selected, setSelected] = useState<SimNode | null>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || !data.nodes.length) return;

    const W = containerRef.current.clientWidth || 900;
    const H = containerRef.current.clientHeight || 600;

    // Clear
    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3
      .select(svgRef.current)
      .attr('width', W)
      .attr('height', H)
      .style('background', 'transparent');

    // Arrow markers
    const defs = svg.append('defs');
    ['normal', 'suspicious'].forEach(kind => {
      defs
        .append('marker')
        .attr('id', `arrow-${kind}`)
        .attr('viewBox', '0 -5 10 10')
        .attr('refX', 38)
        .attr('refY', 0)
        .attr('markerWidth', 6)
        .attr('markerHeight', 6)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-5L10,0L0,5')
        .attr('fill', kind === 'suspicious' ? '#ef4444' : '#3b82f6')
        .attr('opacity', 0.7);
    });

    const g = svg.append('g');

    // Zoom
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.25, 4])
      .on('zoom', e => g.attr('transform', e.transform.toString()));
    svg.call(zoom);
    // no manual translate — forceCenter handles centering

    // Clone data to avoid mutating props
    const nodes: SimNode[] = data.nodes.map(n => ({ ...n }));
    const links: SimLink[] = data.edges.map(e => ({
      ...e,
      source: e.source,
      target: e.target,
    }));

    const sim = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(links)
          .id(d => d.id)
          .distance(d => (d.hasSuspicious ? 100 : 130))
          .strength(0.6)
      )
      .force('charge', d3.forceManyBody<SimNode>().strength(-600))
      .force('center', d3.forceCenter(W / 2, H / 2))
      .force('collision', d3.forceCollide<SimNode>().radius(d => (d.type === 'organization' ? 34 : 26)));

    // Edge lines
    const edgeG = g.append('g').attr('class', 'edges');
    const linkSel = edgeG
      .selectAll<SVGLineElement, SimLink>('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', d => (d.hasSuspicious ? '#ef4444' : '#3b82f6'))
      .attr('stroke-opacity', d => (d.hasSuspicious ? 0.7 : 0.35))
      .attr('stroke-width', d => Math.max(1, Math.min(6, Math.log10(d.totalAmount / 1000 + 1) * 1.5)))
      .attr('marker-end', d => `url(#arrow-${d.hasSuspicious ? 'suspicious' : 'normal'})`)
      .style('cursor', 'pointer')
      .on('mouseenter', (event, d) => {
        setTooltip({
          x: event.offsetX + 12,
          y: event.offsetY - 8,
          content: (
            <div className="space-y-0.5">
              <div className="font-semibold text-white">Transaction Flow</div>
              <div className="text-slate-400 text-[11px]">{fmt(d.totalAmount)} · {d.transactionCount} txn{d.transactionCount > 1 ? 's' : ''}</div>
              {d.hasSuspicious && (
                <div className="text-red-400 text-[11px] font-medium">⚠ Suspicious</div>
              )}
            </div>
          ),
        });
      })
      .on('mouseleave', () => setTooltip(null));

    // Node groups
    const nodeG = g.append('g').attr('class', 'nodes');
    const nodeSel = nodeG
      .selectAll<SVGGElement, SimNode>('g')
      .data(nodes)
      .enter()
      .append('g')
      .style('cursor', 'pointer')
      .call(
        d3
          .drag<SVGGElement, SimNode>()
          .on('start', (event, d) => {
            if (!event.active) sim.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) sim.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      )
      .on('click', (_e, d) => setSelected(d))
      .on('mouseenter', (event, d) => {
        setTooltip({
          x: event.offsetX + 14,
          y: event.offsetY - 10,
          content: (
            <div className="space-y-0.5">
              <div className="font-semibold text-white">{d.label}</div>
              <div className="text-slate-400 text-[11px]">{d.country} · {d.type}</div>
              <div className="text-slate-400 text-[11px]">Volume: {fmt(d.volume)}</div>
              <div className="text-slate-400 text-[11px]">Transactions: {d.txnCount}</div>
              <div className="text-[11px]" style={{ color: RISK_COLOR[d.riskLevel] }}>
                Risk: {d.riskLevel.toUpperCase()} ({d.riskScore})
              </div>
            </div>
          ),
        });
      })
      .on('mouseleave', () => setTooltip(null));

    // Outer glow ring for high-risk
    nodeSel
      .filter(d => d.riskLevel === 'critical' || d.riskLevel === 'high')
      .append('circle')
      .attr('r', d => (d.type === 'organization' ? 34 : 26))
      .attr('fill', 'none')
      .attr('stroke', d => RISK_COLOR[d.riskLevel])
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.4)
      .attr('stroke-dasharray', '4 3');

    // Main circle
    nodeSel
      .append('circle')
      .attr('r', d => (d.type === 'organization' ? 28 : 20))
      .attr('fill', d => RISK_COLOR[d.riskLevel])
      .attr('fill-opacity', 0.18)
      .attr('stroke', d => RISK_COLOR[d.riskLevel])
      .attr('stroke-width', 2);

    // Icon text
    nodeSel
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('fill', d => RISK_COLOR[d.riskLevel])
      .attr('font-size', d => (d.type === 'organization' ? '11px' : '9px'))
      .attr('font-weight', 'bold')
      .text(d => (d.type === 'organization' ? 'ORG' : 'IND'));

    // Label
    nodeSel
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', d => (d.type === 'organization' ? 40 : 32))
      .attr('fill', '#cbd5e1')
      .attr('font-size', '10px')
      .attr('font-weight', '500')
      .text(d => (d.label.length > 18 ? d.label.slice(0, 16) + '…' : d.label));

    // Country code badge
    nodeSel
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('y', d => (d.type === 'organization' ? 50 : 42))
      .attr('fill', '#475569')
      .attr('font-size', '9px')
      .text(d => d.countryCode);

    // Tick
    sim.on('tick', () => {
      linkSel
        .attr('x1', d => (d.source as SimNode).x ?? 0)
        .attr('y1', d => (d.source as SimNode).y ?? 0)
        .attr('x2', d => (d.target as SimNode).x ?? 0)
        .attr('y2', d => (d.target as SimNode).y ?? 0);

      nodeSel.attr('transform', d => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    return () => { sim.stop(); };
  }, [data]);

  return (
    <div ref={containerRef} id="graph-container" className="relative w-full h-full">
      <svg ref={svgRef} className="w-full h-full" />

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute pointer-events-none z-20 bg-[#0d1526] border border-[#1e2d47] rounded-lg px-3 py-2 shadow-xl text-xs max-w-[200px]"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.content}
        </div>
      )}

      {/* Selected node panel */}
      {selected && (
        <div className="absolute top-3 right-3 z-10 bg-[#0d1526] border border-[#1e2d47] rounded-xl p-4 w-56 shadow-xl animate-fade-in">
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Selected</span>
            <button
              onClick={() => setSelected(null)}
              className="text-slate-500 hover:text-white text-xs leading-none"
            >
              ✕
            </button>
          </div>
          <p className="text-sm font-bold text-white mb-1">{selected.label}</p>
          <p className="text-xs text-slate-400 mb-3">{selected.country}</p>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Type</span>
              <span className="text-slate-300 capitalize">{selected.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Risk Score</span>
              <span style={{ color: RISK_COLOR[selected.riskLevel] }} className="font-bold">
                {selected.riskScore} / 100
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Volume</span>
              <span className="text-slate-300">{fmt(selected.volume)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Transactions</span>
              <span className="text-slate-300">{selected.txnCount}</span>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 bg-[#0d1526]/90 border border-[#1e2d47] rounded-lg px-3 py-2 text-[10px] space-y-1">
        {Object.entries(RISK_COLOR).map(([level, color]) => (
          <div key={level} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-slate-400 capitalize">{level} risk</span>
          </div>
        ))}
        <div className="border-t border-[#1e2d47] pt-1 mt-1">
          <div className="flex items-center gap-2">
            <div className="w-5 h-0.5 bg-red-500" />
            <span className="text-slate-400">Suspicious flow</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="w-5 h-0.5 bg-blue-500 opacity-50" />
            <span className="text-slate-400">Normal flow</span>
          </div>
        </div>
      </div>
    </div>
  );
}
