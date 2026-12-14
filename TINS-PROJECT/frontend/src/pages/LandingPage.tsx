import React from 'react';
import { 
  ShieldAlert, 
  Terminal, 
  Cpu, 
  Lock, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  Eye, 
  Layers, 
  Zap, 
  Database, 
  ChevronRight, 
  ShieldCheck, 
  Flame, 
  Binary, 
  Radio, 
  FileCode, 
  Globe 
} from '../components/Icons';
import { ThreeBackground } from '../components/ThreeBackground';

interface LandingPageProps {
  setActiveTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ setActiveTab }) => {
  return (
    <div className="relative min-h-screen text-slate-100 overflow-hidden">
      
      {/* 3D Cyber Security Environment */}
      <ThreeBackground interactive={true} intensity="full" showShield={true} />

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            
            {/* Status Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 shadow-[0_0_15px_rgba(0,240,255,0.2)]">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>NEXT-GEN EXTENSION SECURITY INTELLIGENCE</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Secure Your Browser. <br />
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent glow-cyan">
                Detect Hidden Threats.
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed font-sans">
              Browser extensions possess high-privilege access to cookies, passwords, and web traffic. 
              <strong className="text-cyan-300"> ExtensionWatch</strong> inspects Chromium Manifest V2 & V3 extensions using 
              deep JavaScript AST parsing, disposable sandboxed runtime execution with synthetic honeytokens, 
              and an explainable 0–100 risk scoring engine.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={() => setActiveTab('scanner')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Start Security Scan</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm glass-panel hover:bg-slate-800/60 text-slate-200 border border-slate-700 hover:border-cyan-500/40 transition-all"
              >
                <span>Explore SOC Platform</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Threat highlights badges */}
            <div className="pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 gap-4 font-mono text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400" />
                <span>Zero Host Exfiltration</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400" />
                <span>SHAP Explainable AI</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400" />
                <span>MV2 & MV3 Audited</span>
              </div>
            </div>

          </div>

          {/* Right Column Cyber Shield Interactive Showcase */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="w-full max-w-md glass-panel p-6 rounded-2xl border border-cyan-500/30 bg-slate-950/70 shadow-[0_0_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
                  <Terminal className="w-4 h-4" />
                  <span>ENCLAVE_DISPOSABLE_MONITOR</span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  ACTIVE
                </span>
              </div>

              {/* Live Threat Vector Telemetry Box */}
              <div className="py-4 space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-400">Target Manifest:</span>
                  <span className="text-cyan-300 font-bold">V3 Scoped Declaration</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-400">Shannon Entropy:</span>
                  <span className="text-emerald-400 font-bold">4.32 (Clean / Unobfuscated)</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-400">Honeytoken Tripwire:</span>
                  <span className="text-cyan-300 font-bold">ARMED (Pass + Cookie Traps)</span>
                </div>
                <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-800">
                  <span className="text-slate-400">AST Dangerous Sinks:</span>
                  <span className="text-emerald-400 font-bold">0 eval() / 0 Keyloggers</span>
                </div>
              </div>

              {/* Explaining score preview */}
              <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-slate-200">Confidence Score:</span>
                  <span className="text-emerald-400 font-mono font-bold">96.8% Clean</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-400 to-cyan-400 h-full w-[96.8%]" />
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Cyber Statistics Counter Bar */}
      <section className="relative z-10 border-y border-cyan-500/20 bg-slate-950/80 backdrop-blur-md py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center font-mono">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-cyan-400 glow-cyan">
                120M+
              </div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
                Historic Victims Analyzed
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 glow-safe">
                94.8%
              </div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
                Detection Accuracy Rate
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-blue-400">
                &lt; 2.4s
              </div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
                Multi-Stage Scan Latency
              </div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-violet-400">
                0-Day
              </div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
                Behavioral Interception
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three-Module Architecture Overview */}
      <section className="relative z-10 py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-cyan-400 mb-2">
            RESEARCH PUBLICATION ARCHITECTURE
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            A Robust Three-Module Detection Pipeline
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Combining static lexical verification, isolated behavioral runtime monitoring, 
            and explainable machine learning synthesis into a defensible verdict.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Module 1 */}
          <div 
            onClick={() => setActiveTab('static')}
            className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-5 group-hover:scale-110 transition-transform">
              <FileCode className="w-6 h-6" />
            </div>
            <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider mb-1">
              MODULE 1
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              Collector & Static Analyzer
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Unpacks CRX/ZIP archives, audits manifest permissions (<code className="text-cyan-300">&lt;all_urls&gt;</code>, cookies, webRequest),
              computes file Shannon entropy, parses JavaScript into an AST, and detects obfuscated hex strings.
            </p>
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Python &bull; AST Heuristics &bull; Entropy</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Module 2 */}
          <div 
            onClick={() => setActiveTab('dynamic')}
            className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-5 group-hover:scale-110 transition-transform">
              <Cpu className="w-6 h-6" />
            </div>
            <div className="text-xs font-mono text-blue-400 uppercase tracking-wider mb-1">
              MODULE 2
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              Behavior & Network Monitor
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Launches extension in an isolated disposable Chromium profile. Injects synthetic honeytoken 
              credentials and credit cards to intercept outbound exfiltration, DOM tampering, and remote script loading.
            </p>
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Playwright &bull; Chromium &bull; mitmproxy</span>
              <ArrowRight className="w-3.5 h-3.5 text-blue-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Module 3 */}
          <div 
            onClick={() => setActiveTab('risk')}
            className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 mb-5 group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <div className="text-xs font-mono text-violet-400 uppercase tracking-wider mb-1">
              MODULE 3
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              Explainable Risk Engine
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-4">
              Synthesizes static (55%) and dynamic (45%) evidence into an explainable 0–100 score. 
              Employs Random Forest with SHAP feature attribution to justify the verdict with explicit top reasons.
            </p>
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Flask REST API &bull; SQLite &bull; SHAP</span>
              <ArrowRight className="w-3.5 h-3.5 text-violet-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* Real-World Historical Case Studies */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="glass-panel p-8 rounded-2xl border border-cyan-500/20">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                THREAT INTELLIGENCE CASE STUDIES
              </div>
              <h3 className="text-2xl font-bold text-white mt-1">
                Documented Attacks Solved by ExtensionWatch
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('history')}
              className="flex items-center gap-2 text-xs font-mono text-cyan-400 hover:text-cyan-300"
            >
              <span>View Full Incident Database</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-rose-400 font-bold">DataSpii</span>
                <span className="text-slate-500">2019</span>
              </div>
              <div className="text-xs text-slate-300 font-medium mb-1">
                Browsing-History Harvesting
              </div>
              <div className="text-[11px] text-slate-400">
                Exfiltrated corporate URLs and search history affecting ~4M users via broad host permissions.
              </div>
              <div className="mt-3 text-[10px] font-mono text-cyan-400">
                Score: 96.5 &bull; HIGH RISK
              </div>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-rose-400 font-bold">The Great Suspender</span>
                <span className="text-slate-500">2020-21</span>
              </div>
              <div className="text-xs text-slate-300 font-medium mb-1">
                Compromised Ownership Update
              </div>
              <div className="text-[11px] text-slate-400">
                Injected external remote tracking scripts bypassing store review on ~2M installed browsers.
              </div>
              <div className="mt-3 text-[10px] font-mono text-cyan-400">
                Score: 91.2 &bull; HIGH RISK
              </div>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-rose-400 font-bold">Cyberhaven Campaign</span>
                <span className="text-slate-500">2024</span>
              </div>
              <div className="text-xs text-slate-300 font-medium mb-1">
                Developer Phishing & C2
              </div>
              <div className="text-[11px] text-slate-400">
                Hijacked legitimate extensions to route traffic to malicious C2 infrastructure.
              </div>
              <div className="mt-3 text-[10px] font-mono text-cyan-400">
                Score: 93.8 &bull; HIGH RISK
              </div>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-rose-400 font-bold">ShadyPanda</span>
                <span className="text-slate-500">2018-25</span>
              </div>
              <div className="text-xs text-slate-300 font-medium mb-1">
                Sleeper Backdoor RCE
              </div>
              <div className="text-[11px] text-slate-400">
                Delayed 14-day dormant timer before initiating cookie theft and search hijacking on ~4.3M users.
              </div>
              <div className="mt-3 text-[10px] font-mono text-cyan-400">
                Score: 94.1 &bull; HIGH RISK
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Interactive Scan CTA Banner */}
      <section className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-cyan-950/80 via-slate-900/90 to-blue-950/80 border border-cyan-500/40 shadow-[0_0_50px_rgba(0,240,255,0.15)] flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Ready to evaluate an extension?
            </h3>
            <p className="text-slate-300 text-sm max-w-xl font-sans">
              Upload any <code className="text-cyan-400">.zip</code> or <code className="text-cyan-400">.crx</code> package, 
              or test one of our preloaded benign and malicious research samples.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('scanner')}
            className="px-8 py-4 rounded-xl font-bold text-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-[0_0_20px_rgba(0,240,255,0.4)] whitespace-nowrap transition-all"
          >
            Open Extension Scanner &rarr;
          </button>
        </div>
      </section>

    </div>
  );
};
