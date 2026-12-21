import React, { useState } from 'react';
import {
  CheckCircle2,
  X,
  Plus,
  ShieldCheck,
  Radio,
  LogOut,
  Save,
} from 'lucide-react';

export type SettingsTabId =
  | 'scope'
  | 'collectors'
  | 'scheduler'
  | 'classification'
  | 'account';

export interface WorkspaceSettings {
  orgName: string;
  primaryDomain: string;
  authStatus: 'Verified' | 'Pending Review';
  authorisedDomains: string[];
  excludedDomains: string[];
  discoveryMode: 'passive' | 'active';
  strictRedirectCheck: boolean;
  requireTwoFailedScans: boolean;
  autoComputeSha256: boolean;
  preventOverlappingScans: boolean;
  rateLimit: number;
  autoCorroborate: boolean;
  enabledTools: {
    subfinder: boolean;
    ctLogs: boolean;
    dnsPython: boolean;
    httpTls: boolean;
    nmapLimited: boolean;
  };
  dnsResolvers: string;
  scanCadence: string;
  maintenanceWindowStart: string;
  maintenanceWindowEnd: string;
  retentionDays: number;
  minConfidenceForAlert: 'Direct Match' | 'Corroborated' | 'Possible';
}

interface SettingsPageProps {
  settings: WorkspaceSettings;
  onSaveSettings: (next: WorkspaceSettings) => void;
  sessionEmail: string;
  sessionMethod: 'password' | 'sso';
  onSignOut: () => void;
}

const SUB_TABS: Array<{ id: SettingsTabId; label: string }> = [
  { id: 'scope', label: 'Scope & Authorisation' },
  { id: 'collectors', label: 'Collectors & Tools' },
  { id: 'scheduler', label: 'Scheduler' },
  { id: 'classification', label: 'Classification Rules' },
  { id: 'account', label: 'Account & Security' },
];

interface ToggleRowProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const ToggleSwitchRow: React.FC<ToggleRowProps> = ({
  label,
  description,
  checked,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-lg py-md">
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="font-title text-[13px] font-medium text-on-surface">{label}</span>
      {description && (
        <span className="font-body text-[12px] text-on-surface-muted">{description}</span>
      )}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06b6d4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827] ${
        checked
          ? 'bg-[#06b6d4] border-[#06b6d4]'
          : 'bg-[#0b0f19] border-[#374151]'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-150 ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

interface DomainChipInputProps {
  label: string;
  placeholder: string;
  items: string[];
  tone: 'authorised' | 'excluded';
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}

const DomainChipInput: React.FC<DomainChipInputProps> = ({
  label,
  placeholder,
  items,
  tone,
  onAdd,
  onRemove,
}) => {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const clean = draft.trim().toLowerCase();
    if (!clean) return;
    if (!items.includes(clean)) {
      onAdd(clean);
    }
    setDraft('');
  };

  const chipStyle =
    tone === 'authorised'
      ? 'bg-[#083344] border-[#06b6d4]/40 text-[#a5f3fc]'
      : 'bg-[#450a0a]/60 border-[#ef4444]/40 text-[#fecaca]';

  return (
    <div className="flex flex-col gap-sm">
      <div className="flex items-center justify-between">
        <span className="font-label text-[12px] font-medium text-[#d1d5db]">{label}</span>
        <span className="font-mono text-[11px] text-on-surface-muted tabular-nums">
          {items.length} {items.length === 1 ? 'domain' : 'domains'}
        </span>
      </div>

      <div className="min-h-[48px] p-sm rounded bg-[#0b0f19] border border-[#1f2937] focus-within:border-[#06b6d4] transition-colors flex flex-wrap items-center gap-sm">
        {items.map((domain) => (
          <span
            key={domain}
            className={`inline-flex items-center gap-1.5 px-sm py-1 rounded border font-mono text-[12px] ${chipStyle}`}
          >
            <span>{domain}</span>
            <button
              type="button"
              onClick={() => onRemove(domain)}
              aria-label={`Remove ${domain}`}
              className="opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
        <div className="flex items-center gap-xs flex-1 min-w-[180px]">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                handleAdd();
              }
            }}
            placeholder={placeholder}
            className="flex-1 bg-transparent border-0 p-1 font-mono text-[12px] text-[#f3f4f6] placeholder-[#6b7280] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add domain to ${label}`}
            className="inline-flex items-center gap-1 px-sm py-1 rounded bg-[#1f2937] hover:bg-[#374151] text-[11px] font-medium text-[#e5e7eb] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3 h-3" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onSaveSettings,
  sessionEmail,
  sessionMethod,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTabId>('scope');
  const [draft, setDraft] = useState<WorkspaceSettings>(settings);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [schedules, setSchedules] = useState([
    {
      id: 'sch-1',
      name: 'Production Perimeter Sweep',
      target: 'meridian-sec.io',
      cadence: 'Every 6 hours',
      nextRun: '2026-12-18 10:12 UTC',
      enabled: true,
    },
    {
      id: 'sch-2',
      name: 'Payment Gateway TLS Watch',
      target: 'pay-gw.meridian-sec.io',
      cadence: 'Hourly',
      nextRun: '2026-12-18 10:00 UTC',
      enabled: true,
    },
    {
      id: 'sch-3',
      name: 'Staging Subnet Discovery',
      target: '198.51.100.0/24',
      cadence: 'Daily · 00:00 UTC',
      nextRun: '2026-12-19 00:00 UTC',
      enabled: false,
    },
  ]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleSave = () => {
    onSaveSettings(draft);
    showToast('Settings and scope configuration saved.');
  };

  const updateDraft = <K extends keyof WorkspaceSettings>(
    key: K,
    value: WorkspaceSettings[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const isDirty = JSON.stringify(draft) !== JSON.stringify(settings);

  return (
    <main className="flex-1 min-w-0 flex flex-col bg-[#0b0f19] tf-page-enter">
      {/* Header */}
      <header className="border-b border-[#1f2937] bg-[#0b0f19]/90 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <div className="flex items-center gap-md">
            <h1 className="font-headline text-headline-lg text-[#f3f4f6]">Settings</h1>
            {isDirty && (
              <span className="font-mono text-[11px] text-[#E8B04A]">
                Unsaved changes
              </span>
            )}
          </div>
          <p className="font-body text-body-md text-[#9ca3af]">
            Configure authorised target scopes, collector tools, scan schedules, and evidence integrity.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-sm px-lg py-sm rounded bg-[#06b6d4] text-[#042f2e] font-label text-[13px] font-semibold hover:bg-[#08c8e8] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06b6d4]"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>Save Changes</span>
        </button>
      </header>

      {/* Horizontal Sub-Navigation Tabs */}
      <div className="border-b border-[#1f2937] bg-[#0f1623] px-xl overflow-x-auto">
        <nav
          role="tablist"
          aria-label="Settings sections"
          className="flex items-center gap-xl max-w-[1440px] mx-auto"
        >
          {SUB_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`py-md border-b-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:text-[#f3f4f6] ${
                  isActive
                    ? 'border-[#06b6d4] text-[#06b6d4]'
                    : 'border-transparent text-[#9ca3af] hover:text-[#e5e7eb]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Body */}
      <div className="p-xl flex flex-col gap-lg max-w-[1440px] w-full mx-auto">
        {activeTab === 'scope' && (
          <div className="grid grid-cols-1 gap-lg">
            {/* Card 1: Organisation & Root Domain */}
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header className="flex flex-wrap items-start justify-between gap-md">
                <div className="flex flex-col gap-0.5">
                  <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                    Organisation &amp; Root Domain
                  </h2>
                  <p className="font-body text-[12px] text-[#9ca3af]">
                    Primary entity and authorised root DNS boundary for this workspace.
                  </p>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-md py-1 rounded-sm border font-mono text-[11px] font-medium ${
                    draft.authStatus === 'Verified'
                      ? 'bg-[#052e16] border-[#16a34a]/40 text-[#86efac]'
                      : 'bg-[#422C00] border-[#E8B04A]/40 text-[#FFDEAB]'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{draft.authStatus}</span>
                </span>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Organisation Name
                  </span>
                  <input
                    type="text"
                    value={draft.orgName}
                    onChange={(e) => updateDraft('orgName', e.target.value)}
                    placeholder="Acme Lab"
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] text-[#f3f4f6] placeholder-[#6b7280] focus:outline-none focus:border-[#06b6d4] transition-colors"
                  />
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Primary Domain
                  </span>
                  <input
                    type="text"
                    value={draft.primaryDomain}
                    onChange={(e) => updateDraft('primaryDomain', e.target.value)}
                    placeholder="meridian-sec.io"
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] font-mono text-[13px] text-[#f3f4f6] placeholder-[#6b7280] focus:outline-none focus:border-[#06b6d4] transition-colors"
                  />
                </label>
              </div>
            </section>

            {/* Card 2: Approved & Excluded Targets */}
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header className="flex flex-col gap-0.5">
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Approved &amp; Excluded Targets
                </h2>
                <p className="font-body text-[12px] text-[#9ca3af]">
                  Define explicit host allowlists and third-party domains blocked from probing.
                </p>
              </header>

              <div className="flex flex-col gap-lg">
                <DomainChipInput
                  label="Authorised Domains"
                  placeholder="Add domain (e.g. api.meridian-sec.io) and press Enter"
                  items={draft.authorisedDomains}
                  tone="authorised"
                  onAdd={(val) =>
                    updateDraft('authorisedDomains', [...draft.authorisedDomains, val])
                  }
                  onRemove={(val) =>
                    updateDraft(
                      'authorisedDomains',
                      draft.authorisedDomains.filter((d) => d !== val)
                    )
                  }
                />

                <DomainChipInput
                  label="Excluded Domains"
                  placeholder="Add excluded domain (e.g. billing.thirdparty.com) and press Enter"
                  items={draft.excludedDomains}
                  tone="excluded"
                  onAdd={(val) =>
                    updateDraft('excludedDomains', [...draft.excludedDomains, val])
                  }
                  onRemove={(val) =>
                    updateDraft(
                      'excludedDomains',
                      draft.excludedDomains.filter((d) => d !== val)
                    )
                  }
                />
              </div>

              <p className="font-mono text-[11px] text-[#9ca3af] pt-xs border-t border-[#1f2937]">
                Out-of-scope redirects and hosts are automatically rejected.
              </p>
            </section>

            {/* Card 3: Discovery Mode */}
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header className="flex flex-col gap-0.5">
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Discovery Mode
                </h2>
                <p className="font-body text-[12px] text-[#9ca3af]">
                  Select how collector nodes interact with authorised external hosts.
                </p>
              </header>

              <div
                role="radiogroup"
                aria-label="Discovery mode"
                className="grid grid-cols-1 md:grid-cols-2 gap-sm p-1.5 rounded-lg bg-[#0b0f19] border border-[#1f2937]"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={draft.discoveryMode === 'passive'}
                  onClick={() => updateDraft('discoveryMode', 'passive')}
                  className={`text-left p-lg rounded-md border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06b6d4] ${
                    draft.discoveryMode === 'passive'
                      ? 'bg-[#111827] border-[#06b6d4] shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-[#111827]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-sm mb-xs">
                    <span
                      className={`font-title text-[13px] font-semibold ${
                        draft.discoveryMode === 'passive'
                          ? 'text-[#06b6d4]'
                          : 'text-[#e5e7eb]'
                      }`}
                    >
                      Passive Only
                    </span>
                    <span className="font-mono text-[11px] text-[#9ca3af]">Zero-touch</span>
                  </div>
                  <p className="font-body text-[12px] text-[#9ca3af]">
                    Subfinder, CT Logs, DNS
                  </p>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={draft.discoveryMode === 'active'}
                  onClick={() => updateDraft('discoveryMode', 'active')}
                  className={`text-left p-lg rounded-md border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06b6d4] ${
                    draft.discoveryMode === 'active'
                      ? 'bg-[#111827] border-[#06b6d4] shadow-sm'
                      : 'bg-transparent border-transparent hover:bg-[#111827]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-sm mb-xs">
                    <span
                      className={`font-title text-[13px] font-semibold ${
                        draft.discoveryMode === 'active'
                          ? 'text-[#06b6d4]'
                          : 'text-[#e5e7eb]'
                      }`}
                    >
                      Passive + Approved Active
                    </span>
                    <span className="font-mono text-[11px] text-[#9ca3af]">Auth required</span>
                  </div>
                  <p className="font-body text-[12px] text-[#9ca3af]">
                    adds HTTP/TLS checks &amp; limited Nmap ports
                  </p>
                </button>
              </div>
            </section>

            {/* Card 4: Quick Operational Defaults */}
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-sm">
              <header className="flex flex-col gap-0.5 pb-sm border-b border-[#1f2937]">
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Quick Operational Defaults
                </h2>
                <p className="font-body text-[12px] text-[#9ca3af]">
                  Safety guardrails and forensic integrity rules applied to every scan run.
                </p>
              </header>

              <div className="divide-y divide-[#1f2937]">
                <ToggleSwitchRow
                  label="Enforce strict redirect scope check"
                  description="Abort HTTP probes when 3xx redirects leave approved target domains."
                  checked={draft.strictRedirectCheck}
                  onChange={(val) => updateDraft('strictRedirectCheck', val)}
                />
                <ToggleSwitchRow
                  label="Require 2 consecutive failed scans before Confirmed Removed"
                  description="Prevents transient DNS or BGP flaps from falsely removing live assets."
                  checked={draft.requireTwoFailedScans}
                  onChange={(val) => updateDraft('requireTwoFailedScans', val)}
                />
                <ToggleSwitchRow
                  label="Auto-compute SHA-256 snapshot hash"
                  description="Seal each completed scan snapshot with a verifiable integrity digest."
                  checked={draft.autoComputeSha256}
                  onChange={(val) => updateDraft('autoComputeSha256', val)}
                />
                <ToggleSwitchRow
                  label="Prevent overlapping scans on same target"
                  description="Queue subsequent discovery jobs until the active run completes."
                  checked={draft.preventOverlappingScans}
                  onChange={(val) => updateDraft('preventOverlappingScans', val)}
                />
              </div>
            </section>
          </div>
        )}

        {activeTab === 'collectors' && (
          <div className="grid grid-cols-1 gap-lg">
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header className="flex items-center justify-between gap-md">
                <div>
                  <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                    Active Collector Mesh
                  </h2>
                  <p className="font-body text-[12px] text-[#9ca3af]">
                    Distributed vantage points performing DNS, CT log, and HTTP/TLS collection.
                  </p>
                </div>
                <span className="font-mono text-[12px] text-[#36B8A0] tabular-nums">
                  3/3 Online
                </span>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
                {[
                  { name: 'Collector-EU-01', region: 'eu-central-1', latency: '18ms' },
                  { name: 'Collector-US-02', region: 'us-east-1', latency: '31ms' },
                  { name: 'Collector-AP-01', region: 'ap-southeast-1', latency: '44ms' },
                ].map((node) => (
                  <div
                    key={node.name}
                    className="p-lg rounded bg-[#0b0f19] border border-[#1f2937] flex flex-col gap-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[13px] text-[#f3f4f6] font-medium">
                        {node.name}
                      </span>
                      <Radio className="w-4 h-4 text-success" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[11px] text-[#9ca3af] tabular-nums">
                      {node.region} · {node.latency}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header>
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Collector Tools &amp; Rate Controls
                </h2>
                <p className="font-body text-[12px] text-[#9ca3af]">
                  Throttle active request throughput and toggle individual enumeration modules.
                </p>
              </header>

              <label className="flex flex-col gap-xs pb-md border-b border-[#1f2937]">
                <div className="flex items-center justify-between">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Global Active Probe Rate Limit
                  </span>
                  <span className="font-mono text-[12px] text-[#06b6d4] tabular-nums">
                    {draft.rateLimit} req/s
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={500}
                  step={25}
                  value={draft.rateLimit}
                  onChange={(e) => updateDraft('rateLimit', Number(e.target.value))}
                  className="w-full accent-[#06b6d4] cursor-pointer"
                />
              </label>

              <div className="divide-y divide-[#1f2937]">
                <ToggleSwitchRow
                  label="Subfinder (Passive Subdomains)"
                  checked={draft.enabledTools.subfinder}
                  onChange={(v) =>
                    updateDraft('enabledTools', { ...draft.enabledTools, subfinder: v })
                  }
                />
                <ToggleSwitchRow
                  label="CT Logs (crt.sh Certificate Transparency)"
                  checked={draft.enabledTools.ctLogs}
                  onChange={(v) =>
                    updateDraft('enabledTools', { ...draft.enabledTools, ctLogs: v })
                  }
                />
                <ToggleSwitchRow
                  label="dnspython Resolution Verification"
                  checked={draft.enabledTools.dnsPython}
                  onChange={(v) =>
                    updateDraft('enabledTools', { ...draft.enabledTools, dnsPython: v })
                  }
                />
                <ToggleSwitchRow
                  label="HTTP / TLS Handshake Probing"
                  checked={draft.enabledTools.httpTls}
                  onChange={(v) =>
                    updateDraft('enabledTools', { ...draft.enabledTools, httpTls: v })
                  }
                />
                <ToggleSwitchRow
                  label="Nmap Limited Port Checks (80, 443, 8443, 9090)"
                  checked={draft.enabledTools.nmapLimited}
                  onChange={(v) =>
                    updateDraft('enabledTools', { ...draft.enabledTools, nmapLimited: v })
                  }
                />
              </div>

              <label className="flex flex-col gap-xs pt-sm">
                <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                  Authoritative DNS Resolvers (comma-separated)
                </span>
                <input
                  type="text"
                  value={draft.dnsResolvers}
                  onChange={(e) => updateDraft('dnsResolvers', e.target.value)}
                  className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] font-mono text-[12px] text-[#f3f4f6] focus:outline-none focus:border-[#06b6d4]"
                />
              </label>
            </section>
          </div>
        )}

        {activeTab === 'scheduler' && (
          <div className="grid grid-cols-1 gap-lg">
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header>
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Default Cadence &amp; Maintenance Window
                </h2>
                <p className="font-body text-[12px] text-[#9ca3af]">
                  Control baseline scan frequency and UTC windows for active probes.
                </p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Default Scan Cadence
                  </span>
                  <select
                    value={draft.scanCadence}
                    onChange={(e) => updateDraft('scanCadence', e.target.value)}
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] text-[#f3f4f6] focus:outline-none focus:border-[#06b6d4]"
                  >
                    <option value="1h">Every 1 hour</option>
                    <option value="6h">Every 6 hours</option>
                    <option value="12h">Every 12 hours</option>
                    <option value="24h">Daily (24 hours)</option>
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Window Start (UTC)
                  </span>
                  <input
                    type="time"
                    value={draft.maintenanceWindowStart}
                    onChange={(e) => updateDraft('maintenanceWindowStart', e.target.value)}
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] font-mono text-[13px] text-[#f3f4f6] focus:outline-none focus:border-[#06b6d4]"
                  />
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Window End (UTC)
                  </span>
                  <input
                    type="time"
                    value={draft.maintenanceWindowEnd}
                    onChange={(e) => updateDraft('maintenanceWindowEnd', e.target.value)}
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] font-mono text-[13px] text-[#f3f4f6] focus:outline-none focus:border-[#06b6d4]"
                  />
                </label>
              </div>
            </section>

            <section className="bg-[#111827] border border-[#1f2937] rounded-lg overflow-hidden">
              <header className="px-xl py-lg border-b border-[#1f2937]">
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Scheduled Monitoring Jobs
                </h2>
              </header>
              <div className="divide-y divide-[#1f2937]">
                {schedules.map((job) => (
                  <div
                    key={job.id}
                    className="px-xl py-md flex flex-wrap items-center justify-between gap-md"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-title text-[13px] font-medium text-[#f3f4f6]">
                        {job.name}
                      </span>
                      <span className="font-mono text-[11px] text-[#9ca3af] tabular-nums">
                        {job.target} · {job.cadence} · Next: {job.nextRun}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={job.enabled}
                      onClick={() =>
                        setSchedules((prev) =>
                          prev.map((item) =>
                            item.id === job.id ? { ...item, enabled: !item.enabled } : item
                          )
                        )
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
                        job.enabled
                          ? 'bg-[#06b6d4] border-[#06b6d4]'
                          : 'bg-[#0b0f19] border-[#374151]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          job.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'classification' && (
          <div className="grid grid-cols-1 gap-lg">
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header>
                <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                  Evidence &amp; Classification Thresholds
                </h2>
                <p className="font-body text-[12px] text-[#9ca3af]">
                  Configure how raw observations are corroborated and promoted to security findings.
                </p>
              </header>

              <div className="divide-y divide-[#1f2937]">
                <ToggleSwitchRow
                  label="Multi-Resolver NXDOMAIN Corroboration"
                  description="Require agreement across 6 independent resolvers before confirming host removal."
                  checked={draft.autoCorroborate}
                  onChange={(val) => updateDraft('autoCorroborate', val)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-lg pt-sm">
                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Minimum Confidence for Alert Escalation
                  </span>
                  <select
                    value={draft.minConfidenceForAlert}
                    onChange={(e) =>
                      updateDraft(
                        'minConfidenceForAlert',
                        e.target.value as WorkspaceSettings['minConfidenceForAlert']
                      )
                    }
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] text-[13px] text-[#f3f4f6] focus:outline-none focus:border-[#06b6d4]"
                  >
                    <option value="Direct Match">Direct Match only</option>
                    <option value="Corroborated">Corroborated or higher</option>
                    <option value="Possible">Possible or higher</option>
                  </select>
                </label>

                <label className="flex flex-col gap-xs">
                  <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                    Snapshot Retention Window (Days)
                  </span>
                  <input
                    type="number"
                    min={30}
                    max={365}
                    value={draft.retentionDays}
                    onChange={(e) => updateDraft('retentionDays', Number(e.target.value) || 90)}
                    className="w-full px-md py-[10px] rounded bg-[#0b0f19] border border-[#1f2937] font-mono text-[13px] text-[#f3f4f6] tabular-nums focus:outline-none focus:border-[#06b6d4]"
                  />
                </label>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'account' && (
          <div className="grid grid-cols-1 gap-lg">
            <section className="bg-[#111827] border border-[#1f2937] rounded-lg p-xl flex flex-col gap-lg">
              <header className="flex flex-wrap items-center justify-between gap-md">
                <div>
                  <h2 className="font-headline text-[15px] font-semibold text-[#f3f4f6]">
                    Active Analyst Session
                  </h2>
                  <p className="font-body text-[12px] text-[#9ca3af]">
                    Authenticated workspace credentials and session provenance.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-sm px-lg py-sm rounded bg-[#0b0f19] border border-[#1f2937] text-[12px] font-medium text-[#fecaca] hover:bg-[#450a0a]/50 hover:border-[#ef4444]/40 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </header>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                <div className="p-md rounded bg-[#0b0f19] border border-[#1f2937] flex flex-col gap-xs">
                  <dt className="font-label text-[11px] uppercase text-[#9ca3af]">Analyst Identity</dt>
                  <dd className="font-mono text-[12px] text-[#f3f4f6] truncate">{sessionEmail}</dd>
                </div>
                <div className="p-md rounded bg-[#0b0f19] border border-[#1f2937] flex flex-col gap-xs">
                  <dt className="font-label text-[11px] uppercase text-[#9ca3af]">Auth Method</dt>
                  <dd className="font-mono text-[12px] text-[#06b6d4]">
                    {sessionMethod === 'sso' ? 'SSO / Passkey' : 'Password + Workstation'}
                  </dd>
                </div>
                <div className="p-md rounded bg-[#0b0f19] border border-[#1f2937] flex flex-col gap-xs">
                  <dt className="font-label text-[11px] uppercase text-[#9ca3af]">Role</dt>
                  <dd className="font-mono text-[12px] text-[#f3f4f6]">TRACEFUSION Administrator</dd>
                </div>
              </dl>

              <div className="pt-md border-t border-[#1f2937] flex flex-col gap-sm">
                <span className="font-label text-[12px] font-medium text-[#d1d5db]">
                  Recent Chain-of-Custody Audit Events
                </span>
                <ul className="divide-y divide-[#1f2937] rounded bg-[#0b0f19] border border-[#1f2937] font-mono text-[12px]">
                  <li className="px-md py-sm flex items-center justify-between gap-sm">
                    <span className="text-[#e5e7eb]">Session authenticated ({sessionMethod.toUpperCase()})</span>
                    <span className="text-[#9ca3af] tabular-nums">2026-12-18 09:00 UTC</span>
                  </li>
                  <li className="px-md py-sm flex items-center justify-between gap-sm">
                    <span className="text-[#e5e7eb]">Snapshot SNAP-2026-001 SHA-256 verified</span>
                    <span className="text-[#9ca3af] tabular-nums">2026-12-18 04:12 UTC</span>
                  </li>
                  <li className="px-md py-sm flex items-center justify-between gap-sm">
                    <span className="text-[#e5e7eb]">Scope policy TF-AUTH-2026 confirmed</span>
                    <span className="text-[#9ca3af] tabular-nums">2026-12-17 18:40 UTC</span>
                  </li>
                </ul>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Save Toast */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 px-lg py-md rounded bg-[#111827] border border-[#06b6d4]/50 text-[#f3f4f6] shadow-2xl flex items-center gap-md"
        >
          <CheckCircle2 className="w-[18px] h-[18px] text-[#06b6d4] shrink-0" />
          <span className="font-body text-[12px]">{toastMsg}</span>
        </div>
      )}
    </main>
  );
};
