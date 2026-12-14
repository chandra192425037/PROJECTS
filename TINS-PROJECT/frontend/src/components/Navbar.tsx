import React, { useEffect, useState } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Search, 
  FileCode, 
  Cpu, 
  BarChart3, 
  History, 
  Info, 
  CheckCircle2, 
  AlertTriangle,
  FileText
} from './Icons';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const [apiOnline, setApiOnline] = useState<boolean>(true);
  const [scannedCount, setScannedCount] = useState<number>(7);

  useEffect(() => {
    const pingHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setApiOnline(true);
          setScannedCount(data.database?.total_records || 7);
        } else {
          setApiOnline(false);
        }
      } catch (e) {
        setApiOnline(false);
      }
    };
    pingHealth();
    const interval = setInterval(pingHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: 'landing', label: 'Overview', icon: ShieldAlert },
    { id: 'dashboard', label: 'SOC Dashboard', icon: Activity },
    { id: 'scanner', label: 'Scanner', icon: Search, badge: 'Live' },
    { id: 'static', label: 'Static AST', icon: FileCode },
    { id: 'dynamic', label: 'Sandbox Enclave', icon: Cpu },
    { id: 'risk', label: 'Explainable AI', icon: BarChart3 },
    { id: 'report', label: 'Report', icon: FileText },
    { id: 'history', label: 'History', icon: History, count: scannedCount },
    { id: 'about', label: 'Architecture', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-50 w-full glass-panel border-b border-cyan-500/20 backdrop-blur-xl bg-[#080c14]/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Platform Identity */}
          <div 
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/30 border border-cyan-400/40 group-hover:border-cyan-300 transition-all duration-300 shadow-[0_0_15px_rgba(0,240,255,0.25)]">
              <ShieldAlert className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300 group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 rounded-lg bg-cyan-400/10 blur-sm -z-10 group-hover:bg-cyan-400/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-wider text-slate-100 font-mono">
                  EXTENSION<span className="text-cyan-400">WATCH</span>
                </span>
                <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  v2.4
                </span>
              </div>
              <div className="text-[10px] text-slate-400 tracking-tight font-sans">
                Malicious Extension Threat Intelligence System
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-md transition-all duration-200 ${
                    isActive
                      ? 'text-cyan-300 bg-cyan-950/40 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,240,255,0.2)]'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-cyan-500 text-slate-950 uppercase tracking-wider">
                      {item.badge}
                    </span>
                  )}
                  {typeof item.count === 'number' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono bg-slate-800 text-slate-300 border border-slate-700">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Status Badges & Quick Action */}
          <div className="flex items-center gap-3">
            {/* API Health Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border bg-slate-900/80 border-slate-700/60">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${apiOnline ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${apiOnline ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              </span>
              <span className={apiOnline ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
                {apiOnline ? 'API ONLINE' : 'API OFFLINE'}
              </span>
            </div>

            {/* Quick Scan CTA */}
            <button
              onClick={() => setActiveTab('scanner')}
              className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-[0_0_15px_rgba(0,240,255,0.35)] transition-all transform active:scale-95"
            >
              <Search className="w-3.5 h-3.5 text-slate-950" />
              <span>New Scan</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
