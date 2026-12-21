import React, { useState } from 'react';
import {
  LayoutDashboard,
  Crosshair,
  Radar,
  Network,
  History,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Settings,
  UserCheck,
  Menu,
  X,
} from 'lucide-react';
import type { PageId } from '../types/tracefusion';

interface SidebarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  findingsCount: number;
  collectorsOnline: string;
  onOpenSettings: () => void;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'scope-targets', label: 'Scope & Targets', icon: Crosshair },
  { id: 'asset-discovery', label: 'Asset Discovery', icon: Radar },
  { id: 'infrastructure-map', label: 'Infrastructure Map', icon: Network },
  { id: 'change-monitoring', label: 'Change Monitoring', icon: History },
  { id: 'tls-intelligence', label: 'TLS Intelligence', icon: ShieldCheck },
  { id: 'findings', label: 'Findings', icon: ShieldAlert },
  { id: 'reports', label: 'Reports', icon: FileText },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  findingsCount,
  collectorsOnline,
  onOpenSettings,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <aside className="w-full lg:w-60 shrink-0 bg-surface-secondary border-b lg:border-b-0 lg:border-r border-border lg:min-h-screen flex flex-col justify-between">
      <div>
        {/* Brand Area */}
        <div className="px-lg py-lg border-b border-border flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-md text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="2"
                y="2"
                width="24"
                height="24"
                rx="5"
                fill="#151F30"
                stroke="#29374A"
                strokeWidth="1.2"
              />
              <path
                d="M14 6.5L20.5 10.25V17.75L14 21.5L7.5 17.75V10.25L14 6.5Z"
                stroke="#36C5F0"
                strokeWidth="1.4"
              />
              <circle cx="14" cy="14" r="2.2" fill="#36B8A0" />
              <path
                d="M14 6.5V11.8M20.5 17.75L15.9 15.1M7.5 17.75L12.1 15.1"
                stroke="#36C5F0"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
            <div className="flex flex-col">
              <span className="font-headline text-headline-sm text-on-surface tracking-wider">
                TRACEFUSION
              </span>
              <span className="font-label text-label-sm text-on-surface-muted uppercase">
                Attack Surface Intel
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
            className="lg:hidden p-xs rounded bg-surface-elevated border border-border text-on-surface-muted hover:text-on-surface cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary"
          className={`${mobileOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-xs p-md`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const isFindings = item.id === 'findings';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center ${
                  isFindings ? 'justify-between' : ''
                } gap-md px-md py-sm rounded border transition-colors duration-state-change text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? 'bg-surface-elevated text-primary border-border'
                    : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-panel border-transparent'
                }`}
              >
                <div className="flex items-center gap-md">
                  <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  <span className="font-title text-title-sm whitespace-nowrap">{item.label}</span>
                </div>
                {isFindings && (
                  <span
                    className={`font-mono text-mono-sm px-xs rounded-sm tabular-nums ${
                      isActive
                        ? 'bg-surface-panel text-primary'
                        : 'bg-surface-elevated text-on-surface-muted'
                    }`}
                  >
                    {findingsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Section */}
      <div
        className={`${
          mobileOpen ? 'flex' : 'hidden'
        } lg:flex flex-col gap-sm p-md border-t border-border`}
      >
        <div className="px-md py-sm rounded bg-surface-panel border border-border flex items-center justify-between">
          <div className="flex items-center gap-sm">
            <span
              role="status"
              aria-label="System operational"
              className="inline-block w-2 h-2 rounded-full bg-success"
            />
            <span className="font-body text-body-sm text-on-surface">Collectors Online</span>
          </div>
          <span className="font-mono text-mono-sm text-secondary tabular-nums">
            {collectorsOnline}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleNavClick('settings')}
          aria-current={activePage === 'settings' ? 'page' : undefined}
          className={`flex items-center gap-md px-md py-sm rounded border transition-colors duration-state-change text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            activePage === 'settings'
              ? 'bg-surface-elevated text-primary border-border'
              : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-panel border-transparent'
          }`}
        >
          <Settings className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
          <span className="font-body text-body-md">Settings</span>
        </button>

        <div className="flex items-center gap-md px-md py-xs">
          <div className="w-7 h-7 rounded bg-primary-container border border-primary/30 flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4 text-on-primary-container" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-title-sm text-on-surface truncate">
              Security Analyst
            </span>
            <span className="font-body text-body-sm text-on-surface-muted truncate">
              TRACEFUSION Administrator
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
