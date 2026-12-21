import React, { useEffect, useState } from 'react';
import { Search, Plus, Minus, Focus } from 'lucide-react';
import { MAP_EDGES, MAP_NODES } from '../data/tracefusionData';

interface InfrastructureMapPageProps {
  initialSelectedNodeId?: string;
}

const CONFIDENCE_CLASSES: Record<string, string> = {
  'Direct Match': 'bg-success-container text-on-success-container',
  Corroborated: 'bg-primary-container text-on-primary-container',
  Possible: 'bg-warning-container text-on-warning-container',
  Weak: 'bg-surface-elevated text-on-surface-muted border border-border',
};

export const InfrastructureMapPage: React.FC<InfrastructureMapPageProps> = ({
  initialSelectedNodeId,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    initialSelectedNodeId || 'sub2'
  );
  const [selectedRelId, setSelectedRelId] = useState<string>('rel-root-sub2');
  const [scale, setScale] = useState<number>(1);
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [nodeSearch, setNodeSearch] = useState<string>('');

  useEffect(() => {
    if (initialSelectedNodeId) {
      const node = MAP_NODES.find((n) => n.id === initialSelectedNodeId);
      if (node) {
        setSelectedNodeId(node.id);
        if (node.relations[0]) {
          setSelectedRelId(node.relations[0].relId);
        }
      }
    }
  }, [initialSelectedNodeId]);

  const activeNode =
    MAP_NODES.find((n) => n.id === selectedNodeId) ?? MAP_NODES[2];
  const activeRel =
    MAP_EDGES.find((e) => e.id === selectedRelId) ?? MAP_EDGES[1];

  const handleSelectNode = (nodeId: string) => {
    const node = MAP_NODES.find((n) => n.id === nodeId);
    if (!node) return;
    setSelectedNodeId(nodeId);
    if (node.relations[0]) {
      setSelectedRelId(node.relations[0].relId);
    }
  };

  const q = nodeSearch.trim().toLowerCase();

  return (
    <main className="flex-1 min-w-0 flex flex-col tf-page-enter">
      {/* Header */}
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Infrastructure Map
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Interactive relationship graph across domains, IPs, ASNs, certificates, and services.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-md">
          <div className="relative">
            <Search
              className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={nodeSearch}
              onChange={(e) => setNodeSearch(e.target.value)}
              placeholder="Search nodes..."
              className="pl-9 pr-md py-xs bg-surface-panel border border-border rounded text-body-sm text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <select
            aria-label="Filter by asset type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-md py-xs bg-surface-panel border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="all">All Entity Types</option>
            <option value="domain">Root Domains</option>
            <option value="subdomain">Subdomains</option>
            <option value="ip">IP Addresses</option>
            <option value="asn">Autonomous Systems</option>
            <option value="cert">TLS Certificates</option>
            <option value="service">Services</option>
          </select>
        </div>
      </header>

      {/* Workspace Grid: Graph Canvas (8 cols) + Relationship Details Panel (4 cols) */}
      <div className="p-xl flex-1 grid grid-cols-1 xl:grid-cols-12 gap-lg items-stretch max-w-[1440px] w-full mx-auto">
        {/* Dark Graph Canvas */}
        <section
          aria-label="Infrastructure relationship canvas"
          className="xl:col-span-8 tf-graph-grid border border-border rounded-md relative overflow-hidden min-h-[640px] flex flex-col justify-between"
        >
          {/* Top-Left Disclaimer & Zoom Controls */}
          <div className="p-md flex flex-wrap items-center justify-between gap-md z-10 pointer-events-none">
            <div className="px-md py-xs rounded bg-surface-panel/95 border border-border pointer-events-auto">
              <span className="font-body text-body-sm text-on-surface-muted">
                Observed technical linkage only — inferred relationships do not imply ownership or causality.
              </span>
            </div>
            <div className="flex items-center gap-xs bg-surface-panel border border-border rounded p-xs pointer-events-auto">
              <button
                type="button"
                onClick={() => setScale((s) => Math.min(1.45, Number((s + 0.12).toFixed(2))))}
                aria-label="Zoom in"
                className="w-7 h-7 rounded-sm hover:bg-surface-elevated text-on-surface flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.12).toFixed(2))))}
                aria-label="Zoom out"
                className="w-7 h-7 rounded-sm hover:bg-surface-elevated text-on-surface flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setScale(1)}
                aria-label="Fit to view"
                title="Fit to view"
                className="px-sm h-7 rounded-sm hover:bg-surface-elevated text-on-surface-muted hover:text-on-surface flex items-center gap-xs font-label text-label-sm cursor-pointer"
              >
                <Focus className="w-4 h-4" />
                <span>Fit</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG Graph */}
          <div className="flex-1 flex items-center justify-center overflow-hidden px-sm">
            <svg
              viewBox="0 0 840 500"
              className="w-full h-full transition-transform duration-surface-enter"
              style={{ transform: `scale(${scale})` }}
            >
              {/* Direct Observation Edges (Solid) & Inferred Edges (Dashed) */}
              <g fill="none">
                {MAP_EDGES.map((edge) => {
                  const isSelected = edge.id === selectedRelId;
                  return (
                    <line
                      key={edge.id}
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke={edge.stroke}
                      strokeWidth={isSelected ? 2.6 : edge.inferred ? 1.5 : 1.6}
                      strokeOpacity={isSelected ? 1 : edge.strokeOpacity}
                      className={`cursor-pointer ${edge.inferred ? 'tf-edge-flow' : ''}`}
                      onClick={() => setSelectedRelId(edge.id)}
                    />
                  );
                })}
              </g>

              {/* Graph Nodes */}
              {MAP_NODES.map((node) => {
                const matchType = typeFilter === 'all' || node.type === typeFilter;
                const matchQuery = !q || node.searchLabel.includes(q);
                const visibleOpacity = matchType && matchQuery ? 1 : 0.22;
                const isSelected = node.id === selectedNodeId;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    style={{ opacity: visibleOpacity }}
                    className="cursor-pointer transition-opacity duration-state-change"
                    onClick={() => handleSelectNode(node.id)}
                  >
                    <rect
                      width={node.width}
                      height={node.height}
                      rx="6"
                      fill={isSelected ? '#1B293B' : node.fill}
                      stroke={isSelected ? '#36C5F0' : node.stroke}
                      strokeWidth={isSelected ? 2.2 : node.strokeWidth}
                    />
                    <text
                      x="14"
                      y="21"
                      fill={isSelected ? '#36C5F0' : node.accentText}
                      fontFamily="Inter, sans-serif"
                      fontSize="10"
                      fontWeight="600"
                    >
                      {node.typeBadge}
                    </text>
                    <text
                      x="14"
                      y="38"
                      fill="#E8EEF6"
                      fontFamily="JetBrains Mono, monospace"
                      fontSize="11"
                    >
                      {node.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend Bar */}
          <div className="px-lg py-sm border-t border-border bg-surface-panel/95 flex flex-wrap items-center justify-between gap-md text-body-sm">
            <div className="flex flex-wrap items-center gap-md">
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <span className="w-2.5 h-2.5 rounded-xs bg-primary" />
                Root / Selected
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <span className="w-2.5 h-2.5 rounded-xs bg-secondary" />
                Subdomain / Service
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <span className="w-2.5 h-2.5 rounded-xs bg-on-surface-muted" />
                IP / ASN
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <span className="w-2.5 h-2.5 rounded-xs bg-warning" />
                TLS Cert
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <span className="w-2.5 h-2.5 rounded-xs bg-critical" />
                Flagged
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-md border-l border-border pl-md">
              <span className="inline-flex items-center gap-xs text-on-surface">
                <svg width="22" height="6" viewBox="0 0 22 6" aria-hidden="true">
                  <line x1="0" y1="3" x2="22" y2="3" stroke="#36C5F0" strokeWidth="2" />
                </svg>
                <span>Direct Observation</span>
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <svg width="22" height="6" viewBox="0 0 22 6" aria-hidden="true">
                  <line
                    x1="0"
                    y1="3"
                    x2="22"
                    y2="3"
                    stroke="#91A0B5"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                </svg>
                <span>Inferred Relationship</span>
              </span>
            </div>
          </div>
        </section>

        {/* Right-Side Relationship Details Panel */}
        <aside
          aria-label="Selected node details"
          className="xl:col-span-4 bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg"
        >
          <header className="pb-md border-b border-border flex flex-col gap-xs">
            <span className="font-label text-label-sm uppercase text-primary">
              {activeNode.typeBadge}
            </span>
            <h2 className="font-mono text-mono-md text-on-surface font-medium">
              {activeNode.fullTitle}
            </h2>
          </header>

          <dl className="flex flex-col gap-md text-body-sm">
            <div className="flex items-center justify-between">
              <dt className="text-on-surface-muted">First Observed</dt>
              <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                {activeNode.firstObserved}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-on-surface-muted">Last Verified</dt>
              <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                {activeNode.lastVerified}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-on-surface-muted">Evidence Confidence</dt>
              <dd>
                <span
                  className={`px-sm py-xs rounded-sm font-label text-label-sm ${
                    CONFIDENCE_CLASSES[activeNode.confidence] ?? CONFIDENCE_CLASSES.Weak
                  }`}
                >
                  {activeNode.confidence}
                </span>
              </dd>
            </div>
          </dl>

          <div className="pt-md border-t border-border flex flex-col gap-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              Connected Relationships
            </span>
            <div className="flex flex-col gap-xs">
              {activeNode.relations.map((rel) => {
                const isActive = rel.relId === selectedRelId;
                return (
                  <button
                    key={rel.relId}
                    type="button"
                    onClick={() => setSelectedRelId(rel.relId)}
                    className={`w-full text-left p-sm rounded border flex items-center justify-between hover:bg-surface-hover transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-surface-elevated border-primary/50'
                        : 'bg-surface-secondary border-border'
                    }`}
                  >
                    <span
                      className={`font-body text-body-sm ${
                        isActive ? 'text-on-surface' : 'text-on-surface-muted'
                      }`}
                    >
                      {rel.label}
                    </span>
                    <span
                      className={`font-mono text-mono-sm ${
                        rel.target.includes('Serial') ? 'text-warning' : 'text-primary'
                      }`}
                    >
                      {rel.target}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Relationship Inspection Card */}
          <div className="pt-md border-t border-border flex flex-col gap-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Relationship Detail
              </span>
              <span
                className={`px-sm py-xs rounded-sm font-label text-label-sm ${
                  activeRel.classification === 'Direct Observation'
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-elevated text-on-surface-muted border border-border'
                }`}
              >
                {activeRel.classification}
              </span>
            </div>
            <dl className="p-md rounded bg-surface-secondary border border-border flex flex-col gap-sm text-body-sm">
              <div className="flex items-center justify-between gap-sm">
                <dt className="text-on-surface-muted">Source Node</dt>
                <dd className="font-mono text-mono-sm text-on-surface truncate">
                  {activeRel.src}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-sm">
                <dt className="text-on-surface-muted">Destination Node</dt>
                <dd className="font-mono text-mono-sm text-primary truncate">
                  {activeRel.dst}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-sm">
                <dt className="text-on-surface-muted">Relationship Type</dt>
                <dd className="font-body text-body-sm text-on-surface">{activeRel.type}</dd>
              </div>
              <div className="flex items-center justify-between gap-sm">
                <dt className="text-on-surface-muted">Evidence Source</dt>
                <dd className="font-mono text-mono-sm text-on-surface">{activeRel.source}</dd>
              </div>
              <div className="flex items-center justify-between gap-sm">
                <dt className="text-on-surface-muted">Observed At</dt>
                <dd className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  {activeRel.time}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </main>
  );
};
