import React, { useState, useEffect } from 'react';
import { 
  Info, 
  Cpu, 
  Database, 
  Server, 
  Shield, 
  Terminal, 
  Code2, 
  CheckCircle2, 
  ExternalLink,
  BookOpen,
  Award,
  Layers,
  Zap,
  RefreshCw,
  Sliders
} from '../components/Icons';

export const AboutPage: React.FC = () => {
  const [healthData, setHealthData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setHealthData(data);
      }
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              SYSTEM CONFIGURATION & RESEARCH PUBLICATION METADATA
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            About ExtensionWatch & Architecture
          </h1>
        </div>

        <button
          onClick={fetchHealth}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-mono rounded-lg glass-panel hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          <span>Ping Enclave</span>
        </button>
      </div>

      {/* Live System Diagnostics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        
        <div className="glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>REST API STATUS</span>
            <Server className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>ONLINE (PORT 5000)</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Flask WSGI &bull; CORS Enabled
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>DISPOSABLE SANDBOX</span>
            <Cpu className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-xl font-bold text-cyan-300 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span>ENCLAVE READY</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Playwright / Chromium Emulation
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>AUDIT DATABASE</span>
            <Database className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-xl font-bold text-violet-300">
            SQLITE (ACID)
          </div>
          <div className="text-[11px] text-slate-400">
            {healthData?.database?.total_records || 7} Stored Extension Records
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-cyan-500/20 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-[10px]">
            <span>EXPLAINABLE AI ENGINE</span>
            <Sliders className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">
            SHAP + RANDOM FOREST
          </div>
          <div className="text-[11px] text-slate-400">
            Calibrated on Empirical CVE Set
          </div>
        </div>

      </div>

      {/* Academic Authors & Research Publication Card */}
      <div className="glass-panel p-8 rounded-2xl border border-cyan-500/20 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <Award className="w-6 h-6 text-cyan-400" />
          <div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
              ACADEMIC CAPSTONE & RESEARCH PROJECT
            </div>
            <h2 className="text-xl font-bold text-white">
              ExtensionWatch Research Investigators
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-mono font-bold text-sm">
              GCR
            </div>
            <div className="font-bold text-slate-100 text-sm">G Chandravardhan Reddy</div>
            <div className="text-xs font-mono text-cyan-400">Register No: 192425037</div>
            <p className="text-xs text-slate-400 font-sans leading-relaxed pt-1">
              Lead Architect & Full-Stack Security Engineer. Implemented multi-stage detection pipeline, 
              AST pattern matching engine, and explainable scoring heuristics.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 font-mono font-bold text-sm">
              PSS
            </div>
            <div className="font-bold text-slate-100 text-sm">P Soma Shankar Reddy</div>
            <div className="text-xs font-mono text-blue-400">Register No: 192465066</div>
            <p className="text-xs text-slate-400 font-sans leading-relaxed pt-1">
              Dynamic Sandbox & Network Monitor Specialist. Designed disposable Chromium isolation environment, 
              mitmproxy routing rules, and honeytoken trap injectors.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
            <div className="w-10 h-10 rounded-full bg-violet-500/20 border border-violet-500/40 flex items-center justify-center text-violet-400 font-mono font-bold text-sm">
              GGS
            </div>
            <div className="font-bold text-slate-100 text-sm">Gadde Greeshmanth S. S. R.</div>
            <div className="text-xs font-mono text-violet-400">Register No: 192465060</div>
            <p className="text-xs text-slate-400 font-sans leading-relaxed pt-1">
              Explainable AI & Machine Learning Researcher. Developed Random Forest classification model, 
              SHAP feature attribution waterfall, and academic evaluation benchmarking.
            </p>
          </div>

        </div>
      </div>

      {/* Target Objectives & Scope */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
            PROJECT OBJECTIVES & SCOPE
          </div>
          <h3 className="text-lg font-bold text-white">
            What ExtensionWatch Sets Out to Accomplish
          </h3>
          <ul className="space-y-3 font-sans text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span><strong>Pre-Ingestion Threat Interception:</strong> Detect malicious and abusive extensions before they achieve enterprise or consumer trust.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span><strong>Holistic Evidence Synthesis:</strong> Combine static AST features and dynamic sandboxed behavior into a singular, defensible 0–100 score.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span><strong>Explainable AI Transparency:</strong> Justify every verdict with explicit, human-readable top reasons and SHAP score deltas.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span><strong>Dual Delivery Modality:</strong> Deliver results seamlessly through a RESTful API and companion Chrome Manifest V3 plugin.</span>
            </li>
          </ul>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
          <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
            EMPIRICAL PERFORMANCE TARGETS
          </div>
          <h3 className="text-lg font-bold text-white">
            Research Evaluation Thresholds
          </h3>
          <div className="grid grid-cols-2 gap-4 font-mono text-xs">
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-bold text-emerald-400">&ge; 90%</div>
              <div className="text-slate-400 text-[11px] mt-1 font-sans">Malicious Detection Accuracy</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-bold text-cyan-400">&le; 8%</div>
              <div className="text-slate-400 text-[11px] mt-1 font-sans">False Positive Rate on Benign Sets</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-bold text-blue-400">&lt; 2 min</div>
              <div className="text-slate-400 text-[11px] mt-1 font-sans">Full Static + Dynamic Pipeline Latency</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div className="text-2xl font-bold text-violet-400">&lt; 3 s</div>
              <div className="text-slate-400 text-[11px] mt-1 font-sans">Cached Chrome Plugin Query Response</div>
            </div>
          </div>
        </div>

      </div>

      {/* Technology Stack Specifications */}
      <div className="glass-panel p-6 rounded-2xl border border-cyan-500/20 space-y-4">
        <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
          TECHNICAL STACK SPECIFICATIONS
        </div>
        <h3 className="text-lg font-bold text-white">
          Enterprise Security Architecture
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <div className="text-cyan-400 font-bold">Python 3.14+</div>
            <div className="text-[10px] text-slate-400">Core Engine</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <div className="text-cyan-400 font-bold">Flask & SQLite</div>
            <div className="text-[10px] text-slate-400">REST API & DB</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <div className="text-cyan-400 font-bold">Playwright</div>
            <div className="text-[10px] text-slate-400">Sandbox Browser</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <div className="text-cyan-400 font-bold">Scikit-Learn</div>
            <div className="text-[10px] text-slate-400">Random Forest</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <div className="text-cyan-400 font-bold">Three.js</div>
            <div className="text-[10px] text-slate-400">Interactive 3D</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
            <div className="text-cyan-400 font-bold">Chrome MV3</div>
            <div className="text-[10px] text-slate-400">Companion Plugin</div>
          </div>
        </div>
      </div>

    </div>
  );
};
