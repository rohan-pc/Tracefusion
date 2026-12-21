import React, { useState } from 'react';
import { LineChart, GitCompare, ArrowRight } from 'lucide-react';
import {
  CHANGE_MONITORING_EVENTS,
  SNAPSHOT_DIFFS,
} from '../data/tracefusionData';
import type { ConfidenceLevel, ObservationState } from '../types/tracefusion';

const STATE_BADGE: Record<ObservationState, string> = {
  'Newly Observed': 'bg-primary-container text-on-primary-container',
  'Still Observed': 'bg-secondary-container text-on-secondary-container',
  'Not Observed': 'bg-warning-container text-on-warning-container',
  'Confirmed Removed': 'bg-critical-container text-on-critical-container',
  Unknown: 'bg-surface-elevated text-on-surface-muted border border-border',
};

const CONF_BADGE: Record<ConfidenceLevel, string> = {
  'Direct Match': 'bg-success-container text-on-success-container',
  Corroborated: 'bg-primary-container text-on-primary-container',
  Possible: 'bg-warning-container text-on-warning-container',
  Weak: 'bg-surface-elevated text-on-surface-muted border border-border',
};

export const ChangeMonitoringPage: React.FC = () => {
  const [activeProfile, setActiveProfile] = useState<string>('prod');
  const [activeTab, setActiveTab] = useState<'timeline' | 'diff'>('timeline');
  const [stateFilter, setStateFilter] = useState<string>('all');
  const [confFilter, setConfFilter] = useState<string>('all');
  const [prevSnap, setPrevSnap] = useState<string>('SNAP-2026-000');

  const filteredEvents = CHANGE_MONITORING_EVENTS.filter((row) => {
    const matchState = stateFilter === 'all' || row.observationState === stateFilter;
    const matchConf = confFilter === 'all' || row.confidence === confFilter;
    return matchState && matchConf;
  });

  const diff = SNAPSHOT_DIFFS[prevSnap] ?? SNAPSHOT_DIFFS['SNAP-2026-000'];

  return (
    <main className="flex-1 min-w-0 flex flex-col">
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Change Monitoring</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Track scheduled scan cadence, historical diffs, and observation states across snapshots.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-md">
          <div className="px-md py-xs rounded bg-surface-panel border border-border flex items-center gap-sm">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span className="font-body text-body-sm text-on-surface">Monitoring Active</span>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            Last: 04:12 UTC · Next: 10:12 UTC
          </span>
        </div>
      </header>

      <div className="p-xl flex flex-col gap-xl max-w-[1440px] w-full mx-auto tf-page-enter">
        {/* Monitoring Profiles Strip */}
        <section aria-label="Monitoring profiles" className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          <button
            type="button"
            onClick={() => setActiveProfile('prod')}
            className={`text-left bg-surface-panel rounded-md p-lg flex flex-col gap-sm border transition-colors cursor-pointer ${
              activeProfile === 'prod' ? 'border-primary/50' : 'border-border hover:border-outline-subtle'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-headline text-headline-sm text-on-surface">
                Production Perimeter
              </span>
              <span className="px-sm py-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                Active · 6h
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              14 root domains · 318 active hosts
            </p>
            <div className="pt-xs font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Last: 2026-12-18 04:12 UTC
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveProfile('pay')}
            className={`text-left bg-surface-panel rounded-md p-lg flex flex-col gap-sm border transition-colors cursor-pointer ${
              activeProfile === 'pay' ? 'border-primary/50' : 'border-border hover:border-outline-subtle'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-headline text-headline-sm text-on-surface">
                Payment Gateway Edge
              </span>
              <span className="px-sm py-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
                Active · 1h
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              pay-gw.meridian-sec.io · TLS + DNS
            </p>
            <div className="pt-xs font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Last: 2026-12-18 04:00 UTC
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveProfile('staging')}
            className={`text-left bg-surface-panel rounded-md p-lg flex flex-col gap-sm border transition-colors cursor-pointer ${
              activeProfile === 'staging' ? 'border-primary/50' : 'border-border hover:border-outline-subtle'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <span className="font-headline text-headline-sm text-on-surface">
                Staging &amp; Dev Subnets
              </span>
              <span className="px-sm py-xs rounded-sm bg-surface-elevated text-on-surface-muted border border-border font-label text-label-sm">
                Daily · 24h
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              198.51.100.0/24 · Passive + Port 443
            </p>
            <div className="pt-xs font-mono text-mono-sm text-on-surface-muted tabular-nums">
              Next: 2026-12-19 00:00 UTC
            </div>
          </button>
        </section>

        {/* View Tabs + Filters */}
        <section className="bg-surface-panel border border-border rounded-md overflow-hidden flex flex-col">
          <div className="px-lg py-md border-b border-border bg-surface-secondary flex flex-wrap items-center justify-between gap-md">
            <div role="tablist" aria-label="Monitoring views" className="flex items-center gap-lg">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'timeline'}
                onClick={() => setActiveTab('timeline')}
                className={`inline-flex items-center gap-xs pb-xs border-b-2 cursor-pointer transition-colors ${
                  activeTab === 'timeline'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <LineChart className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-md">Change History Timeline</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'diff'}
                onClick={() => setActiveTab('diff')}
                className={`inline-flex items-center gap-xs pb-xs border-b-2 cursor-pointer transition-colors ${
                  activeTab === 'diff'
                    ? 'border-primary text-primary'
                    : 'border-transparent text-on-surface-muted hover:text-on-surface'
                }`}
              >
                <GitCompare className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-md">Snapshot Comparison</span>
              </button>
            </div>

            {activeTab === 'timeline' && (
              <div className="flex flex-wrap items-center gap-sm">
                <select
                  aria-label="Observation state"
                  value={stateFilter}
                  onChange={(e) => setStateFilter(e.target.value)}
                  className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Observation States</option>
                  <option value="Newly Observed">Newly Observed</option>
                  <option value="Still Observed">Still Observed</option>
                  <option value="Not Observed">Not Observed</option>
                  <option value="Confirmed Removed">Confirmed Removed</option>
                  <option value="Unknown">Unknown</option>
                </select>
                <select
                  aria-label="Evidence confidence"
                  value={confFilter}
                  onChange={(e) => setConfFilter(e.target.value)}
                  className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Confidence</option>
                  <option value="Direct Match">Direct Match</option>
                  <option value="Corroborated">Corroborated</option>
                  <option value="Possible">Possible</option>
                  <option value="Weak">Weak</option>
                </select>
              </div>
            )}
          </div>

          {/* 5-State Observation Legend */}
          <div className="px-lg py-sm border-b border-border bg-surface-secondary/50 flex flex-wrap items-center justify-between gap-md">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              Observation States
            </span>
            <div className="flex flex-wrap items-center gap-md text-body-sm">
              <span className="inline-flex items-center gap-xs text-on-surface">
                <span className="w-2 h-2 rounded-full bg-primary" />
                Newly Observed
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface">
                <span className="w-2 h-2 rounded-full bg-secondary" />
                Still Observed
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface">
                <span className="w-2 h-2 rounded-full bg-warning" />
                Not Observed
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface">
                <span className="w-2 h-2 rounded-full bg-critical" />
                Confirmed Removed
              </span>
              <span className="inline-flex items-center gap-xs text-on-surface-muted">
                <span className="w-2 h-2 rounded-full bg-on-surface-muted" />
                Unknown
              </span>
            </div>
          </div>

          {/* Tab 1: Change History Timeline */}
          {activeTab === 'timeline' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Timestamp</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Asset</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Observation State</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Transition Detail</span>
                    </th>
                    <th scope="col" className="px-lg py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Evidence Confidence</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredEvents.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-lg py-xl text-center font-body text-body-md text-on-surface-muted"
                      >
                        No events match the selected observation state and confidence filters.
                      </td>
                    </tr>
                  ) : (
                    filteredEvents.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-surface-elevated transition-colors duration-state-change"
                      >
                        <td className="px-lg py-md font-mono text-mono-sm text-on-surface-muted tabular-nums whitespace-nowrap">
                          {row.timestamp}
                        </td>
                        <td className="px-lg py-md font-mono text-mono-sm text-on-surface whitespace-nowrap">
                          {row.asset}
                        </td>
                        <td className="px-lg py-md whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-xs px-sm py-xs rounded-sm font-label text-label-sm ${
                              STATE_BADGE[row.observationState]
                            }`}
                          >
                            {row.observationState}
                          </span>
                        </td>
                        <td className="px-lg py-md text-body-sm text-on-surface">{row.detail}</td>
                        <td className="px-lg py-md whitespace-nowrap">
                          <span
                            className={`px-sm py-xs rounded-sm font-label text-label-sm ${
                              CONF_BADGE[row.confidence]
                            }`}
                          >
                            {row.confidence}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* Tab 2: Snapshot Comparison */
            <div className="p-lg flex flex-col gap-lg">
              <div className="flex flex-wrap items-center justify-between gap-md p-md rounded bg-surface-secondary border border-border">
                <div className="flex flex-wrap items-center gap-md">
                  <label className="flex items-center gap-sm text-body-sm text-on-surface-muted">
                    <span>Previous Snapshot</span>
                    <select
                      value={prevSnap}
                      onChange={(e) => setPrevSnap(e.target.value)}
                      className="px-md py-xs bg-surface border border-border rounded font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <option value="SNAP-2026-000">SNAP-2026-000 (Dec 17 22:00 UTC)</option>
                      <option value="SNAP-2026-B01">SNAP-2026-B01 (Dec 11 04:00 UTC)</option>
                    </select>
                  </label>
                  <ArrowRight className="w-4 h-4 text-primary" aria-hidden="true" />
                  <label className="flex items-center gap-sm text-body-sm text-on-surface-muted">
                    <span>Current Snapshot</span>
                    <select
                      defaultValue="SNAP-2026-001"
                      className="px-md py-xs bg-surface border border-border rounded font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <option value="SNAP-2026-001">SNAP-2026-001 (Dec 18 04:12 UTC)</option>
                    </select>
                  </label>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  {diff.totalTransitions} total state transitions
                </span>
              </div>

              {/* Compact Comparison Summary Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-sm">
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Newly Discovered
                  </span>
                  <span className="font-mono text-mono-md text-primary font-semibold tabular-nums">
                    {diff.newlyDiscovered}
                  </span>
                </div>
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    IP Changes
                  </span>
                  <span className="font-mono text-mono-md text-on-surface font-semibold tabular-nums">
                    {diff.ipChanges}
                  </span>
                </div>
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Cert Changes
                  </span>
                  <span className="font-mono text-mono-md text-warning font-semibold tabular-nums">
                    {diff.certChanges}
                  </span>
                </div>
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Service Changes
                  </span>
                  <span className="font-mono text-mono-md text-secondary font-semibold tabular-nums">
                    {diff.serviceChanges}
                  </span>
                </div>
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Not Observed
                  </span>
                  <span className="font-mono text-mono-md text-warning font-semibold tabular-nums">
                    {diff.notObserved}
                  </span>
                </div>
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Confirmed Removed
                  </span>
                  <span className="font-mono text-mono-md text-critical font-semibold tabular-nums">
                    {diff.confirmedRemoved}
                  </span>
                </div>
                <div className="p-sm rounded bg-surface-secondary border border-border flex flex-col">
                  <span className="font-label text-label-sm text-on-surface-muted">Unknown</span>
                  <span className="font-mono text-mono-md text-on-surface-muted font-semibold tabular-nums">
                    {diff.unknown}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                <div className="p-md rounded bg-surface-secondary border border-border">
                  <div className="font-label text-label-sm uppercase text-primary mb-sm">
                    Observed Additions &amp; Updates
                  </div>
                  <ul className="flex flex-col gap-xs font-mono text-mono-sm text-on-surface">
                    {diff.additions.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-md rounded bg-surface-secondary border border-border">
                  <div className="font-label text-label-sm uppercase text-warning mb-sm">
                    Not Observed vs Confirmed Removed
                  </div>
                  <ul className="flex flex-col gap-xs font-mono text-mono-sm text-on-surface">
                    {diff.removals.map((item) => (
                      <li
                        key={item.text}
                        className={
                          item.tone === 'critical'
                            ? 'text-critical'
                            : item.tone === 'warning'
                            ? 'text-warning'
                            : 'text-on-surface-muted'
                        }
                      >
                        {item.text}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
