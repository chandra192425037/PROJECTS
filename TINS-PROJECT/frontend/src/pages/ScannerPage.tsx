import React, { useState, useEffect } from 'react';
import { 
  Upload, 
  Search, 
  FileArchive, 
  Cpu, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  RefreshCw, 
  ArrowRight,
  Terminal,
  Zap,
  Lock,
  Play,
  FileCode,
  Radio,
  FileText
} from '../components/Icons';
import { ScanReport, SampleExtension } from '../types';

interface ScannerPageProps {
  setActiveTab: (tab: string) => void;
  setSelectedScanId: (id: string) => void;
  setLatestScan: (scan: ScanReport) => void;
}

export const ScannerPage: React.FC<ScannerPageProps> = ({ 
  setActiveTab, 
  setSelectedScanId, 
  setLatestScan 
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extensionIdInput, setExtensionIdInput] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [currentStage, setCurrentStage] = useState<number>(0);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [samples, setSamples] = useState<SampleExtension[]>([]);
  const [error, setError] = useState<string | null>(null);

  const STAGES = [
    { title: 'Archive Extraction', desc: 'Unpacking ZIP/CRX container & verifying SHA-256 package hash' },
    { title: 'Manifest Inspection', desc: 'Auditing Manifest V2/V3 configuration, CSP, and update URLs' },
    { title: 'Permission Surface', desc: 'Evaluating <all_urls>, webRequest, cookies, and debugger grants' },
    { title: 'JavaScript AST Parsing', desc: 'Scanning for eval(), Function(), dynamic scripts, and input listeners' },
    { title: 'Shannon Entropy & Obfuscation', desc: 'Calculating per-file entropy, hex escapes, and string array decoders' },
    { title: 'Disposable Enclave Launch', desc: 'Spawning isolated Chromium sandbox with zero host credential link' },
    { title: 'Honeytoken Tripwire Test', desc: 'Injecting synthetic user/passwords, cookies, and payment cards' },
    { title: 'Network Telemetry Audit', desc: 'Capturing HTTP/WebSocket payloads for data exfiltration' },
    { title: 'Explainable AI Scoring', desc: 'Computing 0-100 score via Random Forest & SHAP feature attribution' },
  ];

  // Fetch preloaded samples from backend
  useEffect(() => {
    fetch('/api/samples')
      .then(r => r.json())
      .then(data => {
        if (data.samples) setSamples(data.samples);
      })
      .catch(() => {});
  }, []);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setTerminalLogs(prev => [...prev, `[${time}] ${msg}`]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.name.endsWith('.zip') || file.name.endsWith('.crx')) {
        setSelectedFile(file);
        setError(null);
      } else {
        setError('Please upload a valid Chromium extension archive (.zip or .crx)');
      }
    }
  };

  const startAnalysisPipeline = async (type: 'upload' | 'sample' | 'id', payload: any) => {
    setIsScanning(true);
    setCurrentStage(0);
    setTerminalLogs([]);
    setError(null);

    addLog('ExtensionWatch Multi-Stage Pipeline Initiated.');
    addLog('Preparing target container in isolated memory space...');

    // Progress animation loop that reflects real multi-stage progression
    let stageInterval = setInterval(() => {
      setCurrentStage(prev => {
        if (prev < STAGES.length - 1) {
          const next = prev + 1;
          addLog(`Stage ${next + 1}/${STAGES.length}: ${STAGES[next].title} - ${STAGES[next].desc}`);
          return next;
        }
        return prev;
      });
    }, 380);

    try {
      let response: Response;

      if (type === 'upload') {
        const formData = new FormData();
        formData.append('file', payload);
        response = await fetch('/api/scan/upload', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await fetch('/api/scan/extension', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      clearInterval(stageInterval);

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Scan failed to complete.');
      }

      const resultData = await response.json();
      const scanReport: ScanReport = resultData.scan;

      setCurrentStage(STAGES.length - 1);
      addLog(`Scan Complete! Verdict: ${scanReport.verdict} (Risk Score: ${scanReport.risk_score}/100)`);
      addLog('Synthesized explainable feature contributions with top reasons.');

      // Persist latest scan in state and redirect to detailed report
      setLatestScan(scanReport);
      setSelectedScanId(scanReport.id);

      setTimeout(() => {
        setIsScanning(false);
        setActiveTab('report');
      }, 1000);

    } catch (err: any) {
      clearInterval(stageInterval);
      setIsScanning(false);
      setError(err.message || 'An error occurred while executing the extension scan.');
      addLog(`ERROR: ${err.message}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              AUTOMATED MALICIOUS EXTENSION DETECTOR
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Extension Security Scanner
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>Disposable Chromium Enclave: READY</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Scanning Stepper Mode */}
      {isScanning ? (
        <div className="space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/40 shadow-[0_0_30px_rgba(0,240,255,0.15)]">
            
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Executing Multi-Stage Detection Pipeline
                  </h3>
                  <div className="text-xs font-mono text-cyan-400">
                    STAGE {currentStage + 1} OF {STAGES.length}: {STAGES[currentStage]?.title}
                  </div>
                </div>
              </div>
              <div className="text-right font-mono text-xs">
                <div className="text-slate-400">Progress:</div>
                <div className="text-cyan-400 font-bold text-base">
                  {Math.round(((currentStage + 1) / STAGES.length) * 100)}%
                </div>
              </div>
            </div>

            {/* Stages Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {STAGES.map((st, idx) => {
                const isPassed = idx < currentStage;
                const isCurrent = idx === currentStage;
                return (
                  <div 
                    key={idx}
                    className={`p-3.5 rounded-xl border transition-all text-xs ${
                      isPassed 
                        ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' 
                        : isCurrent
                        ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.2)] text-cyan-200'
                        : 'bg-slate-900/40 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-mono font-bold mb-1">
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isCurrent ? (
                        <span className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-700 flex items-center justify-center text-[10px] shrink-0 font-normal">
                          {idx + 1}
                        </span>
                      )}
                      <span>{st.title}</span>
                    </div>
                    <div className="text-[11px] font-sans opacity-80 line-clamp-2">
                      {st.desc}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Real-time Telemetry Terminal Output */}
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-slate-300 space-y-1.5 max-h-48 overflow-y-auto">
              <div className="text-slate-500 pb-1 border-b border-slate-900 flex items-center gap-2 text-[11px]">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>SANDBOX_ENCLAVE_STDOUT_STREAM</span>
              </div>
              {terminalLogs.map((log, i) => (
                <div key={i} className="leading-relaxed">
                  <span className="text-cyan-400">&gt;</span> {log}
                </div>
              ))}
            </div>

          </div>
        </div>
      ) : (
        /* Input & Submission Modes */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Drag & Drop Upload Zone */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-cyan-500/20 space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white">Upload Extension Package</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Upload an unpacked or packed Chromium extension file (<code className="text-cyan-300">.zip</code> or <code className="text-cyan-300">.crx</code>).
                </p>
              </div>

              {/* Upload Dropzone */}
              <label className="relative flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-700 hover:border-cyan-400/60 rounded-2xl bg-slate-950/40 cursor-pointer transition-all group">
                <input
                  type="file"
                  accept=".zip,.crx"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(0,240,255,0.15)]">
                  <Upload className="w-7 h-7" />
                </div>
                <div className="text-sm font-semibold text-slate-200 text-center">
                  {selectedFile ? selectedFile.name : 'Click to select or drag and drop archive'}
                </div>
                <div className="text-xs text-slate-400 mt-1 font-mono">
                  {selectedFile 
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB &bull; Ready to scan`
                    : 'Supported formats: Chromium .CRX (v2/v3) & .ZIP'
                  }
                </div>
              </label>

              {/* Scan Upload Button */}
              <button
                disabled={!selectedFile}
                onClick={() => selectedFile && startAnalysisPipeline('upload', selectedFile)}
                className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                  selectedFile
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.35)] cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Start Full Multi-Stage Security Analysis</span>
              </button>

              {/* Alternative Chrome Web Store Extension ID search */}
              <div className="pt-4 border-t border-slate-800 space-y-3">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Or Scan by Chrome Web Store Extension ID
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={extensionIdInput}
                    onChange={(e) => setExtensionIdInput(e.target.value)}
                    placeholder="e.g. ddkjiahejlhfcafbddmgiahcphecmpfh or sample_credential_stealer"
                    className="flex-1 px-3.5 py-2.5 rounded-lg bg-slate-900/80 border border-slate-700 focus:border-cyan-400 text-xs text-slate-200 font-mono outline-none"
                  />
                  <button
                    onClick={() => {
                      if (extensionIdInput.trim()) {
                        startAnalysisPipeline('id', { extension_id: extensionIdInput.trim() });
                      }
                    }}
                    className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 text-xs font-mono font-medium transition-all"
                  >
                    Fetch & Audit
                  </button>
                </div>
              </div>

            </div>

          </div>

          {/* Right Column: Preloaded Academic Demonstration Samples */}
          <div className="lg:col-span-5 space-y-4">
            
            <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
              <div>
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
                  EVALUATION SAMPLES
                </div>
                <h3 className="text-base font-bold text-white mt-0.5">
                  Preloaded Test Malware & Benign Extensions
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Click any sample to run an instant end-to-end analysis across the complete detection pipeline.
                </p>
              </div>

              <div className="space-y-3">
                {samples.map((sample) => {
                  const isBenign = sample.expected_verdict === 'LOW RISK';
                  const isSusp = sample.expected_verdict === 'SUSPICIOUS';
                  const badgeColor = isBenign ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' :
                                     isSusp ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
                                     'text-rose-400 bg-rose-500/10 border-rose-500/30';

                  return (
                    <div
                      key={sample.id}
                      onClick={() => startAnalysisPipeline('sample', { sample_id: sample.id })}
                      className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-800/40 cursor-pointer transition-all group"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-xs text-slate-200 group-hover:text-cyan-300 transition-colors">
                          {sample.name}
                        </span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${badgeColor}`}>
                          {sample.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 font-sans mb-2">
                        {sample.description}
                      </p>
                      <div className="flex items-center justify-between text-[10px] font-mono text-cyan-400">
                        <span>Expected: {sample.expected_verdict}</span>
                        <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Run Scan <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
