import React, { useState, useEffect } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  Download, 
  ShieldAlert, 
  ShieldCheck, 
  AlertTriangle, 
  RefreshCw, 
  ArrowRight, 
  Calendar, 
  Layers, 
  FileText 
} from '../components/Icons';
import { ScanReport } from '../types';

interface HistoryPageProps {
  allScans: ScanReport[];
  setActiveTab: (tab: string) => void;
  setSelectedScanId: (id: string) => void;
  fetchScans: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  allScans,
  setActiveTab,
  setSelectedScanId,
  fetchScans
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterVerdict, setFilterVerdict] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'date' | 'risk_desc' | 'risk_asc'>('date');

  const filteredScans = allScans
    .filter(scan => {
      if (filterVerdict !== 'ALL' && scan.verdict !== filterVerdict) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          scan.name.toLowerCase().includes(q) ||
          scan.id.toLowerCase().includes(q) ||
          (scan.author && scan.author.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'risk_desc') return b.risk_score - a.risk_score;
      if (sortBy === 'risk_asc') return a.risk_score - b.risk_score;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Version', 'Manifest_Version', 'Risk_Score', 'Verdict', 'SHA256', 'Created_At'];
    const rows = filteredScans.map(s => [
      `"${s.id}"`,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.version}"`,
      s.manifest_version,
      s.risk_score,
      `"${s.verdict}"`,
      `"${s.sha256}"`,
      `"${s.created_at}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ExtensionWatch_Scan_History_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const viewReport = (scanId: string) => {
    setSelectedScanId(scanId);
    setActiveTab('report');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-slate-100">
      
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
              PERSISTENT AUDIT DATABASE &bull; SQLITE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Historical Scan Archives
          </h1>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <button
            onClick={fetchScans}
            className="flex items-center gap-2 px-3 py-2 rounded-lg glass-panel hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Refresh</span>
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 transition-all font-medium"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-cyan-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by extension name, ID, or publisher..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-400 text-xs text-slate-200 font-mono outline-none"
          />
        </div>

        {/* Filter Pills & Sort Select */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto font-mono text-xs">
          <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800">
            {['ALL', 'LOW RISK', 'SUSPICIOUS', 'HIGH RISK'].map((v) => (
              <button
                key={v}
                onClick={() => setFilterVerdict(v)}
                className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${
                  filterVerdict === v
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 text-xs font-mono outline-none"
          >
            <option value="date">Sort: Newest First</option>
            <option value="risk_desc">Sort: Highest Risk</option>
            <option value="risk_asc">Sort: Lowest Risk</option>
          </select>
        </div>

      </div>

      {/* Scans Table */}
      <div className="glass-panel rounded-2xl border border-cyan-500/20 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-5">Target Extension</th>
                <th className="py-3.5 px-4">Scan Date</th>
                <th className="py-3.5 px-4">MV</th>
                <th className="py-3.5 px-4">Risk Score</th>
                <th className="py-3.5 px-4">Verdict</th>
                <th className="py-3.5 px-4">Honeytokens</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredScans.map((scan) => {
                const isHigh = scan.verdict === 'HIGH RISK';
                const isSusp = scan.verdict === 'SUSPICIOUS';
                const verdictClass = isHigh ? 'text-rose-400 bg-rose-500/10 border-rose-500/30' :
                                     isSusp ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
                                     'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';

                return (
                  <tr key={scan.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-5 font-sans">
                      <div className="font-semibold text-slate-100 text-xs">{scan.name}</div>
                      <div className="text-[10px] font-mono text-slate-500 truncate max-w-xs">{scan.id}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                      {new Date(scan.created_at).toLocaleDateString()} &bull; {new Date(scan.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] text-cyan-400">MV{scan.manifest_version}</span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-sm">
                      <span className={isHigh ? 'text-rose-400' : isSusp ? 'text-amber-400' : 'text-emerald-400'}>
                        {scan.risk_score}
                      </span>
                      <span className="text-[10px] text-slate-500">/100</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold border ${verdictClass}`}>
                        {scan.verdict}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[11px]">
                      {scan.dynamic_telemetry?.honeytoken_exfiltration ? (
                        <span className="text-rose-400 font-bold">LEAK DETECTED</span>
                      ) : (
                        <span className="text-emerald-400">SECURE</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => viewReport(scan.id)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700 hover:border-cyan-500/40 text-xs font-mono transition-all"
                      >
                        Report &rarr;
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredScans.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-mono text-xs">
                    No scans match the current filter or search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
