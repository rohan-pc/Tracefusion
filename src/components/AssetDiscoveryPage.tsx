import React, { useEffect, useRef, useState } from 'react';
import { Play, Search } from 'lucide-react';
import type { DiscoveredAsset } from '../types/tracefusion';

interface AssetDiscoveryPageProps {
  assets: DiscoveredAsset[];
  initialTargetDomain: string;
  initialProfile: string;
  rateLimit: number;
  onRunDiscoveryComplete: (domain: string) => void;
  onOpenInMap: (nodeId?: string) => void;
  onInspectTls: (certCn?: string) => void;
}

const STAGE_NAMES = [
  '1. Scope Validation',
  '2. Subdomain Discovery',
  '3. DNS Resolution',
  '4. HTTP/TLS Probing',
  '5. Observation Processing',
  '6. Snapshot Creation',
];

const STAGE_MESSAGES = [
  'Stage 1/6: Scope Validation...',
  'Stage 2/6: Subdomain Discovery (CT Logs, Passive DNS)...',
  'Stage 3/6: DNS Resolution...',
  'Stage 4/6: HTTP/TLS Probing...',
  'Stage 5/6: Observation Processing...',
];

export const AssetDiscoveryPage: React.FC<AssetDiscoveryPageProps> = ({
  assets,
  initialTargetDomain,
  initialProfile,
  rateLimit,
  onRunDiscoveryComplete,
  onOpenInMap,
  onInspectTls,
}) => {
  const [targetInput, setTargetInput] = useState(initialTargetDomain);
  const [profile, setProfile] = useState(initialProfile);
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [lifecycleFilter, setLifecycleFilter] = useState('all');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id ?? '');

  const [completedStage, setCompletedStage] = useState<number>(6);
  const [isScanning, setIsScanning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setTargetInput(initialTargetDomain);
  }, [initialTargetDomain]);

  useEffect(() => {
    setProfile(initialProfile);
  }, [initialProfile]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const filteredAssets = assets.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.host.toLowerCase().includes(q) ||
      a.ip.toLowerCase().includes(q) ||
      a.technology.toLowerCase().includes(q) ||
      a.sourceShort.toLowerCase().includes(q);
    const matchesScope = scopeFilter === 'all' || a.scopeStatus === scopeFilter;
    const matchesLifecycle =
      lifecycleFilter === 'all' || a.lifecycle === lifecycleFilter;
    return matchesSearch && matchesScope && matchesLifecycle;
  });

  const selectedAsset =
    assets.find((a) => a.id === selectedAssetId) ?? filteredAssets[0] ?? assets[0];

  const handleStartDiscovery = () => {
    if (isScanning) return;
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsScanning(true);
    setCompletedStage(1);
    let step = 1;

    timerRef.current = window.setInterval(() => {
      step += 1;
      if (step >= 6) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setCompletedStage(6);
        setIsScanning(false);
        onRunDiscoveryComplete(targetInput.trim() || 'meridian-sec.io');
      } else {
        setCompletedStage(step);
      }
    }, 380);
  };

  const progressPct = Math.round((completedStage / 6) * 100);
  const stageLabel =
    completedStage >= 6
      ? `Stage 6/6: Snapshot Creation completed (${1476 + assets.length} entities)`
      : STAGE_MESSAGES[completedStage - 1] ?? STAGE_MESSAGES[0];

  const scopeBadgeStyle = (scope: string) => {
    if (scope === 'In-Scope') return 'border-primary/40 text-primary';
    if (scope === 'Pending Verification') return 'border-warning/40 text-warning';
    return 'border-outline-subtle text-on-surface-muted';
  };

  const lifecycleDotAndText = (lc: string) => {
    if (lc === 'Verified') return { dot: 'bg-secondary', text: 'text-secondary' };
    if (lc === 'Discovered') return { dot: 'bg-primary', text: 'text-primary' };
    if (lc === 'Pending Verification') return { dot: 'bg-warning', text: 'text-warning' };
    return { dot: 'bg-on-surface-muted', text: 'text-on-surface-muted' };
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col tf-page-enter">
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Asset Discovery</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Enumerate subdomains, resolve DNS records, and fingerprint external services.
          </p>
        </div>
        <div className="flex items-center gap-md">
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            SNAP-2026-001 · Rate limit: {rateLimit} req/s
          </span>
        </div>
      </header>

      <div className="p-xl flex flex-col gap-xl max-w-[1440px] w-full mx-auto">
        {/* Discovery Configuration & 6-Stage Progress Panel */}
        <section className="bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-md items-end">
            <label className="lg:col-span-5 flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">
                Target Domain / Scope
              </span>
              <input
                type="text"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="e.g. meridian-sec.io, 198.51.100.0/24"
                className="w-full px-md py-sm bg-surface border border-border rounded font-mono text-mono-md text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              />
            </label>
            <label className="lg:col-span-4 flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-surface">Scope Profile</span>
              <select
                value={profile}
                onChange={(e) => setProfile(e.target.value)}
                className="w-full px-md py-sm bg-surface border border-border rounded text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option>Balanced (Passive CT + Active DNS/HTTP)</option>
                <option>Balanced Passive + Active DNS/TLS</option>
                <option>Passive Intelligence Only (Zero Touch)</option>
                <option>Deep Service &amp; TLS Fingerprinting</option>
              </select>
            </label>
            <div className="lg:col-span-3 flex items-center gap-sm">
              <button
                type="button"
                onClick={handleStartDiscovery}
                disabled={isScanning}
                className="w-full inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary hover:opacity-90 active:scale-[0.99] transition-colors duration-state-change cursor-pointer disabled:opacity-60"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-md font-semibold">
                  {isScanning ? 'Running Discovery...' : 'Run Demo Discovery'}
                </span>
              </button>
            </div>
          </div>

          {/* 6-Stage Pipeline Progress */}
          <div className="pt-md border-t border-border flex flex-col gap-sm">
            <div className="flex flex-wrap items-center justify-between gap-sm text-mono-sm font-mono">
              <span className="text-on-surface-muted">{stageLabel}</span>
              <span className="text-primary tabular-nums">{progressPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-secondary overflow-hidden border border-border">
              <div
                className="h-full bg-primary transition-all duration-surface-enter"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-xs pt-xs">
              {STAGE_NAMES.map((stageName, idx) => {
                const done = idx < completedStage;
                return (
                  <div
                    key={stageName}
                    className={`px-sm py-xs rounded-xs border font-label text-label-sm text-center transition-colors ${
                      done
                        ? 'bg-secondary-container/60 border-secondary/30 text-on-secondary-container'
                        : 'bg-surface-secondary border-border text-on-surface-muted'
                    }`}
                  >
                    {stageName}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Discovered Assets Workspace (Table + Right Detail Inspector) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
          <div className="xl:col-span-8 bg-surface-panel border border-border rounded-md overflow-hidden">
            {/* Toolbar */}
            <div className="px-lg py-md border-b border-border bg-surface-secondary flex flex-wrap items-center justify-between gap-md">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search
                  className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search hostname, IP, tech..."
                  className="w-full pl-9 pr-md py-xs bg-surface border border-border rounded text-body-md text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </div>
              <div className="flex flex-wrap items-center gap-sm">
                <select
                  aria-label="Filter by scope status"
                  value={scopeFilter}
                  onChange={(e) => setScopeFilter(e.target.value)}
                  className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Scope States</option>
                  <option value="In-Scope">In-Scope</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Excluded">Excluded</option>
                </select>
                <select
                  aria-label="Filter by lifecycle"
                  value={lifecycleFilter}
                  onChange={(e) => setLifecycleFilter(e.target.value)}
                  className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Lifecycle States</option>
                  <option value="Verified">Verified</option>
                  <option value="Discovered">Discovered</option>
                  <option value="Pending Verification">Pending Verification</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Hostname</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">IP Address</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">HTTP / Scope</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Lifecycle</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Technology</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Source</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredAssets.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-lg py-xl text-center font-body text-body-md text-on-surface-muted"
                      >
                        No discovered assets match the active search or filters.
                      </td>
                    </tr>
                  ) : (
                    filteredAssets.map((asset) => {
                      const isSelected = selectedAsset?.id === asset.id;
                      const lcStyle = lifecycleDotAndText(asset.lifecycle);

                      return (
                        <tr
                          key={asset.id}
                          tabIndex={0}
                          onClick={() => setSelectedAssetId(asset.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedAssetId(asset.id);
                            }
                          }}
                          className={`cursor-pointer transition-colors duration-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                            isSelected ? 'bg-surface-elevated' : 'hover:bg-surface-elevated'
                          }`}
                        >
                          <td
                            className={`px-md py-md font-mono text-mono-sm ${
                              isSelected ? 'text-primary' : 'text-on-surface'
                            }`}
                          >
                            {asset.host}
                          </td>
                          <td
                            className={`px-md py-md font-mono text-mono-sm tabular-nums ${
                              asset.lifecycle === 'Inactive'
                                ? 'text-on-surface-muted'
                                : 'text-on-surface'
                            }`}
                          >
                            {asset.ip}
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <span
                              className={`px-sm py-xs rounded-sm font-mono text-mono-sm ${asset.httpBadgeClass}`}
                            >
                              {asset.httpCode}
                            </span>
                            <span
                              className={`ml-1 px-sm py-xs rounded-xs border font-label text-label-sm ${scopeBadgeStyle(
                                asset.scopeStatus
                              )}`}
                            >
                              {asset.scopeStatus}
                            </span>
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-xs font-label text-label-sm ${lcStyle.text}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${lcStyle.dot}`} />
                              {asset.lifecycle}
                            </span>
                          </td>
                          <td
                            className={`px-md py-md text-body-sm ${
                              asset.technology === 'Unknown'
                                ? 'text-on-surface-muted'
                                : 'text-on-surface'
                            }`}
                          >
                            {asset.technology}
                          </td>
                          <td className="px-md py-md text-body-sm text-on-surface-muted whitespace-nowrap">
                            {asset.sourceShort}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Lifecycle Legend + Pagination */}
            <div className="px-lg py-md border-t border-border bg-surface-secondary flex flex-wrap items-center justify-between gap-md">
              <div className="flex flex-wrap items-center gap-sm font-mono text-mono-sm text-on-surface-muted">
                <span>Lifecycle:</span>
                <span className="text-primary">Discovered</span>
                <span>→</span>
                <span className="text-warning">Pending Verification</span>
                <span>→</span>
                <span className="text-secondary">Verified</span>
                <span>→</span>
                <span className="text-on-surface-muted">Inactive</span>
              </div>
              <span className="font-body text-body-sm text-on-surface-muted tabular-nums">
                Showing {filteredAssets.length} of {(1476 + assets.length).toLocaleString()} assets
              </span>
            </div>
          </div>

          {/* Right-Side Asset Detail Inspector */}
          {selectedAsset && (
            <aside
              aria-label="Asset detail inspector"
              className="xl:col-span-4 bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg"
            >
              <header className="pb-md border-b border-border flex items-start justify-between gap-md">
                <div className="flex flex-col gap-xs min-w-0">
                  <span className="font-label text-label-sm uppercase text-primary">
                    Selected Asset
                  </span>
                  <h2 className="font-mono text-mono-md text-on-surface font-medium truncate">
                    {selectedAsset.host}
                  </h2>
                </div>
                <div className="flex flex-col items-end gap-xs shrink-0">
                  <span
                    className={`px-sm py-xs rounded-sm font-mono text-mono-sm ${selectedAsset.httpBadgeClass}`}
                  >
                    {selectedAsset.httpLabel}
                  </span>
                  <span
                    className={`px-sm py-0.5 rounded-xs border font-label text-label-sm ${scopeBadgeStyle(
                      selectedAsset.scopeStatus
                    )}`}
                  >
                    {selectedAsset.scopeStatus}
                  </span>
                </div>
              </header>

              <dl className="grid grid-cols-2 gap-md text-body-sm">
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">IP Address</dt>
                  <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {selectedAsset.ip}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Technology</dt>
                  <dd className="text-on-surface">{selectedAsset.technology}</dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">DNS Status</dt>
                  <dd className="text-secondary font-medium">{selectedAsset.dnsStatus}</dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Discovery Source</dt>
                  <dd className="text-on-surface">{selectedAsset.discoverySource}</dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">First Observed</dt>
                  <dd className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {selectedAsset.firstObserved}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Last Observed</dt>
                  <dd className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {selectedAsset.lastObserved}
                  </dd>
                </div>
              </dl>

              <div className="pt-md border-t border-border flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  Related Evidence
                </span>
                <div className="p-sm rounded bg-surface-secondary border border-border flex items-center justify-between font-mono text-mono-sm">
                  <span className="text-primary">{selectedAsset.evidenceId}</span>
                  <span className="px-sm py-0.5 rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-sm">
                    {selectedAsset.confidence}
                  </span>
                </div>
              </div>

              <div className="pt-md border-t border-border flex flex-col gap-sm">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  Observed Open Ports &amp; Banners
                </span>
                <div className="bg-surface-secondary border border-border rounded p-md font-mono text-mono-sm text-on-surface flex flex-col gap-xs">
                  {selectedAsset.ports.map((portLine, idx) => (
                    <div
                      key={portLine}
                      className={idx > 0 ? 'text-on-surface-muted' : 'text-on-surface'}
                    >
                      {portLine}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-md border-t border-border flex items-center gap-sm">
                <button
                  type="button"
                  onClick={() => onOpenInMap(selectedAsset.mapNodeId)}
                  className="flex-1 text-center px-md py-sm rounded bg-surface-elevated border border-border text-on-surface font-label text-label-md hover:bg-surface-hover cursor-pointer"
                >
                  Open in Map
                </button>
                <button
                  type="button"
                  onClick={() => onInspectTls(selectedAsset.certCn)}
                  className="flex-1 text-center px-md py-sm rounded bg-surface-elevated border border-border text-on-surface font-label text-label-md hover:bg-surface-hover cursor-pointer"
                >
                  Inspect TLS
                </button>
              </div>
            </aside>
          )}
        </section>
      </div>
    </main>
  );
};
