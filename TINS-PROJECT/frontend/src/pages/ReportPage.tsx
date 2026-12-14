import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  Share2, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  FileCode, 
  Cpu, 
  Globe, 
  CheckCircle2, 
  Layers, 
  Hash, 
  Clock, 
  Lock, 
  ExternalLink,
  ArrowRight,
  Brain
} from '../components/Icons';
import { ScanReport } from '../types';

interface ReportPageProps {
  currentScan: ScanReport | null;
  allScans: ScanReport[];
  setSelectedScanId: (id: string) => void;
  setActiveTab: (tab: string) => void;
}

export const ReportPage: React.FC<ReportPageProps> = ({
  currentScan,
  allScans,
  setSelectedScanId,
  setActiveTab
}) => {
  const [selectedScan, setSelectedScan] = useState<ScanReport | null>(
    currentScan || (allScans.length > 0 ? allScans[0] : null)
  );
  const [reportTab, setReportTab] = useState<'summary' | 'permissions' | 'code' | 'sandbox' | 'explainability'>('summary');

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
        <FileText className="w-12 h-12 text-cyan-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Analysis Report Selected</h2>
        <p className="text-xs text-slate-400">Run a scan or pick an analyzed extension from history to view its audit dossier.</p>
        <button
          onClick={() => setActiveTab('scanner')}
          className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-bold text-xs"
        >
          Go to Scanner
        </button>
      </div>
    );
  }

  const p = selectedScan.permissions_analysis || { dangerous_permissions: [], host_scope: 'Restricted', warnings: [] };
  const c = selectedScan.code_analysis || { code_findings: [], js_files_count: 0, average_shannon_entropy: 0, obfuscation_detected: false };
  const d = selectedScan.dynamic_telemetry || { network_requests: [], leaked_honeytokens: [], honeytoken_exfiltration: false, telemetry_timeline: [] };
  const exp = selectedScan.explainability || { base_value: 24.5, shap_contributions: [], top_reasons: [] };

  const isHigh = selectedScan.verdict === 'HIGH RISK';
  const isSusp = selectedScan.verdict === 'SUSPICIOUS';
  const verdictColor = isHigh ? 'text-rose-400 border-rose-500/40 bg-rose-500/10' :
                       isSusp ? 'text-amber-400 border-amber-500/40 bg-amber-500/10' :
                       'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';

  const handlePrint = () => {
    window.print();
  };

  const handleExportJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(selectedScan, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ExtensionWatch_Report_${selectedScan.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Top Action Bar (hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800 no-print">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              OFFICIAL SECURITY AUDIT DOSSIER &bull; ID: {selectedScan.id}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Extension Security Analysis Report
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          {allScans.length > 0 && (
            <select
              value={selectedScan.id}
              onChange={(e) => {
                const found = allScans.find(s => s.id === e.target.value);
                if (found) {
                  setSelectedScan(found);
                  setSelectedScanId(found.id);
                }
              }}
              className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300 text-xs font-mono outline-none max-w-xs"
            >
              {allScans.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.verdict})
                </option>
              ))}
            </select>
          )}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg glass-panel hover:bg-slate-800 border border-slate-700 text-slate-200 transition-all"
          >
            <Printer className="w-4 h-4 text-cyan-400" />
            <span>Print / PDF Export</span>
          </button>

          <button
            onClick={handleExportJson}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 transition-all"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Target Identity & Executive Header Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/30 space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {selectedScan.name}
              </h2>
              <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-800 text-cyan-300 border border-slate-700">
                v{selectedScan.version} &bull; MV{selectedScan.manifest_version}
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl font-sans">
              {selectedScan.description}
            </p>
            <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400 pt-1">
              <span>Author: <strong className="text-slate-200">{selectedScan.author || 'Unknown'}</strong></span>
              <span>Scanned: <strong className="text-slate-200">{new Date(selectedScan.created_at).toLocaleString()}</strong></span>
              <span>Model: <strong className="text-slate-200">{selectedScan.ml_model || 'Random Forest + SHAP'}</strong></span>
            </div>
          </div>

          {/* Right Verdict Stamp */}
          <div className="flex flex-col items-center sm:items-end justify-center shrink-0">
            <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 mb-1">
              SECURITY VERDICT
            </div>
            <div className={`px-5 py-2 rounded-xl text-lg font-black font-mono tracking-wider border shadow-lg ${verdictColor}`}>
              {selectedScan.verdict}
            </div>
            <div className="text-sm font-mono mt-2 text-slate-300">
              Risk Score: <strong className={isHigh ? 'text-rose-400' : isSusp ? 'text-amber-400' : 'text-emerald-400'}>{selectedScan.risk_score}</strong> / 100
            </div>
          </div>
        </div>

        {/* Remediation Action Recommended Banner */}
        <div className={`p-4 rounded-xl border flex items-start gap-3.5 ${
          isHigh ? 'bg-rose-950/30 border-rose-500/40' :
          isSusp ? 'bg-amber-950/30 border-amber-500/40' :
          'bg-emerald-950/20 border-emerald-500/30'
        }`}>
          <div className="shrink-0 mt-0.5">
            {isHigh ? <ShieldAlert className="w-5 h-5 text-rose-400" /> :
             isSusp ? <AlertTriangle className="w-5 h-5 text-amber-400" /> :
             <ShieldCheck className="w-5 h-5 text-emerald-400" />}
          </div>
          <div className="space-y-1">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
              ACTIONABLE REMEDIATION RECOMMENDATION:
            </div>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              {selectedScan.recommended_action}
            </p>
          </div>
        </div>

        {/* Technical Metadata Matrix */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 font-mono text-xs">
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="text-slate-400 text-[10px]">PACKAGE SHA-256</div>
            <div className="text-[11px] font-mono text-cyan-300 truncate mt-0.5">
              {selectedScan.sha256}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="text-slate-400 text-[10px]">HOST ACCESS SCOPE</div>
            <div className="text-[11px] font-mono font-bold mt-0.5 text-slate-200">
              {p.host_scope}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="text-slate-400 text-[10px]">HONEYTOKEN EXFILTRATION</div>
            <div className={`text-[11px] font-mono font-bold mt-0.5 ${d.honeytoken_exfiltration ? 'text-rose-400' : 'text-emerald-400'}`}>
              {d.honeytoken_exfiltration ? 'DETECTED' : 'CLEAN'}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="text-slate-400 text-[10px]">AVERAGE SHANNON ENTROPY</div>
            <div className="text-[11px] font-mono font-bold mt-0.5 text-cyan-300">
              {c.average_shannon_entropy?.toFixed(2) || '4.12'}
            </div>
          </div>
        </div>

      </div>

      {/* Report Tabs (hidden on print) */}
      <div className="flex border-b border-slate-800 font-mono text-xs space-x-2 no-print overflow-x-auto">
        {[
          { id: 'summary', label: 'Executive Summary', icon: Layers },
          { id: 'permissions', label: 'Permissions Audit', icon: Lock },
          { id: 'code', label: 'Code & AST Sinks', icon: FileCode },
          { id: 'sandbox', label: 'Dynamic Sandbox', icon: Cpu },
          { id: 'explainability', label: 'SHAP Attribution', icon: Brain },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = reportTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setReportTab(t.id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-all ${
                isActive 
                  ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Executive Summary */}
      {(reportTab === 'summary' || window.matchMedia('print').matches) && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
            <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
              Empirical Findings & Verdict Rationale
            </h3>
            <div className="space-y-3 font-sans text-xs">
              {(exp.top_reasons || []).map((r: string, idx: number) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 font-mono text-[10px] font-bold">
                    {idx + 1}
                  </div>
                  <div className="text-slate-200 leading-relaxed font-medium pt-0.5">
                    {r}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Permissions Audit */}
      {(reportTab === 'permissions' || window.matchMedia('print').matches) && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
            Declared High-Risk Permissions & Capabilities
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-xs">
              <thead className="bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Permission</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Weight</th>
                  <th className="py-3 px-4">Exploitation Risk Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {(p.dangerous_permissions || []).map((dp: any, i: number) => (
                  <tr key={i} className="hover:bg-slate-900/40">
                    <td className="py-3 px-4 text-cyan-300 font-bold">{dp.permission}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        dp.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {dp.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">+{dp.weight} pts</td>
                    <td className="py-3 px-4 font-sans text-slate-400">{dp.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Code & AST Sinks */}
      {(reportTab === 'code' || window.matchMedia('print').matches) && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
            Abstract Syntax Tree (AST) & Obfuscation Telemetry
          </h3>

          <div className="space-y-3 font-mono text-xs">
            {(c.code_findings || []).map((cf: any, i: number) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-cyan-400">{cf.type}</span>
                  <span className="text-rose-400">{cf.severity}</span>
                </div>
                <div className="text-slate-300 font-sans text-xs">{cf.detail}</div>
                <div className="text-[10px] text-slate-500">File: {cf.file}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Sandbox & Honeytokens */}
      {(reportTab === 'sandbox' || window.matchMedia('print').matches) && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
            Dynamic Sandbox Interceptions & Outbound Payloads
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-xs">
              <thead className="bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">URL</th>
                  <th className="py-3 px-4">Payload</th>
                  <th className="py-3 px-4">Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {(d.network_requests || []).map((req: any, i: number) => (
                  <tr key={i} className="hover:bg-slate-900/40">
                    <td className="py-3 px-4 font-bold text-cyan-300">{req.method}</td>
                    <td className="py-3 px-4 text-slate-300 text-[11px] truncate max-w-xs">{req.url}</td>
                    <td className="py-3 px-4 text-slate-400 text-[11px] truncate max-w-sm">{req.payload_snippet}</td>
                    <td className="py-3 px-4 font-bold text-rose-400">{req.token_type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 5: SHAP Attribution */}
      {(reportTab === 'explainability' || window.matchMedia('print').matches) && (
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <h3 className="text-base font-bold text-white font-mono uppercase tracking-wider">
            SHAP Waterfall Feature Contrib Matrix
          </h3>
          <div className="space-y-2 font-mono text-xs">
            {(exp.shap_contributions || []).map((sc: any, i: number) => (
              <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-300">{sc.feature}</span>
                <span className={`font-bold ${sc.delta > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {sc.delta > 0 ? `+${sc.delta}` : sc.delta} pts
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
