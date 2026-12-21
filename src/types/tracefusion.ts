export type PageId =
  | 'overview'
  | 'scope-targets'
  | 'asset-discovery'
  | 'infrastructure-map'
  | 'change-monitoring'
  | 'tls-intelligence'
  | 'findings'
  | 'reports'
  | 'settings';

export type ScopeFilterValue = 'all' | 'prod' | 'pay';

export type ActivityRange = '7d' | '30d' | '90d';

export interface ActivityDataset {
  labels: string[];
  snapshots: string[];
  discovered: number[];
  hostsTotal: number[];
  hostsDelta: number[];
  changes: number[];
}

export interface OverviewChangeRow {
  asset: string;
  changeType: string;
  changeBadgeClass: string;
  previousValue: string;
  currentValue: string;
  firstObserved: string;
  confidence: string;
  confidenceBadgeClass: string;
  scopeKey: 'prod' | 'pay';
}

export interface OverviewFindingItem {
  id: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
  title: string;
  asset: string;
  date: string;
  statusLabel: string;
  statusClass: string;
  scopeKey: 'prod' | 'pay';
}

export type ScopeAuthStatus = 'Authorized' | 'Pending Approval' | 'Expired Authorization';

export interface ScopeTarget {
  id: string;
  target: string;
  includedScope: string;
  approvedIps: string;
  profile: string;
  window: string;
  status: ScopeAuthStatus;
}

export interface ExcludedTarget {
  target: string;
  category: string;
  reason: string;
  status: string;
}

export type AssetScopeStatus = 'In-Scope' | 'Pending Verification' | 'Excluded';
export type AssetLifecycle = 'Verified' | 'Discovered' | 'Pending Verification' | 'Inactive';

export interface DiscoveredAsset {
  id: string;
  host: string;
  ip: string;
  httpCode: string;
  httpLabel: string;
  httpBadgeClass: string;
  scopeStatus: AssetScopeStatus;
  lifecycle: AssetLifecycle;
  technology: string;
  sourceShort: string;
  dnsStatus: string;
  discoverySource: string;
  firstObserved: string;
  lastObserved: string;
  evidenceId: string;
  confidence: string;
  ports: string[];
  mapNodeId?: string;
  certCn?: string;
}

export type MapEntityType = 'domain' | 'subdomain' | 'ip' | 'asn' | 'cert' | 'service';

export interface MapNode {
  id: string;
  type: MapEntityType;
  typeBadge: string;
  shortLabel: string;
  fullTitle: string;
  searchLabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  accentText: string;
  firstObserved: string;
  lastVerified: string;
  confidence: 'Direct Match' | 'Corroborated' | 'Possible' | 'Weak';
  relations: Array<{ label: string; target: string; relId: string }>;
}

export interface MapEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeOpacity: number;
  inferred: boolean;
  src: string;
  dst: string;
  type: string;
  source: string;
  time: string;
  classification: 'Direct Observation' | 'Inferred Relationship';
}

export type ObservationState =
  | 'Newly Observed'
  | 'Still Observed'
  | 'Not Observed'
  | 'Confirmed Removed'
  | 'Unknown';

export type ConfidenceLevel = 'Direct Match' | 'Corroborated' | 'Possible' | 'Weak';

export interface ChangeEventRow {
  id: string;
  timestamp: string;
  asset: string;
  observationState: ObservationState;
  detail: string;
  confidence: ConfidenceLevel;
}

export interface SnapshotDiffData {
  id: string;
  label: string;
  totalTransitions: number;
  newlyDiscovered: string;
  ipChanges: string;
  certChanges: string;
  serviceChanges: string;
  notObserved: string;
  confirmedRemoved: string;
  unknown: string;
  additions: string[];
  removals: Array<{ text: string; tone: 'warning' | 'muted' | 'critical' }>;
}

export interface TlsCertificate {
  id: string;
  cn: string;
  issuerShort: string;
  issuerFull: string;
  prevIssuer: string;
  validFrom: string;
  validUntilDate: string;
  validUntilFull: string;
  statusLabel: string;
  badgeShort: string;
  statusTone: 'success' | 'warning' | 'critical';
  sourceShort: string;
  sourceFull: string;
  rotationLabel: string;
  prevSha: string;
  currSha: string;
  sanDiff: Array<{ tone: 'normal' | 'added' | 'removed'; text: string }>;
  history: Array<{ label: string; status: string; tone: 'success' | 'warning' | 'critical' | 'muted' }>;
}

export type FindingSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
export type FindingClassification = 'Confirmed Vulnerability' | 'Potential Concern' | 'Observation';

export interface SecurityFinding {
  id: string;
  severity: FindingSeverity;
  confidence: ConfidenceLevel;
  classification: FindingClassification;
  verification: 'Analyst-Verified' | 'Automatically Detected';
  title: string;
  shortAsset: string;
  fullAsset: string;
  summary: string;
  evidence: string;
  scanId: string;
  snapId: string;
  sourceTool: string;
  collectedAt: string;
  evidenceRef: string;
  nextStep: string;
}

export interface ReportChangeDetail {
  id: string;
  asset: string;
  changeType: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
  persistence: string;
  verificationStatus: 'Observed' | 'Unknown' | 'Confirmed Removed';
  prevObs: string;
  currObs: string;
  firstObserved: string;
  lastObserved: string;
  source: string;
  evidenceRef: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  severity: 'critical' | 'warning' | 'info';
  targetPage: PageId;
  unread: boolean;
}
