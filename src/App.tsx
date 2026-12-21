import { useEffect, useState } from 'react';
import {
  INITIAL_ASSETS,
  INITIAL_FINDINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCOPE_TARGETS,
} from './data/tracefusionData';
import type {
  DiscoveredAsset,
  NotificationItem,
  PageId,
  ScopeFilterValue,
  ScopeTarget,
  SecurityFinding,
} from './types/tracefusion';
import { Sidebar } from './components/Sidebar';
import { OverviewPage } from './components/OverviewPage';
import { ScopeTargetsPage } from './components/ScopeTargetsPage';
import { AssetDiscoveryPage } from './components/AssetDiscoveryPage';
import { InfrastructureMapPage } from './components/InfrastructureMapPage';
import { ChangeMonitoringPage } from './components/ChangeMonitoringPage';
import { TlsIntelligencePage } from './components/TlsIntelligencePage';
import { FindingsPage } from './components/FindingsPage';
import { ReportsPage } from './components/ReportsPage';
import { SettingsPage, type WorkspaceSettings } from './components/SettingsPage';
import { LoginPage } from './components/LoginPage';

const VALID_PAGES: PageId[] = [
  'overview',
  'scope-targets',
  'asset-discovery',
  'infrastructure-map',
  'change-monitoring',
  'tls-intelligence',
  'findings',
  'reports',
  'settings',
];

const DEFAULT_SETTINGS: WorkspaceSettings = {
  orgName: 'Acme Lab',
  primaryDomain: 'meridian-sec.io',
  authStatus: 'Verified',
  authorisedDomains: ['api.meridian-sec.io', 'mail.meridian-sec.io'],
  excludedDomains: ['billing.thirdparty.com'],
  discoveryMode: 'active',
  strictRedirectCheck: true,
  requireTwoFailedScans: true,
  autoComputeSha256: true,
  preventOverlappingScans: true,
  rateLimit: 250,
  autoCorroborate: true,
  enabledTools: {
    subfinder: true,
    ctLogs: true,
    dnsPython: true,
    httpTls: true,
    nmapLimited: true,
  },
  dnsResolvers: '1.1.1.1, 8.8.8.8, 9.9.9.9',
  scanCadence: '6h',
  maintenanceWindowStart: '02:00',
  maintenanceWindowEnd: '06:00',
  retentionDays: 90,
  minConfidenceForAlert: 'Corroborated',
};

function getInitialPage(): PageId {
  if (typeof window === 'undefined') return 'overview';
  const hash = window.location.hash.replace('#', '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'overview';
}

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface SessionState {
  authenticated: boolean;
  email: string;
  method: 'password' | 'sso';
}

function getInitialSession(): SessionState {
  if (typeof window !== 'undefined' && window.location.hash === '#login') {
    return { authenticated: false, email: 'analyst@meridian-sec.io', method: 'password' };
  }
  return loadStored<SessionState>('tf_session_v1', {
    authenticated: false,
    email: 'analyst@meridian-sec.io',
    method: 'password',
  });
}

export function App() {
  const [session, setSession] = useState<SessionState>(getInitialSession);
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);
  const [scopeFilter, setScopeFilter] = useState<ScopeFilterValue>('all');

  const [scopes, setScopes] = useState<ScopeTarget[]>(() =>
    loadStored('tf_scopes_v1', INITIAL_SCOPE_TARGETS)
  );
  const [assets, setAssets] = useState<DiscoveredAsset[]>(() =>
    loadStored('tf_assets_v1', INITIAL_ASSETS)
  );
  const [findings, setFindings] = useState<SecurityFinding[]>(() =>
    loadStored('tf_findings_v1', INITIAL_FINDINGS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadStored<Partial<WorkspaceSettings>>('tf_workspace_settings_v1', {}),
  }));

  // Cross-screen navigation context
  const [discoveryTarget, setDiscoveryTarget] = useState('meridian-sec.io');
  const [discoveryProfile, setDiscoveryProfile] = useState(
    'Balanced (Passive CT + Active DNS/HTTP)'
  );
  const [selectedMapNodeId, setSelectedMapNodeId] = useState<string | undefined>(
    undefined
  );
  const [selectedCertCn, setSelectedCertCn] = useState<string | undefined>(undefined);
  const [selectedFindingId, setSelectedFindingId] = useState<string | undefined>(
    undefined
  );

  useEffect(() => {
    try {
      localStorage.setItem('tf_scopes_v1', JSON.stringify(scopes));
    } catch {
      // ignore storage quota errors
    }
  }, [scopes]);

  useEffect(() => {
    try {
      localStorage.setItem('tf_assets_v1', JSON.stringify(assets));
    } catch {
      // ignore storage quota errors
    }
  }, [assets]);

  useEffect(() => {
    try {
      localStorage.setItem('tf_findings_v1', JSON.stringify(findings));
    } catch {
      // ignore storage quota errors
    }
  }, [findings]);

  useEffect(() => {
    try {
      localStorage.setItem('tf_workspace_settings_v1', JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    const onHashChange = () => {
      const rawHash = window.location.hash.replace('#', '');
      if (rawHash === 'login') {
        setSession((prev) => ({ ...prev, authenticated: false }));
        return;
      }
      const page = rawHash as PageId;
      if (VALID_PAGES.includes(page)) {
        setActivePage(page);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    window.location.hash = page;
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSignIn = ({
    email,
    remember,
    method,
  }: {
    email: string;
    remember: boolean;
    method: 'password' | 'sso';
  }) => {
    const nextSession: SessionState = { authenticated: true, email, method };
    setSession(nextSession);
    if (remember) {
      try {
        localStorage.setItem('tf_session_v1', JSON.stringify(nextSession));
      } catch {
        // ignore storage quota errors
      }
    }
    const target = VALID_PAGES.includes(activePage) ? activePage : 'overview';
    navigateTo(target);
  };

  const handleSignOut = () => {
    const nextSession: SessionState = {
      authenticated: false,
      email: session.email,
      method: session.method,
    };
    setSession(nextSession);
    try {
      localStorage.removeItem('tf_session_v1');
    } catch {
      // ignore storage quota errors
    }
    window.location.hash = 'login';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLaunchDiscoveryFromOverview = (domain: string, profile: string) => {
    setDiscoveryTarget(domain || 'meridian-sec.io');
    setDiscoveryProfile(profile);
    navigateTo('asset-discovery');
  };

  const handleRunDiscoveryComplete = (domain: string) => {
    const cleanDomain =
      domain.replace(/^https?:\/\//, '').split('/')[0] || 'meridian-sec.io';
    if (
      cleanDomain !== 'meridian-sec.io' &&
      !assets.some((a) => a.host === `edge.${cleanDomain}`)
    ) {
      const newAsset: DiscoveredAsset = {
        id: `asset-${Date.now()}`,
        host: `edge.${cleanDomain}`,
        ip: '198.51.100.144',
        httpCode: '200',
        httpLabel: 'HTTP 200',
        httpBadgeClass: 'bg-success-container text-on-success-container',
        scopeStatus: 'In-Scope',
        lifecycle: 'Discovered',
        technology: 'nginx / TLS 1.3',
        sourceShort: 'CT Log',
        dnsStatus: 'Resolved (A)',
        discoverySource: 'CT Log (crt.sh)',
        firstObserved: '2026-12-18 04:15 UTC',
        lastObserved: '2026-12-18 04:15 UTC',
        evidenceId: `EVD-2026-1218-CT-${Math.floor(100 + Math.random() * 899)}`,
        confidence: 'Corroborated',
        ports: ['443/tcp · TLS 1.3 · nginx'],
        mapNodeId: 'root',
      };
      setAssets((prev) => [newAsset, ...prev]);
    }
  };

  const handleAddScope = (target: Omit<ScopeTarget, 'id'>) => {
    const newScope: ScopeTarget = {
      ...target,
      id: `scope-${Date.now()}`,
    };
    setScopes((prev) => [newScope, ...prev]);
  };

  const handleUpdateScope = (id: string, updates: Partial<ScopeTarget>) => {
    setScopes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const handleRemoveScope = (id: string) => {
    setScopes((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateFinding = (id: string, updates: Partial<SecurityFinding>) => {
    setFindings((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updates } : f))
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  if (!session.authenticated) {
    return <LoginPage onSignIn={handleSignIn} />;
  }

  const totalAssetsCount = 1476 + assets.length;
  const totalFindingsCount = 10 + findings.length;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        findingsCount={totalFindingsCount}
        collectorsOnline="3/3"
        onOpenSettings={() => navigateTo('settings')}
      />

      {activePage === 'overview' && (
        <OverviewPage
          scopeFilter={scopeFilter}
          onChangeScopeFilter={setScopeFilter}
          onNavigate={navigateTo}
          onLaunchDiscovery={handleLaunchDiscoveryFromOverview}
          onInspectFinding={(findingId) => {
            setSelectedFindingId(findingId);
            navigateTo('findings');
          }}
          totalAssetsCount={totalAssetsCount}
          findingsCount={totalFindingsCount}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
        />
      )}

      {activePage === 'scope-targets' && (
        <ScopeTargetsPage
          scopes={scopes}
          onAddScope={handleAddScope}
          onUpdateScope={handleUpdateScope}
          onRemoveScope={handleRemoveScope}
        />
      )}

      {activePage === 'asset-discovery' && (
        <AssetDiscoveryPage
          assets={assets}
          initialTargetDomain={discoveryTarget}
          initialProfile={discoveryProfile}
          rateLimit={settings.rateLimit}
          onRunDiscoveryComplete={handleRunDiscoveryComplete}
          onOpenInMap={(nodeId) => {
            setSelectedMapNodeId(nodeId);
            navigateTo('infrastructure-map');
          }}
          onInspectTls={(certCn) => {
            setSelectedCertCn(certCn);
            navigateTo('tls-intelligence');
          }}
        />
      )}

      {activePage === 'infrastructure-map' && (
        <InfrastructureMapPage initialSelectedNodeId={selectedMapNodeId} />
      )}

      {activePage === 'change-monitoring' && <ChangeMonitoringPage />}

      {activePage === 'tls-intelligence' && (
        <TlsIntelligencePage initialSelectedCertCn={selectedCertCn} />
      )}

      {activePage === 'findings' && (
        <FindingsPage
          findings={findings}
          initialSelectedFindingId={selectedFindingId}
          onUpdateFinding={handleUpdateFinding}
        />
      )}

      {activePage === 'reports' && <ReportsPage />}

      {activePage === 'settings' && (
        <SettingsPage
          settings={settings}
          onSaveSettings={setSettings}
          sessionEmail={session.email}
          sessionMethod={session.method}
          onSignOut={handleSignOut}
        />
      )}
    </div>
  );
}

export default App;
