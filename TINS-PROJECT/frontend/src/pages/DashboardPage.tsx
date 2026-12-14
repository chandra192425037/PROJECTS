import React, { useEffect, useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  RefreshCw, 
  TrendingUp, 
  Search, 
  Eye, 
  Cpu, 
  Lock, 
  Server, 
  Zap,
  Layers,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertOctagon
} from '../components/Icons';
import { ScanReport } from '../types';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
  setSelectedScanId: (id: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setActiveTab, setSelectedScanId }) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/dashboard');
      if (!res.ok) throw new Error('Failed to load dashboard data');
      const data = await res.json();
      setStats(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error communicating with backend API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const viewReport = (scanId: string) => {
    setSelectedScanId(scanId);
    setActiveTab('report');
  };

  if (loading && !stats) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
        <div className="text-sm font-mono text-slate-400">CONNECTING TO EXTENSIONWATCH SOC TELEMETRY...</div>
      </div>
    );
  }

  const s = stats?.stats || {
    total_scanned: 7,
    safe_count: 2,
    suspicious_count: 2,
    malicious_count: 3,
    average_risk_score: 65.4,
    recent_events: [],
    recent_scans: []
  };

  const threatCategories = stats?.threat_categories || {
    "Credential Harvesting": 3,
    "Wildcard Host Exploitation": 4,
    "Dynamic Code Evaluation": 3,
    "Affiliate / Link Hijacking": 2,
    "Obfuscated Payloads": 4,
    "Clipboard Sniffing": 1
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Top SOC Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              SECURITY OPERATIONS CENTER (SOC) &bull; LIVE SURVEILLANCE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Browser Threat Intelligence Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-mono rounded-lg glass-panel hover:bg-slate-800/60 border border-slate-700 text-slate-300 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
            <span>Sync Telemetry</span>
          </button>
          
          <button
            onClick={() => setActiveTab('scanner')}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
          >
            <Search className="w-3.5 h-3.5 text-slate-950" />
            <span>Launch Scan</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Total Scanned */}
        <div className="glass-panel p-5 rounded-xl border border-cyan-500/20">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>TOTAL SCANNED</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white font-mono">
            {s.total_scanned}
          </div>
          <div className="text-[11px] text-cyan-400/80 mt-1">
            Active SQLite Corpus
          </div>
        </div>

        {/* Safe Extensions */}
        <div className="glass-panel p-5 rounded-xl border border-emerald-500/20 bg-emerald-950/10">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>SAFE / BENIGN</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 font-mono glow-safe">
            {s.safe_count}
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-1">
            Score &lt; 30 (Approved)
          </div>
        </div>

        {/* Suspicious */}
        <div className="glass-panel p-5 rounded-xl border border-amber-500/20 bg-amber-950/10">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>SUSPICIOUS</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 font-mono glow-warning">
            {s.suspicious_count}
          </div>
          <div className="text-[11px] text-amber-400/80 mt-1">
            Score 30–59 (Audit Req.)
          </div>
        </div>

        {/* Confirmed Malicious */}
        <div className="glass-panel p-5 rounded-xl border border-rose-500/30 bg-rose-950/15">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>MALICIOUS THREATS</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-3xl font-extrabold text-rose-400 font-mono glow-danger">
            {s.malicious_count}
          </div>
          <div className="text-[11px] text-rose-400/80 mt-1">
            Score &ge; 60 (Quarantined)
          </div>
        </div>

        {/* Average Fleet Score */}
        <div className="glass-panel p-5 rounded-xl border border-blue-500/20">
          <div className="flex items-center justify-between text-slate-400 text-xs font-mono mb-2">
            <span>AVG FLEET RISK</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-3xl font-extrabold text-blue-300 font-mono">
            {s.average_risk_score}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Across All Scanned Targets
          </div>
        </div>

      </div>

      {/* Middle Row: Threat Vector Breakdown & Enclave Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Threat Distribution Bars */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-500/20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                TACTICS & TECHNIQUES
              </div>
              <h3 className="text-lg font-bold text-white mt-0.5">
                Observed Threat Vector Distribution
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-500">
              MITRE ATT&CK for Extensions
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {Object.entries(threatCategories).map(([category, count]: any) => {
              const maxCount = Math.max(...Object.values(threatCategories).map((v: any) => Number(v) || 1));
              const pct = Math.round(((Number(count) || 0) / maxCount) * 100);
              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between items-center text-slate-300">
                    <span>{category}</span>
                    <span className="text-cyan-400 font-bold">{count} extensions</span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${Math.max(pct, 8)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* System Subsystems & Enclave Health */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-5">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              SUBSYSTEM TELEMETRY
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Detection Engines Status
            </h3>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300">Static AST & Lexical Parser</span>
              </div>
              <span className="text-emerald-400 font-bold">ONLINE</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300">Disposable Sandbox Enclave</span>
              </div>
              <span className="text-cyan-400 font-bold">STANDBY READY</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300">Honeytoken Traps (Pass/Cookie/Card)</span>
              </div>
              <span className="text-emerald-400 font-bold">ARMED</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300">Random Forest + SHAP Explainer</span>
              </div>
              <span className="text-emerald-400 font-bold">ACTIVE (0-100)</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-300">SQLite ACID Audit Log</span>
              </div>
              <span className="text-cyan-400 font-bold">PERSISTENT</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/30 flex items-start gap-3">
            <Cpu className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 font-sans leading-relaxed">
              <strong>Isolated Execution Protocol:</strong> Suspicious extensions run strictly in disposable temporary enclaves with synthetic honeytoken credentials. Host data is completely isolated.
            </div>
          </div>
        </div>

      </div>

      {/* Recent Security Incidents Feed */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              REAL-TIME AUDIT STREAM
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Recent Interceptions & Security Events
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-500">
            Chronological Audit Feed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(s.recent_events || []).map((ev: any) => (
            <div 
              key={ev.id} 
              className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className={`px-2 py-0.5 rounded font-bold ${
                  ev.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                  ev.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                  'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                }`}>
                  {ev.severity} &bull; {ev.event_type}
                </span>
                <span className="text-slate-500 text-[11px]">{new Date(ev.timestamp).toLocaleTimeString()}</span>
              </div>
              <div className="text-sm font-semibold text-slate-100">{ev.title}</div>
              <div className="text-xs text-slate-400 font-sans">{ev.description}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Scanned Extensions Table */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              SCAN CORPUS ACTIVITY
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Recently Analyzed Extensions
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('history')}
            className="flex items-center gap-1.5 text-xs font-mono text-cyan-400 hover:text-cyan-300"
          >
            <span>View All Records in History</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Extension Name</th>
                <th className="py-3 px-4">Version / MV</th>
                <th className="py-3 px-4">Risk Score</th>
                <th className="py-3 px-4">Security Verdict</th>
                <th className="py-3 px-4">Critical Sinks</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {(s.recent_scans || []).map((scan: ScanReport) => {
                const isHigh = scan.verdict === 'HIGH RISK';
                const isSusp = scan.verdict === 'SUSPICIOUS';
                const colorClass = isHigh ? 'text-rose-400 bg-rose-500/10 border-rose-500/30' :
                                   isSusp ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
                                   'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
                return (
                  <tr key={scan.id} className="hover:bg-slate-900/40 transition-colors">
                    <td className="py-3 px-4 font-sans font-medium text-slate-100">
                      <div>{scan.name}</div>
                      <div className="text-[10px] font-mono text-slate-500 truncate max-w-xs">{scan.id}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      v{scan.version} <span className="text-[10px] text-cyan-400">(MV{scan.manifest_version})</span>
                    </td>
                    <td className="py-3 px-4 font-bold text-sm">
                      <span className={isHigh ? 'text-rose-400' : isSusp ? 'text-amber-400' : 'text-emerald-400'}>
                        {scan.risk_score}
                      </span>
                      <span className="text-[10px] text-slate-500">/100</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold border ${colorClass}`}>
                        {scan.verdict}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-sans">
                      {scan.findings_summary?.critical_findings || 0} critical &bull; {scan.findings_summary?.high_findings || 0} high
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => viewReport(scan.id)}
                        className="px-3 py-1 rounded bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-all"
                      >
                        Inspect &rarr;
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
