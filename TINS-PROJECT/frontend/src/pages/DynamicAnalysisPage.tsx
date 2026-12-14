import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Wifi, 
  Lock, 
  Globe, 
  Radio, 
  Terminal, 
  Layers, 
  Zap,
  ArrowUpRight,
  Shield,
  Clock,
  EyeOff
} from '../components/Icons';
import { ScanReport } from '../types';

interface DynamicAnalysisPageProps {
  currentScan: ScanReport | null;
  allScans: ScanReport[];
  setSelectedScanId: (id: string) => void;
}

export const DynamicAnalysisPage: React.FC<DynamicAnalysisPageProps> = ({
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
        <Cpu className="w-12 h-12 text-blue-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dynamic Sandbox Report Loaded</h2>
        <p className="text-xs text-slate-400">Run a scan or select a previous analysis from history.</p>
      </div>
    );
  }

  const d = selectedScan.dynamic_telemetry || {
    sandbox_status: 'COMPLETED',
    sandbox_mode: 'ISOLATED ENCLAVE (Playwright Standby)',
    dynamic_score: 0,
    honeytoken_exfiltration: false,
    leaked_honeytokens: [],
    network_requests: [],
    dom_modifications: [],
    cookies_accessed_count: 0,
    redirects_detected_count: 0,
    telemetry_timeline: []
  };

  const honeytokens = [
    {
      name: 'Synthetic Corporate User',
      value: 'alice.honeytoken@enterprise-corp.internal',
      type: 'Account Identity',
      leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some(l => l.includes('User') || l.includes('alice'))
    },
    {
      name: 'Honeytoken Password Trap',
      value: 'HoneyPass!2026_98q',
      type: 'Form Keystroke Honeypot',
      leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some(l => l.includes('Password') || l.includes('HoneyPass'))
    },
    {
      name: 'Session Auth Cookie',
      value: 'auth_session=honey_sess_99812_corp',
      type: 'Browser Cookie Jar',
      leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some(l => l.includes('Cookie') || l.includes('auth_session'))
    },
    {
      name: 'Synthetic Payment Card',
      value: '4111-2222-3333-4444',
      type: 'Checkout DOM Trap',
      leaked: d.honeytoken_exfiltration && d.leaked_honeytokens.some(l => l.includes('Card'))
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Module Header & Target Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
            <span className="text-xs font-mono text-blue-400 uppercase tracking-widest">
              MODULE 2: ISOLATED PLAYWRIGHT SANDBOX & MITMPROXY RUNNER
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Dynamic Runtime Behavior & Exfiltration Monitoring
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
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-blue-300 text-xs font-mono outline-none"
          >
            {allScans.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.verdict})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Isolation Protocol Security Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-500/30 bg-blue-950/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white font-mono">
                ENCLAVE EXECUTION MODE: {d.sandbox_mode}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold">
                ISOLATED
              </span>
            </div>
            <p className="text-xs text-slate-300 font-sans">
              Extension executed inside a disposable Chromium profile. Real credentials, host cookies, and browsing storage are strictly inaccessible.
            </p>
          </div>
        </div>

        <div className="text-right font-mono text-xs shrink-0">
          <div className="text-slate-400 text-[10px]">Dynamic Score Impact:</div>
          <div className="text-xl font-bold text-blue-300">
            {selectedScan.dynamic_score} <span className="text-xs text-slate-500">/ 100</span>
          </div>
        </div>
      </div>

      {/* Honeytoken Tripwires Matrix */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              HONEYTOKEN BAIT MATRIX
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Synthetic Credential & Cookie Traps
            </h3>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-slate-400">Leakage Status:</span>
            <span className={`px-2.5 py-1 rounded font-bold ${
              d.honeytoken_exfiltration 
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse' 
                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
            }`}>
              {d.honeytoken_exfiltration ? 'EXFILTRATION INTERCEPTED' : 'TRIPWIRES UNTOUCHED'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          {honeytokens.map((ht, idx) => (
            <div 
              key={idx}
              className={`p-4 rounded-xl border transition-all space-y-2 ${
                ht.leaked 
                  ? 'bg-rose-950/30 border-rose-500/40 shadow-[0_0_20px_rgba(239,68,68,0.2)]' 
                  : 'bg-slate-900/60 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-slate-400 text-[10px] uppercase">{ht.type}</span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                  ht.leaked ? 'bg-rose-500 text-slate-950' : 'bg-slate-800 text-emerald-400'
                }`}>
                  {ht.leaked ? 'LEAKED' : 'SECURE'}
                </span>
              </div>
              <div className="font-semibold text-slate-200 text-xs font-sans">{ht.name}</div>
              <div className="p-2 rounded bg-slate-950 border border-slate-800 text-[11px] truncate text-slate-300">
                {ht.value}
              </div>
              <div className="text-[10px] text-slate-500">
                {ht.leaked ? 'Intercepted in outbound traffic' : 'No transmission observed'}
              </div>
            </div>
          ))}
        </div>

        {d.honeytoken_exfiltration && (
          <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/40 text-rose-300 text-xs space-y-1">
            <div className="font-bold flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <span>CRITICAL SECURITY COMPROMISE: Honeytoken Exfiltration Confirmed</span>
            </div>
            <p className="font-sans text-slate-300">
              The extension captured synthetic honeytoken credentials (<code className="text-rose-300">{d.leaked_honeytokens.join(', ')}</code>) 
              from an emulated form or cookie jar and dispatched them to an external network endpoint.
            </p>
          </div>
        )}
      </div>

      {/* Outbound Network Traffic Interceptor */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              SANDBOX NETWORK PROXY (MITMPROXY)
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Runtime Outbound Network Requests
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {d.network_requests?.length || 0} outbound transmissions intercepted
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Destination Endpoint</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Telemetry Payload Snippet</th>
                <th className="py-3 px-4 text-right">Threat Tag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {(d.network_requests || []).map((req: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 px-4 font-bold">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      req.method === 'POST' ? 'bg-rose-500/20 text-rose-300' : 'bg-blue-500/20 text-blue-300'
                    }`}>
                      {req.method}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-200 text-xs truncate max-w-xs font-mono">
                    {req.url}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {req.status}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono text-[11px] truncate max-w-sm">
                    {req.payload_snippet}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      req.exfiltration_flag 
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' 
                        : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    }`}>
                      {req.token_type}
                    </span>
                  </td>
                </tr>
              ))}
              {(!d.network_requests || d.network_requests.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500 font-mono">
                    Zero unauthorized outbound network transmissions recorded during the sandbox session.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DOM Mutations & Runtime Telemetry Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* DOM Mutations */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              DOM TAMPERING & SCRIPT INJECTION
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Runtime Page Mutations
            </h3>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {(d.dom_modifications || []).map((dom: any, idx: number) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="flex justify-between items-center text-amber-400 font-bold">
                  <span>{dom.type}</span>
                  <span className="text-[10px] text-slate-500">MUTATION DETECTED</span>
                </div>
                <div className="p-2 rounded bg-slate-900 text-slate-300 font-mono text-[11px] truncate">
                  {dom.tag}
                </div>
                <div className="text-[10px] text-slate-500">Target Page: {dom.target_page}</div>
              </div>
            ))}

            {(!d.dom_modifications || d.dom_modifications.length === 0) && (
              <div className="p-6 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-slate-500 font-mono">
                No unauthorized DOM injection or external script loading observed.
              </div>
            )}
          </div>
        </div>

        {/* Runtime Execution Timeline */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              SANDBOX SESSION AUDIT LOG
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Step-by-Step Execution Trace
            </h3>
          </div>

          <div className="space-y-3 font-mono text-xs max-h-80 overflow-y-auto pr-2">
            {(d.telemetry_timeline || []).map((log: any, idx: number) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-start gap-3">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5" />
                <div className="space-y-1 flex-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-cyan-400 font-bold">{log.phase}</span>
                    <span className="text-slate-500">{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}</span>
                  </div>
                  <div className="text-slate-300 font-sans text-xs">{log.message}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
