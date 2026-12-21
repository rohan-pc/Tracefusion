import React, { useEffect, useRef, useState } from 'react';
import {
  FileText,
  ChevronDown,
  FileJson,
  Table,
  Copy,
  Check,
  CheckCircle2,
} from 'lucide-react';
import { REPORT_KEY_CHANGES } from '../data/tracefusionData';

const FULL_SHA256 =
  '8f14e45f9c2b7d04e31a6c8e40b19f7e2d5a3b8c6e1f4d9a7b2c0e3f5a2c94f21';

export const ReportsPage: React.FC = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedSnapshot, setSelectedSnapshot] = useState('SCAN-2026-1218-0412 (Latest)');
  const [dateRange, setDateRange] = useState('Dec 11, 2026 – Dec 18, 2026 (7D)');
  const [scope, setScope] = useState('meridian-sec.io (All Scopes)');
  const [selectedChangeId, setSelectedChangeId] = useState<string>(REPORT_KEY_CHANGES[0].id);
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('click', handleDocClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('click', handleDocClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const triggerDownload = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExport = (format: 'PDF' | 'JSON' | 'CSV') => {
    setDropdownOpen(false);
    if (format === 'JSON') {
      const payload = {
        report: 'TRACEFUSION External Attack Surface Assessment',
        scope,
        snapshot: selectedSnapshot,
        dateRange,
        sha256: FULL_SHA256,
        summary: {
          totalAssets: 1482,
          activeHosts: 318,
          stateChanges: 24,
          confirmedIssues: 2,
        },
        keyChanges: REPORT_KEY_CHANGES,
      };
      triggerDownload(
        'tracefusion-report-SNAP-2026-001.json',
        JSON.stringify(payload, null, 2),
        'application/json'
      );
      showToast('JSON structured observations exported (tracefusion-report-SNAP-2026-001.json).');
      return;
    }

    if (format === 'CSV') {
      const header = 'ID,Asset,ChangeType,Severity,Persistence,VerificationStatus,Previous,Current,EvidenceRef';
      const rows = REPORT_KEY_CHANGES.map((c) =>
        [
          c.id,
          c.asset,
          c.changeType,
          c.severity,
          c.persistence,
          c.verificationStatus,
          `"${c.prevObs}"`,
          `"${c.currObs}"`,
          c.evidenceRef,
        ].join(',')
      );
      triggerDownload(
        'tracefusion-changes-SNAP-2026-001.csv',
        [header, ...rows].join('\n'),
        'text/csv'
      );
      showToast('CSV asset & change records exported (tracefusion-changes-SNAP-2026-001.csv).');
      return;
    }

    showToast('PDF investigation report prepared for print / save.');
    window.print();
  };

  const handleCopyHash = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(FULL_SHA256).catch(() => {});
    }
    setCopied(true);
    showToast('SHA-256 evidence hash copied to clipboard.');
    setTimeout(() => setCopied(false), 1800);
  };

  const activeChange =
    REPORT_KEY_CHANGES.find((c) => c.id === selectedChangeId) ?? REPORT_KEY_CHANGES[0];

  const severityBadge = (sev: string) => {
    if (sev === 'Medium') return 'bg-warning-container text-on-warning-container';
    if (sev === 'Low') return 'bg-primary-container text-on-primary-container';
    return 'bg-surface-elevated border border-border text-on-surface-muted';
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col pb-24">
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">
            Investigation Reports
          </h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Compile executive and technical attack surface intelligence briefs from verified scan snapshots.
          </p>
        </div>

        <div ref={dropdownRef} className="relative inline-flex items-center">
          <div className="inline-flex rounded overflow-hidden border border-primary/40">
            <button
              type="button"
              onClick={() => handleExport('PDF')}
              className="inline-flex items-center justify-center gap-sm px-lg py-sm bg-primary text-on-primary hover:opacity-90 transition-colors duration-state-change cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span className="font-label text-label-md font-semibold">Export PDF Report</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDropdownOpen((prev) => !prev);
              }}
              aria-label="More export formats"
              aria-expanded={dropdownOpen}
              className="inline-flex items-center justify-center px-sm py-sm bg-primary text-on-primary border-l border-on-primary/20 hover:opacity-90 transition-colors duration-state-change cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {dropdownOpen && (
            <div
              role="menu"
              aria-label="Export formats"
              className="absolute right-0 top-full mt-xs w-72 z-40 bg-surface-elevated border border-outline-subtle rounded-md shadow-xl overflow-hidden"
            >
              <div className="py-xs divide-y divide-border">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleExport('PDF')}
                  className="w-full px-md py-sm flex items-start gap-md text-left hover:bg-surface-hover transition-colors duration-state-change cursor-pointer"
                >
                  <FileText className="w-[18px] h-[18px] text-primary mt-0.5 shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-on-surface">Export PDF</span>
                    <span className="font-body text-body-sm text-on-surface-muted">
                      Human-readable investigation report
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleExport('JSON')}
                  className="w-full px-md py-sm flex items-start gap-md text-left hover:bg-surface-hover transition-colors duration-state-change cursor-pointer"
                >
                  <FileJson className="w-[18px] h-[18px] text-secondary mt-0.5 shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-on-surface">Export JSON</span>
                    <span className="font-body text-body-sm text-on-surface-muted">
                      Structured observations &amp; evidence metadata
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleExport('CSV')}
                  className="w-full px-md py-sm flex items-start gap-md text-left hover:bg-surface-hover transition-colors duration-state-change cursor-pointer"
                >
                  <Table className="w-[18px] h-[18px] text-on-surface-muted mt-0.5 shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-on-surface">Export CSV</span>
                    <span className="font-body text-body-sm text-on-surface-muted">
                      Tabular asset and change records
                    </span>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="p-xl pb-24 flex flex-col gap-xl max-w-[1440px] w-full mx-auto tf-page-enter">
        {/* Report Parameters Bar */}
        <section className="bg-surface-panel border border-border rounded-md p-lg grid grid-cols-1 md:grid-cols-3 gap-lg">
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Scan Snapshot</span>
            <select
              value={selectedSnapshot}
              onChange={(e) => setSelectedSnapshot(e.target.value)}
              className="w-full px-md py-sm bg-surface border border-border rounded font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option>SCAN-2026-1218-0412 (Latest)</option>
              <option>SCAN-2026-1217-2200</option>
              <option>SCAN-2026-1211-0400 (Weekly Baseline)</option>
            </select>
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Date Range</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full px-md py-sm bg-surface border border-border rounded text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option>Dec 11, 2026 – Dec 18, 2026 (7D)</option>
              <option>Nov 18, 2026 – Dec 18, 2026 (30D)</option>
            </select>
          </label>
          <label className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-on-surface">Scope</span>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="w-full px-md py-sm bg-surface border border-border rounded font-mono text-mono-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option>meridian-sec.io (All Scopes)</option>
              <option>prod-edge.meridian-sec.io</option>
            </select>
          </label>
        </section>

        {/* Polished Report Preview */}
        <article
          aria-label="Report preview"
          className="bg-surface-panel border border-border rounded-md p-2xl max-w-4xl w-full mx-auto flex flex-col gap-xl"
        >
          <header className="pb-lg border-b border-border flex flex-wrap items-start justify-between gap-lg">
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm uppercase text-primary">
                TRACEFUSION INTELLIGENCE BRIEF · DEMO REPORT
              </span>
              <h2 className="font-headline text-headline-lg text-on-surface">
                External Attack Surface Assessment — {scope.split(' ')[0]}
              </h2>
              <p className="font-mono text-mono-sm text-on-surface-muted">
                Prepared by TRACEFUSION Security Analyst · {dateRange} · Snapshot {selectedSnapshot.split(' ')[0]}
              </p>
            </div>
            <span className="px-md py-xs rounded-sm bg-surface-elevated border border-border font-mono text-mono-sm text-on-surface">
              CONFIDENTIAL
            </span>
          </header>

          {/* Scope & Asset Summary */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-md">
            <div className="p-md rounded bg-surface-secondary border border-border">
              <div className="font-label text-label-sm text-on-surface-muted">Total Assets</div>
              <div className="font-display text-headline-lg text-on-surface tabular-nums">
                1,482
              </div>
            </div>
            <div className="p-md rounded bg-surface-secondary border border-border">
              <div className="font-label text-label-sm text-on-surface-muted">Active Hosts</div>
              <div className="font-display text-headline-lg text-on-surface tabular-nums">318</div>
            </div>
            <div className="p-md rounded bg-surface-secondary border border-border">
              <div className="font-label text-label-sm text-on-surface-muted">State Changes</div>
              <div className="font-display text-headline-lg text-primary tabular-nums">24</div>
            </div>
            <div className="p-md rounded bg-surface-secondary border border-border">
              <div className="font-label text-label-sm text-on-surface-muted">
                Confirmed Issues
              </div>
              <div className="font-display text-headline-lg text-critical tabular-nums">2</div>
            </div>
          </section>

          {/* Verification & Confidence Legend */}
          <section
            aria-labelledby="verification-legend-heading"
            className="p-lg rounded bg-surface-secondary border border-border flex flex-col gap-md"
          >
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <h3
                id="verification-legend-heading"
                className="font-label text-label-sm uppercase tracking-wider text-on-surface-muted"
              >
                OBSERVATION &amp; VERIFICATION STATUS
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-muted">
                24 state transitions evaluated
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
              <div className="p-md rounded bg-surface border border-border flex flex-col gap-xs">
                <div className="flex items-center gap-sm">
                  <span className="w-2 h-2 rounded-full bg-secondary shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md text-on-surface">Observed</span>
                  <span className="font-mono text-mono-sm text-secondary tabular-nums">18</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Asset successfully detected in latest active or passive probe.
                </p>
              </div>
              <div className="p-md rounded bg-surface border border-border flex flex-col gap-xs">
                <div className="flex items-center gap-sm">
                  <span
                    className="w-2 h-2 rounded-full bg-on-surface-muted shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-md text-on-surface">Confirmed Removed</span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">2</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Removal supported by multi-window NXDOMAIN verification.
                </p>
              </div>
              <div className="p-md rounded bg-surface border border-border flex flex-col gap-xs">
                <div className="flex items-center gap-sm">
                  <span className="w-2 h-2 rounded-full bg-warning shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md text-on-surface">Unknown</span>
                  <span className="font-mono text-mono-sm text-warning tabular-nums">4</span>
                </div>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Could not be verified due to timeout or insufficient evidence.
                </p>
              </div>
            </div>
            <p className="font-body text-body-sm text-on-surface-muted">
              Verification status is independent of finding severity; a single missed scan never marks an asset as Confirmed Removed.
            </p>
          </section>

          {/* Sections: Changes, TLS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            <div className="p-lg rounded bg-surface-secondary border border-border flex flex-col gap-sm">
              <h3 className="font-headline text-headline-sm text-on-surface">
                Infrastructure Changes
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                4 newly observed subdomains (including{' '}
                <span className="font-mono text-on-surface">api-v3.meridian-sec.io</span>), 1 IP
                reassignment in EU edge, and 1 host confirmed removed via 72h NXDOMAIN verification.
              </p>
            </div>
            <div className="p-lg rounded bg-surface-secondary border border-border flex flex-col gap-sm">
              <h3 className="font-headline text-headline-sm text-on-surface">
                TLS Certificate Summary
              </h3>
              <p className="font-body text-body-sm text-on-surface-muted">
                168 valid certificates (86.6%), 18 expiring within 30 days (notably{' '}
                <span className="font-mono text-warning">auth-staging.meridian-sec.io</span> in 9
                days), and 8 expired legacy endpoints.
              </p>
            </div>
          </div>

          {/* Key Infrastructure Changes Table + Detail Panel */}
          <section aria-labelledby="key-changes-heading" className="flex flex-col gap-md">
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <h3
                id="key-changes-heading"
                className="font-label text-label-sm uppercase tracking-wider text-on-surface-muted"
              >
                KEY INFRASTRUCTURE CHANGES
              </h3>
              <span className="font-body text-body-sm text-on-surface-muted">
                Select a row to inspect observation evidence
              </span>
            </div>

            <div className="rounded bg-surface-secondary border border-border overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-surface/60">
                    <th className="px-md py-sm font-label text-label-sm text-on-surface-muted">
                      Asset
                    </th>
                    <th className="px-md py-sm font-label text-label-sm text-on-surface-muted">
                      Change Type
                    </th>
                    <th className="px-md py-sm font-label text-label-sm text-on-surface-muted">
                      Severity
                    </th>
                    <th className="px-md py-sm font-label text-label-sm text-on-surface-muted">
                      Persistence
                    </th>
                    <th className="px-md py-sm font-label text-label-sm text-on-surface-muted">
                      Verification Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {REPORT_KEY_CHANGES.map((row) => {
                    const isSelected = row.id === activeChange.id;
                    return (
                      <tr
                        key={row.id}
                        tabIndex={0}
                        aria-selected={isSelected}
                        onClick={() => setSelectedChangeId(row.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedChangeId(row.id);
                          }
                        }}
                        className={`transition-colors duration-state-change cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isSelected
                            ? 'bg-surface-elevated/70'
                            : 'hover:bg-surface-hover/60'
                        }`}
                      >
                        <td
                          className={`px-md py-sm font-mono text-mono-sm whitespace-nowrap ${
                            isSelected ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {row.asset}
                        </td>
                        <td className="px-md py-sm font-body text-body-sm text-on-surface whitespace-nowrap">
                          {row.changeType}
                        </td>
                        <td className="px-md py-sm whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-sm py-0.5 rounded-xs font-label text-label-sm ${severityBadge(
                              row.severity
                            )}`}
                          >
                            {row.severity}
                          </span>
                        </td>
                        <td className="px-md py-sm font-mono text-mono-sm text-on-surface-muted tabular-nums whitespace-nowrap">
                          {row.persistence}
                        </td>
                        <td className="px-md py-sm whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-xs font-label text-label-sm ${
                              row.verificationStatus === 'Observed'
                                ? 'text-secondary'
                                : 'text-warning'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                row.verificationStatus === 'Observed'
                                  ? 'bg-secondary'
                                  : 'bg-warning'
                              }`}
                            />
                            {row.verificationStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Compact Selected Change Detail Panel */}
            <div className="p-md rounded bg-surface border border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-muted">
                  Previous observation
                </span>
                <span className="font-mono text-mono-sm text-on-surface">
                  {activeChange.prevObs}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-muted">
                  Current observation
                </span>
                <span className="font-mono text-mono-sm text-primary">{activeChange.currObs}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-muted">
                  Collection source
                </span>
                <span className="font-mono text-mono-sm text-on-surface">
                  {activeChange.source}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-muted">
                  First observed
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  {activeChange.firstObserved}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-muted">
                  Last observed
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  {activeChange.lastObserved}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-muted">
                  Evidence reference
                </span>
                <span className="font-mono text-mono-sm text-on-surface">
                  {activeChange.evidenceRef}
                </span>
              </div>
            </div>
          </section>

          <div className="p-lg rounded bg-surface-secondary border border-border flex flex-col gap-sm">
            <h3 className="font-headline text-headline-sm text-on-surface">
              Findings &amp; Evidence Sources
            </h3>
            <p className="font-body text-body-sm text-on-surface-muted">
              Of 14 total findings, 2 are confirmed vulnerabilities requiring remediation (unauthenticated Prometheus metrics on port 9090), 5 are potential concerns pending owner verification, and 7 are informational observations.
            </p>
            <div className="pt-sm font-mono text-mono-sm text-on-surface-muted">
              Collection Sources: Certificate Transparency Logs (crt.sh) · Passive DNS · BGP/ASN WHOIS · Active HTTP/TLS Handshake Probes
            </div>
          </div>

          {/* Report Integrity & Collection Metadata */}
          <footer
            aria-labelledby="integrity-heading"
            className="pt-lg border-t border-border flex flex-col gap-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-sm">
              <h3
                id="integrity-heading"
                className="font-label text-label-sm uppercase tracking-wider text-on-surface-muted"
              >
                REPORT INTEGRITY &amp; COLLECTION METADATA
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-muted">
                Snapshot integrity digest verified
              </span>
            </div>
            <div className="p-md rounded bg-surface border border-border flex flex-wrap items-center justify-between gap-md font-mono text-mono-sm">
              <div className="flex items-center gap-sm">
                <span className="text-on-surface-muted">SHA-256:</span>
                <span className="text-on-surface" title={FULL_SHA256}>
                  8f14e45f...a2c94f21
                </span>
                <button
                  type="button"
                  onClick={handleCopyHash}
                  aria-label="Copy report SHA-256 hash"
                  className={`inline-flex items-center justify-center p-1 rounded hover:bg-surface-hover transition-colors duration-state-change cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    copied ? 'text-secondary' : 'text-on-surface-muted hover:text-primary'
                  }`}
                >
                  {copied ? (
                    <Check className="w-[15px] h-[15px]" />
                  ) : (
                    <Copy className="w-[15px] h-[15px]" />
                  )}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-lg gap-y-xs text-on-surface-muted">
                <span>
                  Snapshot: <span className="text-on-surface">SNAP-2026-001</span>
                </span>
                <span>
                  Tools:{' '}
                  <span className="text-on-surface">
                    Subfinder v2.x · Amass · dnspython · Nmap
                  </span>
                </span>
                <span className="tabular-nums">
                  Generated: <span className="text-on-surface">2026-12-18 04:20 UTC</span>
                </span>
              </div>
            </div>
          </footer>
        </article>
      </div>

      {/* Toast Feedback */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-lg py-md rounded bg-surface-elevated border border-primary/50 text-on-surface shadow-xl flex items-center gap-md"
        >
          <CheckCircle2 className="w-[18px] h-[18px] text-primary shrink-0" />
          <span className="font-body text-body-sm">{toastMsg}</span>
        </div>
      )}
    </main>
  );
};
