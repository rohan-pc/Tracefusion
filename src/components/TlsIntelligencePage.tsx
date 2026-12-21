import React, { useEffect, useState } from 'react';
import { TLS_CERTIFICATES } from '../data/tracefusionData';

interface TlsIntelligencePageProps {
  initialSelectedCertCn?: string;
}

export const TlsIntelligencePage: React.FC<TlsIntelligencePageProps> = ({
  initialSelectedCertCn,
}) => {
  const [selectedId, setSelectedId] = useState<string>(TLS_CERTIFICATES[0].id);

  useEffect(() => {
    if (initialSelectedCertCn) {
      const match = TLS_CERTIFICATES.find((c) => c.cn === initialSelectedCertCn);
      if (match) setSelectedId(match.id);
    }
  }, [initialSelectedCertCn]);

  const activeCert =
    TLS_CERTIFICATES.find((c) => c.id === selectedId) ?? TLS_CERTIFICATES[0];

  const statusBadgeClass = (tone: 'success' | 'warning' | 'critical') => {
    if (tone === 'success') return 'bg-success-container text-on-success-container';
    if (tone === 'warning') return 'bg-warning-container text-on-warning-container';
    return 'bg-critical-container text-on-critical-container';
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col">
      <header className="border-b border-border bg-surface-secondary/60 px-xl py-lg flex flex-wrap items-center justify-between gap-lg">
        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-headline-lg text-on-surface">TLS Intelligence</h1>
          <p className="font-body text-body-md text-on-surface-muted">
            Certificate inventory, expiry posture, SAN coverage, and cryptographic fingerprints.
          </p>
        </div>
        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
          194 Certificates Indexed
        </span>
      </header>

      <div className="p-xl flex flex-col gap-xl max-w-[1440px] w-full mx-auto tf-page-enter">
        {/* Certificate Expiry Distribution Bar & Cards */}
        <section
          aria-label="Certificate expiry summary"
          className="bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-lg">
            <div className="p-md rounded bg-surface-secondary border border-border flex items-center justify-between">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-success">
                  Valid (&gt; 30 Days)
                </span>
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  168
                </span>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                86.6%
              </span>
            </div>
            <div className="p-md rounded bg-surface-secondary border border-border flex items-center justify-between">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-warning">
                  Expiring Soon (≤ 30 Days)
                </span>
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  18
                </span>
              </div>
              <span className="font-mono text-mono-sm text-warning tabular-nums">9.3%</span>
            </div>
            <div className="p-md rounded bg-surface-secondary border border-border flex items-center justify-between">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm uppercase text-critical">Expired</span>
                <span className="font-display text-display-lg text-on-surface tabular-nums">
                  8
                </span>
              </div>
              <span className="font-mono text-mono-sm text-critical tabular-nums">4.1%</span>
            </div>
          </div>

          {/* Segmented Expiry Distribution Bar */}
          <div
            className="w-full h-3 rounded-sm bg-surface-secondary overflow-hidden flex border border-border"
            role="img"
            aria-label="86.6% valid, 9.3% expiring soon, 4.1% expired"
          >
            <div className="bg-success h-full" style={{ width: '86.6%' }} />
            <div className="bg-warning h-full" style={{ width: '9.3%' }} />
            <div className="bg-critical h-full" style={{ width: '4.1%' }} />
          </div>
        </section>

        {/* Inventory Table + Certificate Inspection Panel */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
          <div className="xl:col-span-7 bg-surface-panel border border-border rounded-md overflow-hidden">
            <div className="px-lg py-md border-b border-border bg-surface-secondary flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">
                Certificate Inventory
              </h2>
              <span className="font-mono text-mono-sm text-on-surface-muted">
                Click row to inspect rotation &amp; SAN diff
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-secondary border-b border-border">
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Common Name / SAN</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Issuer</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Valid Until</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Status</span>
                    </th>
                    <th scope="col" className="px-md py-sm text-on-surface-muted uppercase">
                      <span className="font-label text-label-sm">Source</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {TLS_CERTIFICATES.map((cert) => {
                    const isSelected = cert.id === activeCert.id;
                    return (
                      <tr
                        key={cert.id}
                        onClick={() => setSelectedId(cert.id)}
                        className={`cursor-pointer transition-colors duration-state-change ${
                          isSelected ? 'bg-surface-elevated' : 'hover:bg-surface-elevated'
                        }`}
                      >
                        <td
                          className={`px-md py-md font-mono text-mono-sm ${
                            isSelected ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {cert.cn}
                        </td>
                        <td className="px-md py-md text-body-sm text-on-surface">
                          {cert.issuerShort}
                        </td>
                        <td
                          className={`px-md py-md font-mono text-mono-sm tabular-nums ${
                            cert.statusTone === 'warning'
                              ? 'text-warning'
                              : cert.statusTone === 'critical'
                              ? 'text-critical'
                              : 'text-on-surface'
                          }`}
                        >
                          {cert.validUntilDate}
                        </td>
                        <td className="px-md py-md whitespace-nowrap">
                          <span
                            className={`px-sm py-xs rounded-sm font-label text-label-sm ${statusBadgeClass(
                              cert.statusTone
                            )}`}
                          >
                            {cert.statusLabel}
                          </span>
                        </td>
                        <td className="px-md py-md text-body-sm text-on-surface-muted whitespace-nowrap">
                          {cert.sourceShort}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Certificate Inspection Panel */}
          <aside
            aria-label="Certificate inspection panel"
            className="xl:col-span-5 bg-surface-panel border border-border rounded-md p-lg flex flex-col gap-lg"
          >
            <header className="pb-md border-b border-border flex items-start justify-between gap-md">
              <div className="flex flex-col gap-xs min-w-0">
                <span className="font-label text-label-sm uppercase text-primary">
                  Certificate Inspection
                </span>
                <h2 className="font-mono text-mono-md text-on-surface font-medium truncate">
                  {activeCert.cn}
                </h2>
              </div>
              <span
                className={`px-sm py-xs rounded-sm font-label text-label-sm shrink-0 ${statusBadgeClass(
                  activeCert.statusTone
                )}`}
              >
                {activeCert.badgeShort}
              </span>
            </header>

            <dl className="grid grid-cols-2 gap-md text-body-sm">
              <div className="flex flex-col gap-xs">
                <dt className="text-on-surface-muted">Current Issuer</dt>
                <dd className="text-on-surface">{activeCert.issuerFull}</dd>
              </div>
              <div className="flex flex-col gap-xs">
                <dt className="text-on-surface-muted">Collection Source</dt>
                <dd className="text-on-surface">{activeCert.sourceFull}</dd>
              </div>
              <div className="flex flex-col gap-xs">
                <dt className="text-on-surface-muted">Valid From</dt>
                <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {activeCert.validFrom}
                </dd>
              </div>
              <div className="flex flex-col gap-xs">
                <dt className="text-on-surface-muted">Valid Until</dt>
                <dd className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {activeCert.validUntilFull}
                </dd>
              </div>
            </dl>

            {/* Certificate Replacement Comparison */}
            <div className="p-md rounded bg-surface-secondary border border-border flex flex-col gap-md">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm uppercase text-primary">
                  Replacement Comparison
                </span>
                <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                  {activeCert.rotationLabel}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-sm text-body-sm">
                <div className="flex flex-col gap-xs">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Previous Issuer
                  </span>
                  <span className="text-on-surface-muted">{activeCert.prevIssuer}</span>
                </div>
                <div className="flex flex-col gap-xs">
                  <span className="font-label text-label-sm text-on-surface-muted">
                    Current Issuer
                  </span>
                  <span className="text-on-surface font-medium">{activeCert.issuerShort}</span>
                </div>
              </div>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-on-surface-muted">
                  SAN Changes (Previous → Current)
                </span>
                <ul className="flex flex-col gap-xs font-mono text-mono-sm">
                  {activeCert.sanDiff.map((s) => (
                    <li
                      key={s.text}
                      className={
                        s.tone === 'added'
                          ? 'text-success'
                          : s.tone === 'removed'
                          ? 'text-critical'
                          : 'text-on-surface'
                      }
                    >
                      {s.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-on-surface-muted">
                  SHA-256 Fingerprint Diff
                </span>
                <div className="p-xs rounded bg-surface border border-border font-mono text-mono-sm text-on-surface-muted truncate">
                  Prev: <span>{activeCert.prevSha}</span>
                </div>
                <div className="p-xs rounded bg-surface border border-border font-mono text-mono-sm text-primary truncate">
                  Curr: <span>{activeCert.currSha}</span>
                </div>
              </div>
            </div>

            {/* Certificate History */}
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm uppercase text-on-surface-muted">
                Certificate History
              </span>
              <ul className="flex flex-col gap-xs text-body-sm">
                {activeCert.history.map((h) => (
                  <li
                    key={h.label}
                    className="p-sm rounded bg-surface-secondary border border-border flex items-center justify-between gap-sm"
                  >
                    <span className="font-mono text-mono-sm text-on-surface">{h.label}</span>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        h.tone === 'success'
                          ? 'text-success'
                          : h.tone === 'warning'
                          ? 'text-warning'
                          : h.tone === 'critical'
                          ? 'text-critical'
                          : 'text-on-surface-muted'
                      }`}
                    >
                      {h.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
};
