import React, { useState } from 'react';
import {
  Plus,
  AlertTriangle,
  CheckCircle2,
  Server,
  Lock,
  Network,
  X,
} from 'lucide-react';
import { EXCLUDED_TARGETS } from '../data/tracefusionData';
import type { ScopeAuthStatus, ScopeTarget } from '../types/tracefusion';

interface ScopeTargetsPageProps {
  scopes: ScopeTarget[];
  onAddScope: (target: Omit<ScopeTarget, 'id'>) => void;
  onUpdateScope: (id: string, updates: Partial<ScopeTarget>) => void;
  onRemoveScope: (id: string) => void;
}

const STATUS_BADGE_MAP: Record<ScopeAuthStatus, string> = {
  Authorized: 'bg-success-container text-on-success-container',
  'Pending Approval': 'bg-warning-container text-on-warning-container',
  'Expired Authorization': 'bg-critical-container text-on-critical-container',
};

export const ScopeTargetsPage: React.FC<ScopeTargetsPageProps> = ({
  scopes,
  onAddScope,
  onUpdateScope,
  onRemoveScope,
}) => {
  const [selectedId, setSelectedId] = useState<string>(scopes[0]?.id ?? '');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalTarget, setModalTarget] = useState('');
  const [modalProfile, setModalProfile] = useState('Balanced (Passive + Active)');
  const [modalStatus, setModalStatus] = useState<ScopeAuthStatus>('Authorized');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const selectedScope =
    scopes.find((s) => s.id === selectedId) ?? scopes[0] ?? null;

  const filteredScopes =
    statusFilter === 'all'
      ? scopes
      : scopes.filter((s) => s.status === statusFilter);

  const counts = {
    authorized: scopes.filter((s) => s.status === 'Authorized').length + 1,
    pending: scopes.filter((s) => s.status === 'Pending Approval').length,
    excluded: EXCLUDED_TARGETS.length,
    expired: scopes.filter((s) => s.status === 'Expired Authorization').length,
  };

  const openAddModal = () => {
    setEditingId(null);
    setModalTarget('');
    setModalProfile('Balanced (Passive + Active)');
    setModalStatus('Authorized');
    setModalOpen(true);
  };

  const openEditModal = (scope: ScopeTarget) => {
    setEditingId(scope.id);
    setModalTarget(scope.target);
    setModalProfile(scope.profile);
    setModalStatus(scope.status);
    setModalOpen(true);
  };

  const handleSaveModal = () => {
    const trimmed = modalTarget.trim();
    if (!trimmed) {
      showToast('Please enter a valid domain or IP range.');
      return;
    }

    if (editingId) {
      onUpdateScope(editingId, {
        target: trimmed,
        profile: modalProfile,
        status: modalStatus,
      });
      setSelectedId(editingId);
      showToast(`Updated scope configuration for ${trimmed}.`);
    } else {
      onAddScope({
        target: trimmed,
        includedScope: trimmed.includes('/') ? 'CIDR Block' : `*.${trimmed}`,
        approvedIps: trimmed.includes('/') ? trimmed : '198.51.100.0/24',
        profile: modalProfile,
        window:
          modalStatus === 'Authorized'
            ? 'Through 2027-06-30'
            : modalStatus === 'Pending Approval'
            ? 'Awaiting sign-off'
            : 'Expired 2026-11-30',
        status: modalStatus,
      });
      showToast(`Added ${trimmed} to scope targets.`);
    }
    setModalOpen(false);
  };

  const handleRemove = () => {
    if (!selectedScope) return;
    if (scopes.length <= 1) {
      showToast('At least one target scope must remain configured.');
      return;
    }
    const targetName = selectedScope.target;
    const remaining = scopes.filter((s) => s.id !== selectedScope.id);
    onRemoveScope(selectedScope.id);
    setSelectedId(remaining[0]?.id ?? '');
    showToast(`Target ${targetName} removed from active scope.`);
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col pb-24 tf-page-enter">
      {/* Header */}
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <div className="flex items-center gap-md">
            <h1 className="font-headline text-headline-lg text-on-surface">
              Scope &amp; Targets
            </h1>
            <span className="inline-flex items-center px-sm py-xs rounded-sm bg-surface-elevated text-on-surface-muted border border-border font-label text-label-sm">
              DEMO GOVERNANCE
            </span>
          </div>
          <p className="font-body text-body-md text-on-surface-muted">
            Define authorized root domains, IP ranges, exclusions, and passive/active discovery boundaries.
          </p>
        </div>
        <div className="flex items-center gap-md">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-primary text-on-primary hover:opacity-90 active:scale-[0.99] transition-colors duration-state-change cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-md font-semibold">Add Target</span>
          </button>
        </div>
      </header>

      <div className="p-xl flex flex-col gap-xl max-w-[1440px] w-full mx-auto">
        {/* Authorization Warning Banner */}
        <section
          role="region"
          aria-label="Active discovery authorization notice"
          className="p-md rounded-md bg-warning-container/40 border border-warning/40 flex flex-wrap items-center justify-between gap-md"
        >
          <div className="flex items-start gap-md">
            <AlertTriangle className="w-5 h-5 text-warning mt-0.5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-on-warning-container">
                Written Authorization Required Before Active Discovery
              </span>
              <p className="font-body text-body-sm text-on-surface-muted">
                Active DNS resolution, HTTP/TLS probing, and service checks transmit traffic directly to target infrastructure. Verify scope approval status before running active probes.
              </p>
            </div>
          </div>
          <span className="px-sm py-xs rounded-sm bg-surface-panel border border-border font-mono text-mono-sm text-on-surface-muted">
            Policy: TF-AUTH-2026
          </span>
        </section>

        {/* Discovery Mode Comparison */}
        <section aria-label="Discovery modes" className="grid grid-cols-1 lg:grid-cols-2 gap-lg">
          <article className="bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-md">
            <header className="flex items-center justify-between gap-md">
              <div className="flex items-center gap-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-on-surface">
                  Passive Discovery
                </h2>
              </div>
              <span className="px-sm py-xs rounded-sm bg-secondary-container text-on-secondary-container font-label text-label-sm">
                Zero-Touch Collection
              </span>
            </header>
            <p className="font-body text-body-sm text-on-surface-muted">
              Gathers external infrastructure intelligence from public records without sending packets to target hosts.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-sm font-body text-body-sm text-on-surface">
              {[
                'Certificate Transparency',
                'Passive DNS',
                'Public WHOIS / RDAP',
                'Public ASN Information',
              ].map((item) => (
                <li
                  key={item}
                  className="px-md py-sm rounded bg-surface-secondary border border-border flex items-center gap-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-md">
            <header className="flex items-center justify-between gap-md">
              <div className="flex items-center gap-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
                <h2 className="font-headline text-headline-md text-on-surface">
                  Active Discovery
                </h2>
              </div>
              <span className="px-sm py-xs rounded-sm bg-primary-container text-on-primary-container font-label text-label-sm">
                Authorization Required
              </span>
            </header>
            <p className="font-body text-body-sm text-on-surface-muted">
              Directly queries authorized targets to verify live DNS records, TLS handshakes, and exposed services.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-sm font-body text-body-sm text-on-surface">
              <li className="px-md py-sm rounded bg-surface-secondary border border-border flex items-center gap-sm">
                <Server className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>DNS Resolution</span>
              </li>
              <li className="px-md py-sm rounded bg-surface-secondary border border-border flex items-center gap-sm">
                <Lock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>HTTP/TLS Probing</span>
              </li>
              <li className="px-md py-sm rounded bg-surface-secondary border border-border flex items-center gap-sm">
                <Network className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>Approved Port Checks</span>
              </li>
            </ul>
          </article>
        </section>

        {/* Scope Status Summary Cards */}
        <section
          aria-label="Scope status summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-md"
        >
          <div className="p-md rounded-md bg-surface-panel border border-border flex items-center justify-between">
            <div>
              <div className="font-label text-label-sm text-on-surface-muted">Authorized</div>
              <div className="font-display text-headline-lg text-success tabular-nums">
                {counts.authorized}
              </div>
            </div>
            <span className="px-sm py-xs rounded-sm bg-success-container text-on-success-container font-label text-label-sm">
              Active
            </span>
          </div>
          <div className="p-md rounded-md bg-surface-panel border border-border flex items-center justify-between">
            <div>
              <div className="font-label text-label-sm text-on-surface-muted">
                Pending Approval
              </div>
              <div className="font-display text-headline-lg text-warning tabular-nums">
                {counts.pending}
              </div>
            </div>
            <span className="px-sm py-xs rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm">
              Passive Only
            </span>
          </div>
          <div className="p-md rounded-md bg-surface-panel border border-border flex items-center justify-between">
            <div>
              <div className="font-label text-label-sm text-on-surface-muted">Excluded</div>
              <div className="font-display text-headline-lg text-on-surface tabular-nums">
                {counts.excluded}
              </div>
            </div>
            <span className="px-sm py-xs rounded-sm bg-surface-elevated border border-border text-on-surface-muted font-label text-label-sm">
              Blocked
            </span>
          </div>
          <div className="p-md rounded-md bg-surface-panel border border-border flex items-center justify-between">
            <div>
              <div className="font-label text-label-sm text-on-surface-muted">
                Expired Authorization
              </div>
              <div className="font-display text-headline-lg text-critical tabular-nums">
                {counts.expired}
              </div>
            </div>
            <span className="px-sm py-xs rounded-sm bg-critical-container text-on-critical-container font-label text-label-sm">
              Halted
            </span>
          </div>
        </section>

        {/* Authorized Targets + Scope Detail Panel */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
          <div className="xl:col-span-8 bg-surface-panel border border-border rounded-md overflow-hidden">
            <header className="px-lg py-md border-b border-border bg-surface-secondary flex flex-wrap items-center justify-between gap-md">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Authorized Targets
                </h2>
                <p className="font-body text-body-sm text-on-surface-muted">
                  Root domains, included subdomains, and approved IP ranges
                </p>
              </div>
              <select
                aria-label="Filter by authorization status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-md py-xs bg-surface border border-border rounded text-body-sm text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="all">All Statuses</option>
                <option value="Authorized">Authorized</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Expired Authorization">Expired Authorization</option>
              </select>
            </header>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th
                      scope="col"
                      className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                    >
                      Target / Range
                    </th>
                    <th
                      scope="col"
                      className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                    >
                      Included Scope
                    </th>
                    <th
                      scope="col"
                      className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                    >
                      Scope Profile
                    </th>
                    <th
                      scope="col"
                      className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase text-right"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredScopes.map((row) => {
                    const isSelected = selectedScope?.id === row.id;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedId(row.id)}
                        className={`cursor-pointer transition-colors duration-state-change ${
                          isSelected ? 'bg-surface-elevated' : 'hover:bg-surface-elevated'
                        }`}
                      >
                        <td
                          className={`px-md py-md font-mono text-mono-sm ${
                            isSelected ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {row.target}
                        </td>
                        <td className="px-md py-md font-mono text-mono-sm text-on-surface-muted">
                          {row.includedScope}
                        </td>
                        <td className="px-md py-md font-body text-body-sm text-on-surface">
                          {row.profile}
                        </td>
                        <td className="px-md py-md">
                          <span
                            className={`px-sm py-xs rounded-sm font-label text-label-sm whitespace-nowrap ${
                              STATUS_BADGE_MAP[row.status]
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-md py-md text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(row.id);
                            }}
                            className="px-sm py-xs rounded bg-surface-elevated border border-border text-label-sm font-label text-on-surface hover:bg-surface-hover cursor-pointer"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(row.id);
                              openEditModal(row);
                            }}
                            className="px-sm py-xs rounded bg-surface-elevated border border-border text-label-sm font-label text-primary hover:bg-surface-hover ml-1 cursor-pointer"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Scope Details Inspector */}
          {selectedScope && (
            <aside
              aria-label="Scope details inspector"
              className="xl:col-span-4 bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg"
            >
              <header className="pb-md border-b border-border flex items-start justify-between gap-md">
                <div className="flex flex-col gap-xs min-w-0">
                  <span className="font-label text-label-sm uppercase text-primary">
                    Scope Details
                  </span>
                  <h3 className="font-mono text-mono-md text-on-surface truncate">
                    {selectedScope.target}
                  </h3>
                </div>
                <span
                  className={`px-sm py-xs rounded-sm font-label text-label-sm shrink-0 ${
                    STATUS_BADGE_MAP[selectedScope.status]
                  }`}
                >
                  {selectedScope.status}
                </span>
              </header>

              <dl className="grid grid-cols-2 gap-md text-body-sm">
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Included Subdomains</dt>
                  <dd className="font-mono text-mono-sm text-on-surface">
                    {selectedScope.includedScope}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Approved IP Ranges</dt>
                  <dd className="font-mono text-mono-sm text-on-surface">
                    {selectedScope.approvedIps}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Scope Profile</dt>
                  <dd className="text-on-surface">{selectedScope.profile}</dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="text-on-surface-muted">Authorization Window</dt>
                  <dd className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {selectedScope.window}
                  </dd>
                </div>
              </dl>

              <div className="pt-md border-t border-border flex items-center gap-sm">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedScope)}
                  className="flex-1 px-md py-sm rounded bg-surface-elevated border border-border text-on-surface font-label text-label-md hover:bg-surface-hover cursor-pointer"
                >
                  Edit Scope
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="px-md py-sm rounded bg-critical-container/60 border border-critical/40 text-on-critical-container font-label text-label-md hover:bg-critical-container cursor-pointer"
                >
                  Remove Target
                </button>
              </div>
            </aside>
          )}
        </section>

        {/* Excluded Targets & Restricted Infrastructure */}
        <section
          aria-label="Excluded targets"
          className="bg-surface-panel border border-border rounded-md overflow-hidden"
        >
          <header className="px-lg py-md border-b border-border bg-surface-secondary flex items-center justify-between">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Excluded Targets &amp; Restricted Infrastructure
              </h2>
              <p className="font-body text-body-sm text-on-surface-muted">
                Explicitly blocked domains, IP ranges, and out-of-bounds third-party endpoints
              </p>
            </div>
            <span className="px-sm py-xs rounded-sm bg-surface-elevated border border-border font-label text-label-sm text-on-surface-muted">
              Never Probed
            </span>
          </header>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-secondary border-b border-border">
                  <th
                    scope="col"
                    className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                  >
                    Excluded Target
                  </th>
                  <th
                    scope="col"
                    className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                  >
                    Category
                  </th>
                  <th
                    scope="col"
                    className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                  >
                    Restriction Reason
                  </th>
                  <th
                    scope="col"
                    className="px-md py-sm font-label text-label-sm text-on-surface-muted uppercase"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {EXCLUDED_TARGETS.map((item) => (
                  <tr
                    key={item.target}
                    className="hover:bg-surface-elevated transition-colors duration-state-change"
                  >
                    <td className="px-md py-md font-mono text-mono-sm text-on-surface">
                      {item.target}
                    </td>
                    <td className="px-md py-md font-body text-body-sm text-on-surface-muted">
                      {item.category}
                    </td>
                    <td className="px-md py-md font-body text-body-sm text-on-surface-muted">
                      {item.reason}
                    </td>
                    <td className="px-md py-md">
                      <span className="px-sm py-xs rounded-sm bg-surface-elevated border border-border text-on-surface-muted font-label text-label-sm">
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add / Edit Target Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-lg">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="scope-modal-title"
            className="w-full max-w-lg bg-surface-elevated border border-outline-subtle rounded-md shadow-2xl overflow-hidden"
          >
            <header className="px-lg py-md border-b border-border flex items-center justify-between">
              <h2 id="scope-modal-title" className="font-headline text-headline-md text-on-surface">
                {editingId ? 'Edit Scope Target' : 'Add Authorized Target'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded bg-surface-panel border border-border text-on-surface-muted hover:text-on-surface flex items-center justify-center cursor-pointer"
              >
                <X className="w-[18px] h-[18px]" />
              </button>
            </header>
            <div className="p-lg flex flex-col gap-md">
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">
                  Root Domain or IP Range
                </span>
                <input
                  type="text"
                  value={modalTarget}
                  onChange={(e) => setModalTarget(e.target.value)}
                  placeholder="e.g. api.meridian-sec.io or 198.51.100.0/24"
                  className="w-full px-md py-sm bg-surface border border-border rounded font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">
                  Discovery Mode &amp; Profile
                </span>
                <select
                  value={modalProfile}
                  onChange={(e) => setModalProfile(e.target.value)}
                  className="w-full px-md py-sm bg-surface border border-border rounded text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option>Balanced (Passive + Active)</option>
                  <option>Passive Intelligence Only</option>
                  <option>Deep Service &amp; TLS</option>
                </select>
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-surface">
                  Authorization Status
                </span>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value as ScopeAuthStatus)}
                  className="w-full px-md py-sm bg-surface border border-border rounded text-body-md text-on-surface focus:outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="Authorized">Authorized</option>
                  <option value="Pending Approval">Pending Approval</option>
                  <option value="Expired Authorization">Expired Authorization</option>
                </select>
              </label>
            </div>
            <footer className="px-lg py-md border-t border-border bg-surface-panel flex items-center justify-end gap-sm">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-lg py-sm rounded bg-surface-elevated border border-border text-on-surface font-label text-label-md hover:bg-surface-hover cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md font-semibold hover:opacity-90 cursor-pointer"
              >
                Save Target
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Toast Notification */}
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
