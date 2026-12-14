// ExtensionWatch Type Definitions

export interface DangerousPermission {
  permission: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
  weight: number;
}

export interface PermissionsAnalysis {
  declared: string[];
  dangerous_permissions: DangerousPermission[];
  total_weight: number;
  host_scope: string;
  warnings: string[];
}

export interface ManifestAnalysis {
  manifest_version: number;
  csp: any;
  update_url: string;
  weight: number;
  warnings: string[];
}

export interface CodeFinding {
  file: string;
  type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  detail: string;
}

export interface CodeAnalysis {
  js_files_count: number;
  average_shannon_entropy: number;
  obfuscation_detected: boolean;
  eval_calls: number;
  dynamic_scripts: number;
  keylogger_listeners: number;
  clipboard_access_count: number;
  cookie_access_count: number;
  history_access_count: number;
  hex_escapes: number;
  unicode_escapes: number;
  string_array_lookups: number;
  base64_payloads: number;
  total_weight: number;
  code_findings: CodeFinding[];
}

export interface NetworkAnalysis {
  hardcoded_ips: string[];
  c2_beacons: string[];
  shortened_urls: string[];
  suspicious_domains: string[];
  total_weight: number;
  warnings: string[];
}

export interface NetworkCall {
  method: string;
  url: string;
  status: number;
  payload_snippet: string;
  exfiltration_flag: boolean;
  token_type: string;
}

export interface DomMutation {
  type: string;
  tag: string;
  target_page: string;
}

export interface TelemetryLog {
  timestamp: string;
  phase: string;
  message: string;
}

export interface DynamicTelemetry {
  sandbox_status: string;
  sandbox_mode: string;
  dynamic_score: number;
  honeytoken_exfiltration: boolean;
  leaked_honeytokens: string[];
  network_requests: NetworkCall[];
  dom_modifications: DomMutation[];
  cookies_accessed_count: number;
  redirects_detected_count: number;
  telemetry_timeline: TelemetryLog[];
}

export interface ShapContribution {
  feature: string;
  delta: number;
  category: 'permissions' | 'code' | 'dynamic' | 'manifest' | 'network';
}

export interface Explainability {
  base_value: number;
  shap_contributions: ShapContribution[];
  top_reasons: string[];
}

export interface FindingsSummary {
  critical_findings: number;
  high_findings: number;
  medium_findings: number;
  low_findings: number;
}

export interface ScanReport {
  id: string;
  extension_id: string;
  name: string;
  version: string;
  manifest_version: number;
  description: string;
  author: string;
  created_at: string;
  risk_score: number;
  verdict: 'LOW RISK' | 'SUSPICIOUS' | 'HIGH RISK';
  verdict_color: 'emerald' | 'amber' | 'rose';
  static_score: number;
  dynamic_score: number;
  ml_score: number;
  ml_model: string;
  findings_summary: FindingsSummary;
  permissions_analysis: PermissionsAnalysis;
  code_analysis: CodeAnalysis;
  network_analysis: NetworkAnalysis;
  dynamic_telemetry: DynamicTelemetry;
  explainability: Explainability;
  recommended_action: string;
  sha256: string;
  status: string;
}

export interface DashboardStats {
  total_scanned: number;
  safe_count: number;
  suspicious_count: number;
  malicious_count: number;
  average_risk_score: number;
  recent_events: {
    id: number;
    scan_id: string;
    event_type: string;
    severity: string;
    title: string;
    description: string;
    timestamp: string;
  }[];
  recent_scans: ScanReport[];
}

export interface SampleExtension {
  id: string;
  name: string;
  type: string;
  expected_verdict: string;
  filename: string;
  description: string;
}
