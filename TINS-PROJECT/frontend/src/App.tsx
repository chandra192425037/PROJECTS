import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ScannerPage } from './pages/ScannerPage';
import { StaticAnalysisPage } from './pages/StaticAnalysisPage';
import { DynamicAnalysisPage } from './pages/DynamicAnalysisPage';
import { RiskEnginePage } from './pages/RiskEnginePage';
import { ReportPage } from './pages/ReportPage';
import { HistoryPage } from './pages/HistoryPage';
import { AboutPage } from './pages/AboutPage';
import { ScanReport } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [allScans, setAllScans] = useState<ScanReport[]>([]);
  const [selectedScanId, setSelectedScanId] = useState<string>('');
  const [latestScan, setLatestScan] = useState<ScanReport | null>(null);

  const fetchScans = async () => {
    try {
      const res = await fetch('/api/scans');
      if (res.ok) {
        const data = await res.json();
        setAllScans(data.scans || []);
        if (data.scans?.length > 0 && !selectedScanId) {
          setSelectedScanId(data.scans[0].id);
        }
      }
    } catch (e) {
      console.warn('Backend API connection offline:', e);
    }
  };

  useEffect(() => {
    fetchScans();
  }, []);

  const currentScan =
    allScans.find(s => s.id === selectedScanId) ||
    (latestScan && (!selectedScanId || latestScan.id === selectedScanId) ? latestScan : null) ||
    latestScan ||
    (allScans.length > 0 ? allScans[0] : null);

  const handleSetLatestScan = (scan: ScanReport) => {
    setLatestScan(scan);
    setSelectedScanId(scan.id);
    setAllScans(prev => [scan, ...prev.filter(s => s.id !== scan.id)]);
    fetchScans();
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Navbar Header */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingPage setActiveTab={setActiveTab} />
        )}

        {activeTab === 'dashboard' && (
          <DashboardPage 
            setActiveTab={setActiveTab} 
            setSelectedScanId={setSelectedScanId} 
          />
        )}

        {activeTab === 'scanner' && (
          <ScannerPage 
            setActiveTab={setActiveTab} 
            setSelectedScanId={setSelectedScanId} 
            setLatestScan={handleSetLatestScan} 
          />
        )}

        {activeTab === 'static' && (
          <StaticAnalysisPage 
            currentScan={currentScan} 
            allScans={allScans} 
            setSelectedScanId={setSelectedScanId} 
          />
        )}

        {activeTab === 'dynamic' && (
          <DynamicAnalysisPage 
            currentScan={currentScan} 
            allScans={allScans} 
            setSelectedScanId={setSelectedScanId} 
          />
        )}

        {activeTab === 'risk' && (
          <RiskEnginePage 
            currentScan={currentScan} 
            allScans={allScans} 
            setSelectedScanId={setSelectedScanId} 
          />
        )}

        {activeTab === 'report' && (
          <ReportPage 
            currentScan={currentScan} 
            allScans={allScans} 
            setSelectedScanId={setSelectedScanId} 
            setActiveTab={setActiveTab} 
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage 
            allScans={allScans} 
            setActiveTab={setActiveTab} 
            setSelectedScanId={setSelectedScanId} 
            fetchScans={fetchScans} 
          />
        )}

        {activeTab === 'about' && (
          <AboutPage />
        )}
      </main>

      {/* Footer */}
      <Footer setActiveTab={setActiveTab} />
    </div>
  );
};

export default App;
