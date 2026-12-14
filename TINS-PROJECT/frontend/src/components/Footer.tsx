import React from 'react';
import { Shield, Cpu, Lock, Terminal, BookOpen, ExternalLink } from './Icons';

export const Footer: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  return (
    <footer className="w-full glass-panel border-t border-cyan-500/20 bg-[#060a12]/95 mt-20 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Identity & Scope */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span className="font-bold tracking-wider font-mono text-slate-100">
                EXTENSION<span className="text-cyan-400">WATCH</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Intelligent multi-stage security analysis platform combining AST de-obfuscation, 
              isolated sandboxed browser monitoring, and explainable machine learning risk scoring 
              for Chromium Manifest V2 & V3 extensions.
            </p>
            <div className="text-[11px] text-cyan-400/80 font-mono">
              Academic Final-Year Capstone & Research Publication Project
            </div>
          </div>

          {/* Research Authors */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-3">
              Research Authors
            </div>
            <ul className="space-y-2 text-xs text-slate-400 font-sans">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span className="font-medium text-slate-200">G Chandravardhan Reddy</span>
                <span className="text-[11px] font-mono text-slate-500">(192425037)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                <span className="font-medium text-slate-200">P Soma Shankar Reddy</span>
                <span className="text-[11px] font-mono text-slate-500">(192465066)</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                <span className="font-medium text-slate-200">Gadde Greeshmanth S. S. R.</span>
                <span className="text-[11px] font-mono text-slate-500">(192465060)</span>
              </li>
            </ul>
          </div>

          {/* 3-Module Architecture */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-3">
              Platform Modules
            </div>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => setActiveTab('static')} className="hover:text-cyan-400 transition-colors text-left">
                  &bull; Module 1: CRX Collector & Static AST Analyzer
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('dynamic')} className="hover:text-cyan-400 transition-colors text-left">
                  &bull; Module 2: Playwright Sandboxed Runtime Monitor
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('risk')} className="hover:text-cyan-400 transition-colors text-left">
                  &bull; Module 3: Explainable Risk Scoring Engine
                </button>
              </li>
              <li>
                <button onClick={() => setActiveTab('scanner')} className="hover:text-cyan-400 transition-colors text-left">
                  &bull; Companion Chrome Manifest V3 Auditor
                </button>
              </li>
            </ul>
          </div>

          {/* Standards & Security Notice */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono mb-3">
              Threat Intelligence Feeds
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Calibrated against documented extension breaches including DataSpii (2019), The Great Suspender (2021), 
              Cyberhaven Phishing C2 (2024), and ShadyPanda (2018–2025).
            </p>
            <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Zero Host Credential Leakage Certified</span>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} ExtensionWatch Research Group. All rights reserved.
          </div>
          <div className="flex items-center gap-6 mt-4 sm:mt-0 font-mono text-[11px]">
            <span>Chromium MV2 / MV3 Engine</span>
            <span>REST API: :5000</span>
            <span>React Three.js SOC v2.4</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
