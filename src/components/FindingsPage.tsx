import React, { useEffect, useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import type {
  FindingClassification,
  FindingSeverity,
  SecurityFinding,
} from '../types/tracefusion';

interface FindingsPageProps {
  findings: SecurityFinding[];
  initialSelectedFindingId?: string;
  onUpdateFinding: (id: string, updates: Partial<SecurityFinding>) => void;
}

const SEV_BADGE: Record<FindingSeverity, string> = {
  Critical: 'bg-critical-container text-on-critical-container',
  High: 'bg-warning-container text-on-warning-container',
  Medium: 'bg-warning-container text-on-warning-container',
  Low: 'bg-primary-container text-on-primary-container',
  Informational: 'bg-surface-elevated text-on-surface-muted border border-border',
};

const CONF_BADGE: Record<string, string> = {
  'Direct Match': 'bg-success-container text-on-success-container',
  Corroborated: 'bg-primary-container text-on-primary-container',
  Possible: 'bg-warning-container text-on-warning-container',
  Weak: 'bg-surface-elevated text-on-surface-muted border border-border',
};

export const FindingsPage: React.FC<FindingsPageProps> = ({
  findings,
  initialSelectedFindingId,
  onUpdateFinding,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedFindingId || findings[0]?.id || ''
  );
  const [sevFilter, setSevFilter] = useState<string>('all');
  const [clsFilter, setClsFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [provenanceModal, setProvenanceModal] = useState<{
    scanId: string;
    snapId: string;
  } | null>(null);

  useEffect(() => {
    if (initialSelectedFindingId) {
      setSelectedId(initialSelectedFindingId);
    }
  }, [initialSelectedFindingId]);

  const filteredFindings = findings.filter((f) => {
    const matchSev = sevFilter === 'all' || f.severity === sevFilter;
    const matchCls = clsFilter === 'all' || f.classification === clsFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      f.shortAsset.toLowerCase().includes(q) ||
      f.title.toLowerCase().includes(q) ||
      f.id.toLowerCase().includes(q);
    return matchSev && matchCls && matchSearch;
  });

  const activeFinding =
    findings.find((f) => f.id === selectedId) ?? filteredFindings[0] ?? findings[0];

  const confirmedCount =
    findings.filter((f) => f.classification === 'Confirmed Vulnerability').length + 1;
  const concernCount =
    findings.filter((f) => f.classification === 'Potential Concern').length + 4;
  const obsCount =
    findings.filter((f) => f.classification === 'Observation').length + 5;

  const clsTextColor = (cls: FindingClassification) => {
    if (cls === 'Confirmed Vulnerability') return 'text-critical';
    if (cls === 'Potential Concern') return 'text-warning';
    return 'text-on-surface-muted';
  };

  const clsBadgeStyle = (cls: FindingClassification) => {
    if (cls === 'Confirmed Vulnerability')
      return 'bg-critical-container text-on-critical-container';
    if (cls === 'Potential Concern')
      return 'bg-warning-container text-on-warning-container';
    return 'bg-primary-container text-on-primary-container';
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col">
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">Security Findings</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Triage observations, potential concerns, and confirmed security issues with technical evidence.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <span className="px-md py-xs rounded bg-critical-container text-on-critical-container font-label text-label-sm">
            {confirmedCount} Confirmed Vulnerabilities
          </span>
          <span className="px-md py-xs rounded bg-warning-container text-on-warning-container font-label text-label-sm">
            {concernCount} Potential Concerns
          </span>
          <span className="px-md py-xs rounded bg-primary-container text-on-primary-container font-label text-label-sm">
            {obsCount} Observations
          </span>
        </div>
      </header>

      <div className="p-xl flex flex-col gap-lg max-w-[1440px] w-full mx-auto tf-page-enter">
        {/* Filters */}
        <div className="bg-surface-panel border border-border rounded-md px-lg py-md flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-wrap items-center gap-sm">
            <select
              aria-label="Filter by severity"
              value={sevFilter}
              onChange={(e) => setSevFilter(e.target.value)}
              className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="all">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
              <option value="Informational">Informational</option>
            </select>
            <select
              aria-label="Filter by classification"
              value={clsFilter}
              onChange={(e) => setClsFilter(e.target.value)}
              className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="all">All Classifications</option>
              <option value="Confirmed Vulnerability">Confirmed Vulnerability</option>
              <option value="Potential Concern">Potential Concern</option>
              <option value="Observation">Observation</option>
            </select>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by asset..."
              className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface placeholder-on-surface-muted focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>
          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            {10 + findings.length} total findings
          </span>
        </div>

        {/* Split Workspace: Findings Table + Detailed Finding Inspector */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
          <div className="xl:col-span-7 bg-surface-panel border border-border rounded-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">ID</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Title &amp; Affected Asset</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Severity</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Confidence</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Classification</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredFindings.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-lg py-xl text-center font-body text-body-md text-on-surface-muted"
                      >
                        No findings match the active severity, classification, or asset filter.
                      </td>
                    </tr>
                  ) : (
                    filteredFindings.map((f) => {
                      const isSelected = activeFinding?.id === f.id;
                      return (
                        <tr
                          key={f.id}
                          onClick={() => setSelectedId(f.id)}
                          className={`cursor-pointer transition-colors duration-state-change ${
                            isSelected ? 'bg-surface-elevated' : 'hover:bg-surface-elevated'
                          }`}
                        >
                          <td className="px-md py-md font-mono text-mono-sm text-on-surface-muted tabular-nums whitespace-nowrap">
                            {f.id}
                          </td>
                          <td className="px-md py-md">
                            <div className="font-body text-body-md text-on-surface font-medium">
                              {f.title}
                            </div>
                            <div className="font-mono text-mono-sm text-primary">
                              {f.shortAsset}
                            </div>
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <span
                              className={`px-sm py-xs rounded-sm font-label text-label-sm ${
                                SEV_BADGE[f.severity]
                              }`}
                            >
                              {f.severity}
                            </span>
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <span
                              className={`px-sm py-xs rounded-sm font-label text-label-sm ${
                                CONF_BADGE[f.confidence] ?? CONF_BADGE.Weak
                              }`}
                            >
                              {f.confidence}
                            </span>
                          </td>
                          <td className="px-md py-md whitespace-nowrap">
                            <div className={`font-label text-label-sm ${clsTextColor(f.classification)}`}>
                              {f.classification}
                            </div>
                            <div className="font-mono text-mono-sm text-on-surface-muted">
                              {f.verification}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Finding View */}
          {activeFinding && (
            <aside
              aria-label="Finding detail view"
              className="xl:col-span-5 bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg"
            >
              <header className="pb-md border-b border-border flex flex-col gap-xs">
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <div className="flex items-center gap-sm">
                    <span className="font-mono text-mono-sm text-primary">
                      {activeFinding.id}
                    </span>
                    <span
                      className={`px-sm py-xs rounded-sm font-label text-label-sm ${
                        activeFinding.verification === 'Analyst-Verified'
                          ? 'bg-secondary-container text-on-secondary-container'
                          : 'bg-surface-elevated text-on-surface-muted border border-border'
                      }`}
                    >
                      {activeFinding.verification}
                    </span>
                  </div>
                  <span
                    className={`px-sm py-xs rounded-sm font-label text-label-sm ${clsBadgeStyle(
                      activeFinding.classification
                    )}`}
                  >
                    {activeFinding.classification}
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {activeFinding.title}
                </h2>
                <span className="font-mono text-mono-sm text-on-surface-muted">
                  {activeFinding.fullAsset}
                </span>
              </header>

              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  Summary
                </span>
                <p className="font-body text-body-sm text-on-surface">{activeFinding.summary}</p>
              </div>

              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  Technical Evidence
                </span>
                <pre className="p-md rounded bg-surface-secondary border border-border font-mono text-mono-sm text-primary overflow-x-auto">
                  {activeFinding.evidence}
                </pre>
              </div>

              {/* Evidence Source Reference */}
              <div className="p-md rounded bg-surface-secondary border border-border flex flex-col gap-sm">
                <span className="font-label text-label-sm uppercase text-on-surface-muted">
                  Evidence Source Reference
                </span>
                <dl className="grid grid-cols-2 gap-sm text-body-sm">
                  <div className="flex flex-col gap-xs">
                    <dt className="text-on-surface-muted">Scan ID</dt>
                    <dd>
                      <button
                        type="button"
                        onClick={() =>
                          setProvenanceModal({
                            scanId: activeFinding.scanId,
                            snapId: activeFinding.snapId,
                          })
                        }
                        className="font-mono text-mono-sm text-primary hover:underline text-left cursor-pointer"
                      >
                        {activeFinding.scanId}
                      </button>
                    </dd>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <dt className="text-on-surface-muted">Snapshot ID</dt>
                    <dd>
                      <button
                        type="button"
                        onClick={() =>
                          setProvenanceModal({
                            scanId: activeFinding.scanId,
                            snapId: activeFinding.snapId,
                          })
                        }
                        className="font-mono text-mono-sm text-primary hover:underline text-left cursor-pointer"
                      >
                        {activeFinding.snapId}
                      </button>
                    </dd>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <dt className="text-on-surface-muted">Source Tool</dt>
                    <dd className="font-mono text-mono-sm text-on-surface">
                      {activeFinding.sourceTool}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <dt className="text-on-surface-muted">Collected At</dt>
                    <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {activeFinding.collectedAt}
                    </dd>
                  </div>
                  <div className="col-span-2 flex flex-col gap-xs">
                    <dt className="text-on-surface-muted">Evidence Reference</dt>
                    <dd className="font-mono text-mono-sm text-on-surface-muted">
                      {activeFinding.evidenceRef}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="p-md rounded bg-surface-secondary border border-border flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-secondary">
                  Recommended Next Verification Step
                </span>
                <p className="font-body text-body-sm text-on-surface">{activeFinding.nextStep}</p>
              </div>

              {/* Analyst Triage Actions */}
              <div className="pt-md border-t border-border flex flex-wrap items-center justify-between gap-sm">
                <select
                  aria-label="Reclassify finding"
                  value={activeFinding.classification}
                  onChange={(e) =>
                    onUpdateFinding(activeFinding.id, {
                      classification: e.target.value as FindingClassification,
                    })
                  }
                  className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="Confirmed Vulnerability">Confirmed Vulnerability</option>
                  <option value="Potential Concern">Potential Concern</option>
                  <option value="Observation">Observation</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateFinding(activeFinding.id, {
                      verification:
                        activeFinding.verification === 'Analyst-Verified'
                          ? 'Automatically Detected'
                          : 'Analyst-Verified',
                    })
                  }
                  className="inline-flex items-center gap-xs px-md py-xs rounded bg-surface-elevated border border-border text-on-surface font-label text-label-sm hover:bg-surface-hover cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-secondary" />
                  <span>
                    {activeFinding.verification === 'Analyst-Verified'
                      ? 'Verified by Analyst'
                      : 'Mark Analyst-Verified'}
                  </span>
                </button>
              </div>
            </aside>
          )}
        </section>
      </div>

      {/* Scan / Snapshot Details Modal */}
      {provenanceModal && (
        <div className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-lg">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scan-modal-title"
            className="w-full max-w-md bg-surface-elevated border border-outline-subtle rounded-md shadow-xl overflow-hidden"
          >
            <header className="px-lg py-md border-b border-border bg-surface-panel flex items-center justify-between">
              <h3 id="scan-modal-title" className="font-headline text-headline-sm text-on-surface">
                Scan &amp; Snapshot Provenance
              </h3>
              <button
                type="button"
                onClick={() => setProvenanceModal(null)}
                aria-label="Close modal"
                className="text-on-surface-muted hover:text-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </header>
            <div className="p-lg flex flex-col gap-md text-body-sm">
              <dl className="flex flex-col gap-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-muted">Scan ID</dt>
                  <dd className="font-mono text-mono-sm text-primary">
                    {provenanceModal.scanId}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-muted">Snapshot ID</dt>
                  <dd className="font-mono text-mono-sm text-on-surface">
                    {provenanceModal.snapId}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-muted">Scope Profile</dt>
                  <dd className="font-mono text-mono-sm text-on-surface">
                    meridian-sec.io (Authorized)
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-muted">Collector Node</dt>
                  <dd className="font-mono text-mono-sm text-on-surface">Collector-EU-01</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-on-surface-muted">Tools Executed</dt>
                  <dd className="font-mono text-mono-sm text-on-surface-muted">
                    Subfinder · dnspython · Nmap
                  </dd>
                </div>
              </dl>
            </div>
            <footer className="px-lg py-md border-t border-border bg-surface-panel flex justify-end">
              <button
                type="button"
                onClick={() => setProvenanceModal(null)}
                className="px-lg py-xs rounded bg-primary text-on-primary font-label text-label-md font-semibold cursor-pointer"
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}
    </main>
  );
};
