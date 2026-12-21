import React, { useState } from 'react';
import {
  Globe,
  Clock,
  Bell,
  Plus,
  Server,
  Network,
  Compass,
  Shield,
  X,
} from 'lucide-react';
import {
  ACTIVITY_DATASETS,
  OVERVIEW_CHANGES,
  OVERVIEW_FINDINGS,
} from '../data/tracefusionData';
import type {
  ActivityRange,
  NotificationItem,
  PageId,
  ScopeFilterValue,
} from '../types/tracefusion';

interface OverviewPageProps {
  scopeFilter: ScopeFilterValue;
  onChangeScopeFilter: (val: ScopeFilterValue) => void;
  onNavigate: (page: PageId) => void;
  onLaunchDiscovery: (domain: string, profile: string) => void;
  onInspectFinding: (findingId: string) => void;
  totalAssetsCount: number;
  findingsCount: number;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

const X_COORDS = [85, 185, 285, 385, 485, 585, 675];

function yFor(val: number): number {
  return Math.round(185 - (Math.min(40, Math.max(0, val)) / 40) * 165);
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  scopeFilter,
  onChangeScopeFilter,
  onNavigate,
  onLaunchDiscovery,
  onInspectFinding,
  totalAssetsCount,
  findingsCount,
  notifications,
  onMarkAllRead,
}) => {
  const [range, setRange] = useState<ActivityRange>('30d');
  const [activeIndex, setActiveIndex] = useState<number>(6);
  const [discoveryModalOpen, setDiscoveryModalOpen] = useState(false);
  const [discoveryTarget, setDiscoveryTarget] = useState('meridian-sec.io');
  const [discoveryProfile, setDiscoveryProfile] = useState(
    'Balanced Passive + Active DNS/TLS'
  );
  const [notifOpen, setNotifOpen] = useState(false);

  const dataset = ACTIVITY_DATASETS[range];
  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredChanges =
    scopeFilter === 'all'
      ? OVERVIEW_CHANGES
      : OVERVIEW_CHANGES.filter((c) => c.scopeKey === scopeFilter);

  const filteredFindings =
    scopeFilter === 'all'
      ? OVERVIEW_FINDINGS
      : OVERVIEW_FINDINGS.filter((f) => f.scopeKey === scopeFilter);

  const scopeMetrics =
    scopeFilter === 'all'
      ? { total: totalAssetsCount, activeHosts: 318, newlyDiscovered: 19, findings: findingsCount }
      : scopeFilter === 'prod'
      ? { total: 964, activeHosts: 214, newlyDiscovered: 13, findings: 9 }
      : { total: 518, activeHosts: 104, newlyDiscovered: 6, findings: 5 };

  let steppedPath = '';
  X_COORDS.forEach((x, idx) => {
    const y = yFor(dataset.changes[idx]);
    if (idx === 0) {
      steppedPath = `M ${x} ${y}`;
    } else {
      steppedPath += ` H ${x} V ${y}`;
    }
  });

  const severityBadgeClass = (sev: string) => {
    switch (sev) {
      case 'Critical':
        return 'bg-critical-container text-on-critical-container';
      case 'High':
      case 'Medium':
        return 'bg-warning-container text-on-warning-container';
      case 'Low':
        return 'bg-primary-container text-on-primary-container';
      default:
        return 'bg-surface-elevated text-on-surface-muted border border-border';
    }
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col tf-page-enter">
      {/* Top Header */}
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <div className="flex items-center gap-md">
            <h1 className="font-headline text-headline-lg text-on-surface">Overview</h1>
            <span
              role="status"
              className="inline-flex items-center px-sm py-xs rounded-sm bg-surface-elevated text-on-surface-muted border border-border"
            >
              <span className="font-label text-label-sm">DEMO TELEMETRY</span>
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-muted">
            Monitor your external digital infrastructure.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-md">
          {/* Scope Selector */}
          <div className="flex items-center gap-sm bg-surface-panel border border-border rounded px-md py-xs">
            <Globe className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
            <select
              aria-label="Current scope"
              value={scopeFilter}
              onChange={(e) => onChangeScopeFilter(e.target.value as ScopeFilterValue)}
              className="bg-transparent border-0 p-0 pr-lg font-mono text-mono-sm text-on-surface focus:outline-none focus:ring-0 cursor-pointer"
            >
              <option value="all" className="bg-surface-panel text-on-surface">
                meridian-sec.io (All Scopes)
              </option>
              <option value="prod" className="bg-surface-panel text-on-surface">
                prod-edge.meridian-sec.io
              </option>
              <option value="pay" className="bg-surface-panel text-on-surface">
                pay-gw.meridian-sec.io
              </option>
            </select>
          </div>

          {/* Last Scan Timestamp */}
          <div className="hidden sm:flex items-center gap-xs px-md py-xs rounded bg-surface-panel border border-border">
            <Clock className="w-[15px] h-[15px] text-on-surface-muted shrink-0" aria-hidden="true" />
            <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
              SNAP-2026-001 · 2026-12-18 04:12 UTC
            </span>
          </div>

          {/* Notification Button + Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="View infrastructure notifications"
              aria-expanded={notifOpen}
              className="relative inline-flex items-center justify-center w-9 h-9 rounded bg-surface-panel text-on-surface-muted border border-border hover:text-on-surface hover:bg-surface-elevated transition-colors duration-state-change cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-xs w-80 z-40 bg-surface-elevated border border-outline-subtle rounded-md shadow-2xl overflow-hidden">
                <div className="px-md py-sm border-b border-border flex items-center justify-between bg-surface-panel">
                  <span className="font-label text-label-md text-on-surface">
                    Recent Alerts ({unreadCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="divide-y divide-border max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate(n.targetPage);
                      }}
                      className="w-full text-left px-md py-sm hover:bg-surface-hover transition-colors flex flex-col gap-0.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-sm">
                        <span
                          className={`font-label text-label-sm ${
                            n.severity === 'critical'
                              ? 'text-critical'
                              : n.severity === 'warning'
                              ? 'text-warning'
                              : 'text-primary'
                          }`}
                        >
                          {n.title}
                        </span>
                        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <span className="font-mono text-mono-sm text-on-surface-muted truncate">
                        {n.detail}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => setDiscoveryModalOpen(true)}
            className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary hover:opacity-90 active:scale-[0.99] transition-colors duration-state-change cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-md font-semibold whitespace-nowrap">
              New Discovery
            </span>
          </button>
        </div>
      </header>

      {/* Dashboard Body */}
      <div className="p-xl flex flex-col gap-xl max-w-[1440px] w-full mx-auto">
        {/* 4 Summary Metric Cards */}
        <section
          aria-label="Summary statistics"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-lg items-stretch"
        >
          {/* Total Assets */}
          <article className="bg-surface-panel border border-border rounded-md p-lg flex flex-col justify-between gap-md hover:border-outline-subtle hover:-translate-y-0.5 transition-all duration-state-change">
            <header className="flex items-center justify-between gap-sm">
              <span className="font-label text-label-md text-on-surface-muted">Total Assets</span>
              <Server className="w-[18px] h-[18px] text-primary" aria-hidden="true" />
            </header>
            <div className="flex items-end justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  {scopeMetrics.total.toLocaleString()}
                </span>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  +24 vs last scan
                </span>
              </div>
              <svg width="72" height="28" viewBox="0 0 72 28" fill="none" aria-hidden="true">
                <polyline
                  points="2,24 14,21 26,22 38,15 50,16 62,9 70,5"
                  stroke="#36C5F0"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              Observed domains, IPs, certs, and services
            </p>
          </article>

          {/* Active Hosts */}
          <article className="bg-surface-panel border border-border rounded-md p-lg flex flex-col justify-between gap-md hover:border-outline-subtle hover:-translate-y-0.5 transition-all duration-state-change">
            <header className="flex items-center justify-between gap-sm">
              <span className="font-label text-label-md text-on-surface-muted">Active Hosts</span>
              <Network className="w-[18px] h-[18px] text-secondary" aria-hidden="true" />
            </header>
            <div className="flex items-end justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  {scopeMetrics.activeHosts}
                </span>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  +6 vs last scan
                </span>
              </div>
              <svg width="72" height="28" viewBox="0 0 72 28" fill="none" aria-hidden="true">
                <polyline
                  points="2,20 14,18 26,19 38,14 50,13 62,11 70,8"
                  stroke="#36B8A0"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              Responding to DNS or TCP probe checks
            </p>
          </article>

          {/* Newly Discovered */}
          <article className="bg-surface-panel border border-border rounded-md p-lg flex flex-col justify-between gap-md hover:border-outline-subtle hover:-translate-y-0.5 transition-all duration-state-change">
            <header className="flex items-center justify-between gap-sm">
              <span className="font-label text-label-md text-on-surface-muted">
                Newly Discovered
              </span>
              <Compass className="w-[18px] h-[18px] text-primary" aria-hidden="true" />
            </header>
            <div className="flex items-end justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  {scopeMetrics.newlyDiscovered}
                </span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  +4 in last 24h
                </span>
              </div>
              <svg width="72" height="28" viewBox="0 0 72 28" fill="none" aria-hidden="true">
                <rect x="4" y="18" width="6" height="8" rx="1" fill="#29374A" />
                <rect x="15" y="14" width="6" height="12" rx="1" fill="#29374A" />
                <rect x="26" y="20" width="6" height="6" rx="1" fill="#29374A" />
                <rect x="37" y="11" width="6" height="15" rx="1" fill="#36B8A0" />
                <rect x="48" y="15" width="6" height="11" rx="1" fill="#36B8A0" />
                <rect x="59" y="6" width="6" height="20" rx="1" fill="#36C5F0" />
              </svg>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              First observed since baseline snapshot
            </p>
          </article>

          {/* Security Findings */}
          <article className="bg-surface-panel border border-border rounded-md p-lg flex flex-col justify-between gap-md hover:border-outline-subtle hover:-translate-y-0.5 transition-all duration-state-change">
            <header className="flex items-center justify-between gap-sm">
              <span className="font-label text-label-md text-on-surface-muted">
                Security Findings
              </span>
              <Shield className="w-[18px] h-[18px] text-warning" aria-hidden="true" />
            </header>
            <div className="flex items-end justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  {scopeMetrics.findings}
                </span>
                <span className="font-mono text-mono-sm text-warning tabular-nums">
                  2 confirmed · 5 review
                </span>
              </div>
              <svg width="72" height="28" viewBox="0 0 72 28" fill="none" aria-hidden="true">
                <polyline
                  points="2,10 14,12 26,9 38,16 50,14 62,19 70,18"
                  stroke="#E8B04A"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              Includes 7 informational observations
            </p>
          </article>
        </section>

        {/* Primary Charts Row: Infrastructure Activity (8 cols) + Asset Distribution (4 cols) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-stretch">
          {/* Infrastructure Activity Time-Series Chart */}
          <article className="xl:col-span-8 bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg">
            <header className="flex flex-wrap items-center justify-between gap-md">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Infrastructure Activity
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Newly discovered assets, active hosts, and state changes across scan snapshots
                </p>
              </div>
              <div className="flex items-center gap-lg">
                <div className="hidden sm:flex items-center gap-md">
                  <span className="inline-flex items-center gap-xs text-body-sm text-on-surface-muted">
                    <span className="w-2.5 h-2.5 rounded-xs bg-primary" /> Newly Discovered
                  </span>
                  <span className="inline-flex items-center gap-xs text-body-sm text-on-surface-muted">
                    <span className="w-2.5 h-2.5 rounded-xs bg-secondary" /> Active Hosts (Δ)
                  </span>
                  <span className="inline-flex items-center gap-xs text-body-sm text-on-surface-muted">
                    <span className="w-2.5 h-2.5 rounded-xs bg-warning" /> Infra Changes
                  </span>
                </div>
                <div
                  role="tablist"
                  aria-label="Activity timeframe"
                  className="inline-flex items-center bg-surface-secondary border border-border rounded p-xs gap-xs"
                >
                  {(['7d', '30d', '90d'] as ActivityRange[]).map((key) => {
                    const selected = range === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => {
                          setRange(key);
                          setActiveIndex(6);
                        }}
                        className={`px-sm py-xs rounded-sm transition-colors duration-state-change cursor-pointer ${
                          selected
                            ? 'bg-surface-elevated text-primary border border-border'
                            : 'text-on-surface-muted hover:text-on-surface'
                        }`}
                      >
                        <span className="font-label text-label-sm uppercase">{key}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </header>

            {/* Interactive Stepped-Line + Grouped Bar SVG Chart */}
            <div className="relative w-full h-64 bg-surface-secondary/50 border border-border rounded p-md">
              <svg
                viewBox="0 0 720 210"
                className="w-full h-full overflow-visible"
                role="img"
                aria-label="Infrastructure activity across scan snapshots"
              >
                {/* Horizontal Grid Lines */}
                <g stroke="#29374A" strokeDasharray="3 3" strokeWidth="1">
                  <line x1="42" y1="20" x2="700" y2="20" />
                  <line x1="42" y1="61" x2="700" y2="61" />
                  <line x1="42" y1="102" x2="700" y2="102" />
                  <line x1="42" y1="143" x2="700" y2="143" />
                  <line x1="42" y1="185" x2="700" y2="185" />
                </g>

                {/* Y-axis Labels */}
                <g
                  fill="#91A0B5"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  textAnchor="end"
                >
                  <text x="36" y="24">
                    40
                  </text>
                  <text x="36" y="65">
                    30
                  </text>
                  <text x="36" y="106">
                    20
                  </text>
                  <text x="36" y="147">
                    10
                  </text>
                  <text x="36" y="189">
                    0
                  </text>
                </g>

                {/* X-axis Labels */}
                <g
                  fill="#91A0B5"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="10"
                  textAnchor="middle"
                >
                  {X_COORDS.map((x, idx) => (
                    <text key={dataset.labels[idx]} x={x} y={204}>
                      {dataset.labels[idx]}
                    </text>
                  ))}
                </g>

                {/* Grouped Bars */}
                <g>
                  {X_COORDS.map((x, idx) => {
                    const yDisc = yFor(dataset.discovered[idx]);
                    const hDisc = Math.max(2, 185 - yDisc);
                    const yHost = yFor(dataset.hostsDelta[idx]);
                    const hHost = Math.max(2, 185 - yHost);
                    const opacity = idx === activeIndex ? 0.95 : 0.68;

                    return (
                      <g key={dataset.snapshots[idx]}>
                        <rect
                          x={x - 14}
                          y={yDisc}
                          width={12}
                          height={hDisc}
                          rx={1.5}
                          fill="#36C5F0"
                          fillOpacity={opacity}
                        />
                        <rect
                          x={x + 2}
                          y={yHost}
                          width={12}
                          height={hHost}
                          rx={1.5}
                          fill="#36B8A0"
                          fillOpacity={opacity}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Stepped Line for Infra Changes */}
                <path
                  key={range}
                  className="tf-chart-line"
                  d={steppedPath}
                  fill="none"
                  stroke="#E8B04A"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {/* Clickable / Hoverable Snapshot Nodes */}
                <g>
                  {X_COORDS.map((x, idx) => {
                    const y = yFor(dataset.changes[idx]);
                    const isSelected = idx === activeIndex;
                    return (
                      <g key={`pt-${dataset.snapshots[idx]}`}>
                        <circle
                          cx={x}
                          cy={y}
                          r={isSelected ? 5 : 3.5}
                          fill={isSelected ? '#E8B04A' : '#101827'}
                          stroke="#E8B04A"
                          strokeWidth="2"
                        />
                        <rect
                          x={x - 32}
                          y={15}
                          width={64}
                          height={170}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => setActiveIndex(idx)}
                        />
                      </g>
                    );
                  })}
                </g>
              </svg>

              {/* Tooltip / Selected Snapshot Readout */}
              <div className="pointer-events-none absolute top-3 right-3 bg-surface-elevated border border-outline-subtle rounded px-md py-sm shadow-lg transition-opacity duration-state-change">
                <div className="font-mono text-mono-sm text-on-surface mb-xs">
                  {dataset.snapshots[activeIndex]} · {dataset.labels[activeIndex]}
                </div>
                <div className="flex flex-col gap-xs font-mono text-mono-sm">
                  <span className="text-primary">
                    Newly Discovered: {dataset.discovered[activeIndex]}
                  </span>
                  <span className="text-secondary">
                    Active Hosts: {dataset.hostsTotal[activeIndex]} (+
                    {dataset.hostsDelta[activeIndex]})
                  </span>
                  <span className="text-warning">
                    Infra Changes: {dataset.changes[activeIndex]}
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* Asset Distribution Donut Chart */}
          <article className="xl:col-span-4 bg-surface-panel border border-border rounded-md p-lg flex flex-col justify-between gap-lg">
            <header className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Asset Distribution
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Breakdown by observed entity class
                </p>
              </div>
            </header>

            <div className="flex items-center justify-center py-sm">
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                  <circle cx="80" cy="80" r="60" fill="none" stroke="#101827" strokeWidth="18" />
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#36C5F0"
                    strokeWidth="18"
                    strokeDasharray="146 377"
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#36B8A0"
                    strokeWidth="18"
                    strokeDasharray="105 377"
                    strokeDashoffset="-146"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#0082A1"
                    strokeWidth="18"
                    strokeDasharray="73 377"
                    strokeDashoffset="-251"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#E8B04A"
                    strokeWidth="18"
                    strokeDasharray="49 377"
                    strokeDashoffset="-324"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="60"
                    fill="none"
                    stroke="#91A0B5"
                    strokeWidth="18"
                    strokeDasharray="4 377"
                    strokeDashoffset="-373"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-headline text-headline-lg text-on-surface tabular-nums">
                    {scopeMetrics.total.toLocaleString()}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-muted">
                    Total Entities
                  </span>
                </div>
              </div>
            </div>

            <ul className="flex flex-col gap-sm">
              <li className="flex items-center justify-between text-body-sm">
                <span className="inline-flex items-center gap-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-primary" />
                  Services
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  576 (38.9%)
                </span>
              </li>
              <li className="flex items-center justify-between text-body-sm">
                <span className="inline-flex items-center gap-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-secondary" />
                  Subdomains
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  412 (27.8%)
                </span>
              </li>
              <li className="flex items-center justify-between text-body-sm">
                <span className="inline-flex items-center gap-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-primary-container border border-primary" />
                  IP Addresses
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  286 (19.3%)
                </span>
              </li>
              <li className="flex items-center justify-between text-body-sm">
                <span className="inline-flex items-center gap-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-warning" />
                  Certificates
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  194 (13.1%)
                </span>
              </li>
              <li className="flex items-center justify-between text-body-sm">
                <span className="inline-flex items-center gap-sm text-on-surface">
                  <span className="w-2.5 h-2.5 rounded-xs bg-on-surface-muted" />
                  Root Domains
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  14 (0.9%)
                </span>
              </li>
            </ul>
          </article>
        </section>

        {/* Bottom Row: Recent Infrastructure Changes (7 cols) + Recent Findings (5 cols) */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-stretch">
          {/* Recent Infrastructure Changes Table */}
          <article className="xl:col-span-7 bg-surface-panel border border-border rounded-md overflow-hidden flex flex-col">
            <header className="px-lg py-md border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Recent Infrastructure Changes
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Latest state transitions across monitored external assets
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('change-monitoring')}
                className="text-label-md font-label text-primary hover:underline cursor-pointer"
              >
                View all
              </button>
            </header>
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Asset</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Change Type</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Previous Value</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Current Value</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">First Observed</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Evidence Confidence</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredChanges.map((row) => (
                    <tr
                      key={row.asset}
                      onClick={() => onNavigate('change-monitoring')}
                      className="hover:bg-surface-elevated transition-colors duration-state-change cursor-pointer"
                    >
                      <td className="px-lg py-md font-mono text-mono-sm text-on-surface whitespace-nowrap">
                        {row.asset}
                      </td>
                      <td className="px-lg py-md whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-sm py-xs rounded-sm font-label text-label-sm ${row.changeBadgeClass}`}
                        >
                          {row.changeType}
                        </span>
                      </td>
                      <td className="px-lg py-md font-mono text-mono-sm text-on-surface-muted whitespace-nowrap">
                        {row.previousValue}
                      </td>
                      <td className="px-lg py-md font-mono text-mono-sm text-on-surface whitespace-nowrap">
                        {row.currentValue}
                      </td>
                      <td className="px-lg py-md font-mono text-mono-sm text-on-surface-muted tabular-nums whitespace-nowrap">
                        {row.firstObserved}
                      </td>
                      <td className="px-lg py-md whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-sm py-xs rounded-sm font-label text-label-sm ${row.confidenceBadgeClass}`}
                        >
                          {row.confidence}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          {/* Recent Findings Compact List */}
          <article className="xl:col-span-5 bg-surface-panel border border-border rounded-md overflow-hidden flex flex-col">
            <header className="px-lg py-md border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Recent Findings</h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Distinguishing observations from confirmed issues
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('findings')}
                className="text-label-md font-label text-primary hover:underline cursor-pointer"
              >
                Triage all
              </button>
            </header>
            <div className="divide-y divide-border flex-1">
              {filteredFindings.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onInspectFinding(item.id)}
                  className="w-full text-left px-lg py-md hover:bg-surface-elevated transition-colors duration-state-change flex items-start justify-between gap-md cursor-pointer"
                >
                  <div className="flex flex-col gap-xs min-w-0">
                    <div className="flex items-center gap-sm">
                      <span
                        className={`px-sm py-xs rounded-sm font-label text-label-sm shrink-0 ${severityBadgeClass(
                          item.severity
                        )}`}
                      >
                        {item.severity}
                      </span>
                      <span className="font-body text-body-md text-on-surface font-medium truncate">
                        {item.title}
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-primary truncate">
                      {item.asset}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-xs shrink-0">
                    <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                      {item.date}
                    </span>
                    <span className={`font-label text-label-sm ${item.statusClass}`}>
                      {item.statusLabel}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </article>
        </section>
      </div>

      {/* New Discovery Quick Modal */}
      {discoveryModalOpen && (
        <div className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-lg">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="w-full max-w-lg bg-surface-elevated border border-outline-subtle rounded-md shadow-2xl overflow-hidden"
          >
            <header className="px-lg py-md border-b border-border flex items-center justify-between">
              <h2 id="modal-title" className="font-headline text-headline-md text-on-surface">
                Launch New Discovery
              </h2>
              <button
                type="button"
                onClick={() => setDiscoveryModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded bg-surface-panel border border-border text-on-surface-muted hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <X className="w-[18px] h-[18px]" />
              </button>
            </header>
            <div className="p-lg flex flex-col gap-lg">
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">
                  Target Domain, ASN, or CIDR
                </span>
                <input
                  type="text"
                  value={discoveryTarget}
                  onChange={(e) => setDiscoveryTarget(e.target.value)}
                  className="w-full px-md py-sm bg-surface border border-border rounded font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">Discovery Profile</span>
                <select
                  value={discoveryProfile}
                  onChange={(e) => setDiscoveryProfile(e.target.value)}
                  className="w-full px-md py-sm bg-surface border border-border rounded text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option>Balanced Passive + Active DNS/TLS</option>
                  <option>Passive Intelligence Only (Zero Touch)</option>
                  <option>Deep Service &amp; Banner Inspection</option>
                </select>
              </label>
            </div>
            <footer className="px-lg py-md border-t border-border bg-surface-panel flex items-center justify-end gap-sm">
              <button
                type="button"
                onClick={() => setDiscoveryModalOpen(false)}
                className="px-lg py-sm rounded bg-surface-elevated border border-border text-on-surface font-label text-label-md hover:bg-surface-hover cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiscoveryModalOpen(false);
                  onLaunchDiscovery(discoveryTarget, discoveryProfile);
                }}
                className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md font-semibold hover:opacity-90 cursor-pointer"
              >
                Open Discovery Workspace
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
};
