'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import type { GraphData } from '@/lib/types';
import { Activity, Network, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const GraphVisualization = dynamic(() => import('@/components/GraphVisualization'), { ssr: false });

export default function GraphPage() {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterSuspicious, setFilterSuspicious] = useState(false);

  useEffect(() => {
    fetch('/api/graph')
      .then(r => r.json())
      .then(data => setGraphData(data))
      .finally(() => setLoading(false));
  }, []);

  const displayData: GraphData | null = graphData
    ? filterSuspicious
      ? {
          nodes: graphData.nodes.filter(n =>
            graphData.edges.some(e => e.hasSuspicious && (e.source === n.id || e.target === n.id))
          ),
          edges: graphData.edges.filter(e => e.hasSuspicious),
        }
      : graphData
    : null;

  const suspiciousEdges = graphData?.edges.filter(e => e.hasSuspicious).length ?? 0;
  const suspiciousNodes = graphData
    ? new Set(
        graphData.edges
          .filter(e => e.hasSuspicious)
          .flatMap(e => [e.source, e.target])
      ).size
    : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#1e2d47] bg-[#0a0f1e] shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Network className="w-5 h-5 text-blue-400" />
              Transaction Network Graph
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Force-directed graph · {graphData?.nodes.length ?? 0} accounts · {graphData?.edges.length ?? 0} flow edges
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Stats */}
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                {suspiciousEdges} suspicious flows
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                {suspiciousNodes} high-risk nodes
              </span>
            </div>

            {/* Filter toggle */}
            <button
              onClick={() => setFilterSuspicious(f => !f)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                filterSuspicious
                  ? 'bg-red-500/20 border-red-500/40 text-red-400'
                  : 'border-[#1e2d47] text-slate-400 hover:border-slate-600'
              }`}
            >
              {filterSuspicious ? '⚠ Suspicious only' : 'Show all'}
            </button>
          </div>
        </div>
      </div>

      {/* Instructions bar */}
      <div className="px-6 py-2 bg-[#0d1526]/50 border-b border-[#1e2d47]/50 shrink-0">
        <p className="text-[11px] text-slate-600">
          Drag nodes to rearrange · Scroll to zoom · Click a node to inspect · Red edges = suspicious flows · Edge thickness = transaction volume
        </p>
      </div>

      {/* Graph area */}
      <div className="flex-1 relative overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
            <Activity className="w-6 h-6 animate-spin" />
            <p className="text-sm">Building network graph…</p>
          </div>
        ) : displayData ? (
          <GraphVisualization data={displayData} />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-600">No graph data</div>
        )}
      </div>

      {/* Pattern info panel */}
      {!loading && (
        <div className="px-6 py-3 border-t border-[#1e2d47] bg-[#0a0f1e] shrink-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <p className="text-slate-500 mb-1 font-medium uppercase tracking-wider text-[10px]">Structuring</p>
              <p className="text-slate-300">John Smith → Dragon Industries (12 transfers, $9.4K–9.85K, Jan 2025)</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1 font-medium uppercase tracking-wider text-[10px]">Layering Chain</p>
              <p className="text-slate-300">Dragon → Apex → Sunrise → Prime Capital (Feb–Apr 2025)</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1 font-medium uppercase tracking-wider text-[10px]">Integration</p>
              <p className="text-slate-300">Prime Capital → Global Remittance → John Smith ($197K "consulting fee")</p>
            </div>
            <div>
              <p className="text-slate-500 mb-1 font-medium uppercase tracking-wider text-[10px]">Velocity Spike</p>
              <p className="text-slate-300">Marcus Williams: 25 transfers to UAE in March 2025 (normally 2/month)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
