import React, { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  rateLimit: number;
  onSaveRateLimit: (rate: number) => void;
  autoCorroborate: boolean;
  onToggleAutoCorroborate: (val: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  rateLimit,
  onSaveRateLimit,
  autoCorroborate,
  onToggleAutoCorroborate,
}) => {
  const [localRate, setLocalRate] = useState(rateLimit);
  const [localCorroborate, setLocalCorroborate] = useState(autoCorroborate);
  const [savedToast, setSavedToast] = useState(false);

  if (!open) return null;

  const handleSave = () => {
    onSaveRateLimit(localRate);
    onToggleAutoCorroborate(localCorroborate);
    setSavedToast(true);
    setTimeout(() => {
      setSavedToast(false);
      onClose();
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface/80 flex items-center justify-center p-lg">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="w-full max-w-lg bg-surface-elevated border border-outline-subtle rounded-md shadow-2xl overflow-hidden"
      >
        <header className="px-lg py-md border-b border-border flex items-center justify-between">
          <div>
            <h2 id="settings-modal-title" className="font-headline text-headline-md text-on-surface">
              Collector &amp; Telemetry Settings
            </h2>
            <p className="font-body text-body-sm text-on-surface-muted">
              Configure probe rate limits, collector nodes, and verification thresholds
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="w-8 h-8 rounded bg-surface-panel border border-border text-on-surface-muted hover:text-on-surface flex items-center justify-center cursor-pointer"
          >
            <X className="w-[18px] h-[18px]" />
          </button>
        </header>

        <div className="p-lg flex flex-col gap-lg">
          <div className="p-md rounded bg-surface-secondary border border-border flex flex-col gap-sm">
            <span className="font-label text-label-sm uppercase text-on-surface-muted">
              Active Collector Mesh
            </span>
            <div className="grid grid-cols-3 gap-sm font-mono text-mono-sm">
              <div className="p-sm rounded bg-surface border border-border">
                <div className="text-on-surface">Collector-EU-01</div>
                <div className="text-success">Online · 18ms</div>
              </div>
              <div className="p-sm rounded bg-surface border border-border">
                <div className="text-on-surface">Collector-US-02</div>
                <div className="text-success">Online · 31ms</div>
              </div>
              <div className="p-sm rounded bg-surface border border-border">
                <div className="text-on-surface">Collector-AP-01</div>
                <div className="text-success">Online · 44ms</div>
              </div>
            </div>
          </div>

          <label className="flex flex-col gap-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">
                Global Active Probe Rate Limit
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {localRate} req/s
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={500}
              step={25}
              value={localRate}
              onChange={(e) => setLocalRate(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-md p-md rounded bg-surface-secondary border border-border cursor-pointer">
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-label-md text-on-surface">
                Multi-Resolver NXDOMAIN Corroboration
              </span>
              <span className="font-body text-body-sm text-on-surface-muted">
                Require 6 independent authoritative resolvers over 72h before marking Confirmed Removed
              </span>
            </div>
            <input
              type="checkbox"
              checked={localCorroborate}
              onChange={(e) => setLocalCorroborate(e.target.checked)}
              className="w-4 h-4 accent-primary rounded cursor-pointer"
            />
          </label>

          {savedToast && (
            <div className="flex items-center gap-sm text-body-sm text-success font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settings updated for active session.</span>
            </div>
          )}
        </div>

        <footer className="px-lg py-md border-t border-border bg-surface-panel flex items-center justify-end gap-sm">
          <button
            type="button"
            onClick={onClose}
            className="px-lg py-sm rounded bg-surface-elevated border border-border text-on-surface font-label text-label-md hover:bg-surface-hover cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md font-semibold hover:opacity-90 cursor-pointer"
          >
            Apply Settings
          </button>
        </footer>
      </div>
    </div>
  );
};
