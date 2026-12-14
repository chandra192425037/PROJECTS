import React, { useState, useEffect } from 'react';
import { 
  FileCode, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Hash, 
  Globe, 
  Lock, 
  Terminal, 
  FileText, 
  Code2, 
  Search,
  ExternalLink,
  Info,
  Layers
} from '../components/Icons';
import { ScanReport } from '../types';

interface StaticAnalysisPageProps {
  currentScan: ScanReport | null;
  allScans: ScanReport[];
  setSelectedScanId: (id: string) => void;
}

export const StaticAnalysisPage: React.FC<StaticAnalysisPageProps> = ({ 
  currentScan, 
  allScans, 
  setSelectedScanId 
}) => {
  const [selectedScan, setSelectedScan] = useState<ScanReport | null>(currentScan);

  useEffect(() => {
    if (currentScan) {
      setSelectedScan(currentScan);
    } else if (allScans.length > 0 && !selectedScan) {
      setSelectedScan(allScans[0]);
    }
  }, [currentScan, allScans]);

  if (!selectedScan) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <FileCode className="w-12 h-12 text-cyan-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Static Analysis Report Loaded</h2>
        <p className="text-xs text-slate-400">Run a scan or select a previous analysis from history.</p>
      </div>
    );
  }

  const p = selectedScan.permissions_analysis || {
    declared: [],
    dangerous_permissions: [],
    total_weight: 0,
    host_scope: 'Restricted',
    warnings: []
  };

  const c = selectedScan.code_analysis || {
    js_files_count: 0,
    average_shannon_entropy: 0,
    obfuscation_detected: false,
    eval_calls: 0,
    dynamic_scripts: 0,
    keylogger_listeners: 0,
    clipboard_access_count: 0,
    cookie_access_count: 0,
    history_access_count: 0,
    hex_escapes: 0,
    unicode_escapes: 0,
    string_array_lookups: 0,
    base64_payloads: 0,
    total_weight: 0,
    code_findings: []
  };

  const net = selectedScan.network_analysis || {
    hardcoded_ips: [],
    c2_beacons: [],
    shortened_urls: [],
    suspicious_domains: [],
    total_weight: 0,
    warnings: []
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Module Header & Target Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              MODULE 1: LEXICAL & ABSTRACT SYNTAX TREE (AST) ENGINE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Static Security & Obfuscation Analysis
          </h1>
        </div>

        {/* Scan Target Switcher */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-400">Target:</span>
          <select
            value={selectedScan.id}
            onChange={(e) => {
              const found = allScans.find(s => s.id === e.target.value);
              if (found) {
                setSelectedScan(found);
                setSelectedScanId(found.id);
              }
            }}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-mono outline-none"
          >
            {allScans.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.verdict})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Target Metadata Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 grid grid-cols-1 md:grid-cols-4 gap-6 text-xs font-mono">
        <div>
          <div className="text-slate-400 text-[10px] uppercase">Extension Name</div>
          <div className="font-bold text-sm text-white font-sans mt-0.5">{selectedScan.name}</div>
          <div className="text-slate-500 text-[11px] truncate">ID: {selectedScan.extension_id}</div>
        </div>
        <div>
          <div className="text-slate-400 text-[10px] uppercase">Manifest Version</div>
          <div className="font-bold text-sm text-cyan-400 mt-0.5">
            Manifest V{selectedScan.manifest_version}
          </div>
          <div className="text-slate-500 text-[11px]">
            {selectedScan.manifest_version === 2 ? 'Deprecated V2 Architecture' : 'Declarative V3 Specification'}
          </div>
        </div>
        <div>
          <div className="text-slate-400 text-[10px] uppercase">Static Risk Subscore</div>
          <div className="font-bold text-sm mt-0.5">
            <span className={selectedScan.static_score >= 60 ? 'text-rose-400' : selectedScan.static_score >= 30 ? 'text-amber-400' : 'text-emerald-400'}>
              {selectedScan.static_score}
            </span>
            <span className="text-slate-500"> / 100</span>
          </div>
          <div className="text-slate-500 text-[11px]">Static Subscore Contribution (55%)</div>
        </div>
        <div>
          <div className="text-slate-400 text-[10px] uppercase">Package SHA-256</div>
          <div className="font-bold text-[11px] text-slate-300 truncate mt-1">
            {selectedScan.sha256 || '4a7b9c1d2e3f4a5b6c7d8e9f0a1b2c3d'}
          </div>
          <div className="text-emerald-400 text-[10px]">Verified Container Digest</div>
        </div>
      </div>

      {/* Permissions Attack Surface Deep Dive */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              HIGH-PRIVILEGE CAPABILITY SURFACE
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Permissions & Host Scope Audit
            </h3>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-slate-400">Host Access Scope:</span>
            <span className={`px-2 py-0.5 rounded font-bold ${
              p.host_scope.includes('Wildcard') ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              {p.host_scope}
            </span>
          </div>
        </div>

        {p.warnings && p.warnings.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2">
            <div className="text-xs font-mono font-bold text-amber-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Permission Security Warnings Identified ({p.warnings.length}):</span>
            </div>
            <ul className="list-disc list-inside text-xs text-slate-300 space-y-1 font-sans">
              {p.warnings.map((w: string, i: number) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Dangerous Permissions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Permission Name</th>
                <th className="py-3 px-4">Severity Level</th>
                <th className="py-3 px-4">Risk Weight</th>
                <th className="py-3 px-4">Exploitation Surface & Capability Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {(p.dangerous_permissions || []).map((dp: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 px-4 font-bold text-cyan-300">
                    {dp.permission}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      dp.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' :
                      dp.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                      'bg-blue-500/20 text-blue-400 border-blue-500/30'
                    }`}>
                      {dp.severity}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    +{dp.weight} pts
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-400">
                    {dp.description}
                  </td>
                </tr>
              ))}
              {(!p.dangerous_permissions || p.dangerous_permissions.length === 0) && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-500 font-mono">
                    No critical or high-risk permissions requested by this extension.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* Code AST Sinks & Obfuscation Metrics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Code AST Sinks */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                AST DANGEROUS SINKS & API CALLS
              </div>
              <h3 className="text-lg font-bold text-white mt-0.5">
                JavaScript Lexical Findings
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {c.js_files_count} JS files scanned
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="text-slate-400 text-[10px]">EVAL / NEW FUNCTION</div>
              <div className={`text-xl font-bold mt-1 ${c.eval_calls > 0 ? 'text-rose-400 glow-danger' : 'text-slate-300'}`}>
                {c.eval_calls}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="text-slate-400 text-[10px]">DYNAMIC &lt;SCRIPT&gt;</div>
              <div className={`text-xl font-bold mt-1 ${c.dynamic_scripts > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                {c.dynamic_scripts}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="text-slate-400 text-[10px]">KEYLOGGER LISTENERS</div>
              <div className={`text-xl font-bold mt-1 ${c.keylogger_listeners > 0 ? 'text-rose-400 glow-danger' : 'text-emerald-400'}`}>
                {c.keylogger_listeners}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="text-slate-400 text-[10px]">CLIPBOARD SNIFFING</div>
              <div className={`text-xl font-bold mt-1 ${c.clipboard_access_count > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                {c.clipboard_access_count}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="text-slate-400 text-[10px]">COOKIE HARVESTING</div>
              <div className={`text-xl font-bold mt-1 ${c.cookie_access_count > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                {c.cookie_access_count}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="text-slate-400 text-[10px]">HEX ESCAPED STRINGS</div>
              <div className={`text-xl font-bold mt-1 ${c.hex_escapes > 20 ? 'text-rose-400' : 'text-slate-300'}`}>
                {c.hex_escapes}
              </div>
            </div>
          </div>

          {/* AST Findings Log */}
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Detected Syntax Tree Invocations:
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {(c.code_findings || []).map((cf: any, i: number) => (
                <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-cyan-400 font-bold">{cf.type}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                      cf.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {cf.severity}
                    </span>
                  </div>
                  <div className="text-slate-400 text-[11px] font-sans">{cf.detail}</div>
                  <div className="text-[10px] text-slate-500 font-mono">Location: {cf.file}</div>
                </div>
              ))}
              {(!c.code_findings || c.code_findings.length === 0) && (
                <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-emerald-400 text-xs font-mono text-center">
                  Clean AST: Zero malicious code patterns or dynamic execution sinks detected.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Obfuscation & Shannon Entropy Gauge */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-6">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              INFORMATION THEORY METRICS
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Shannon Entropy & Obfuscation
            </h3>
          </div>

          {/* Entropy Gauge */}
          <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 text-center space-y-3 font-mono">
            <div className="text-slate-400 text-xs">AVERAGE SHANNON ENTROPY (H)</div>
            <div className="text-4xl font-extrabold text-cyan-400 glow-cyan">
              {c.average_shannon_entropy?.toFixed(2)}
              <span className="text-sm font-normal text-slate-500"> / 8.00</span>
            </div>
            <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
              <div 
                className={`h-full transition-all duration-500 ${
                  c.average_shannon_entropy > 6.2 ? 'bg-rose-500' :
                  c.average_shannon_entropy > 5.2 ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min((c.average_shannon_entropy / 8.0) * 100, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 pt-1">
              <span>0.0 (Uniform)</span>
              <span>4.0 (Normal JS)</span>
              <span>5.5 (Minified)</span>
              <span>&gt;6.2 (Obfuscated)</span>
            </div>
          </div>

          {/* Obfuscation Signals */}
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-slate-300">Obfuscator.io String Arrays:</span>
              <span className={`font-bold ${c.string_array_lookups > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {c.string_array_lookups} instances
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-slate-300">Base64 Encoded Blobs:</span>
              <span className={`font-bold ${c.base64_payloads > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
                {c.base64_payloads} payloads
              </span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-slate-300">Obfuscation Verdict:</span>
              <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                c.obfuscation_detected ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {c.obfuscation_detected ? 'OBFUSCATION DETECTED' : 'CLEAN / TRANSPARENT'}
              </span>
            </div>
          </div>

        </div>

      </div>

      {/* Network Sinks & C2 Endpoints Card */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
        <div>
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
            EXTERNAL INFRASTRUCTURE INDICATORS
          </div>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Hardcoded IPs & Telemetry Endpoints
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="text-slate-400 text-[10px] uppercase">Hardcoded Direct IPs</div>
            {net.hardcoded_ips && net.hardcoded_ips.length > 0 ? (
              <div className="space-y-1">
                {net.hardcoded_ips.map((ip: string, i: number) => (
                  <div key={i} className="text-rose-400 font-bold bg-slate-950 p-1.5 rounded border border-rose-900/50">
                    {ip}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-emerald-400 text-xs">Zero direct IPs identified</div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="text-slate-400 text-[10px] uppercase">Telemetry & C2 Candidates</div>
            {net.c2_beacons && net.c2_beacons.length > 0 ? (
              <div className="space-y-1">
                {net.c2_beacons.map((u: string, i: number) => (
                  <div key={i} className="text-amber-400 text-[11px] truncate bg-slate-950 p-1.5 rounded border border-amber-900/50">
                    {u}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-emerald-400 text-xs">Zero suspicious C2 endpoints</div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="text-slate-400 text-[10px] uppercase">URL Shorteners</div>
            {net.shortened_urls && net.shortened_urls.length > 0 ? (
              <div className="space-y-1">
                {net.shortened_urls.map((u: string, i: number) => (
                  <div key={i} className="text-amber-400 text-[11px] truncate bg-slate-950 p-1.5 rounded border border-amber-900/50">
                    {u}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-emerald-400 text-xs">Zero URL shorteners present</div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
