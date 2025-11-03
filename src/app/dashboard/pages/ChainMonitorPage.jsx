import React, { useState, useEffect } from 'react';
import ChainMonitor from '../components/crypto-hunting/ChainMonitor';

const ChainMonitorPage = () => {
  const [selectedToken, setSelectedToken] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [monitoringSettings, setMonitoringSettings] = useState({
    autoRefresh: true,
    refreshInterval: 5, // seconds
    minMarketCap: 1000, // USD
    maxMarketCap: 1000000, // USD
    minLiquidity: 5000, // USD
    maxRugScore: 20,
    enableAlerts: true,
    alertThreshold: 'EXTREME',
  });

  const [chainStats, setChainStats] = useState({
    totalScanned: 12547,
    gemsFound: 89,
    successRate: 23.4,
    activeAlerts: 15,
    averageGain: 456.7,
  });

  const [selectedChains, setSelectedChains] = useState({
    SOL: true,
    ETH: true,
    BSC: true,
    MATIC: true,
    AVAX: true,
    ARBITRUM: false,
    OPTIMISM: false,
    BASE: false,
  });

  const [timeRange, setTimeRange] = useState('24h');
  const [filterSettings, setFilterSettings] = useState({
    potentialFilter: 'ALL',
    sortBy: 'launched',
    showOnlyExtreme: false,
    hideRugged: true,
  });

  const handleTokenSelect = (token) => {
    setSelectedToken(token);
    console.log('Selected token for detailed analysis:', token);
  };

  const handleAddAlert = (token) => {
    const newAlert = {
      id: Date.now(),
      token: token.symbol,
      type: 'PRICE_SPIKE',
      threshold: '+50%',
      created: new Date().toISOString(),
      active: true,
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const handleChainToggle = (chainId) => {
    setSelectedChains(prev => ({
      ...prev,
      [chainId]: !prev[chainId]
    }));
  };

  const getChainColor = (chainId) => {
    const colors = {
      SOL: '#9945FF',
      ETH: '#627EEA',
      BSC: '#F3BA2F',
      MATIC: '#8247E5',
      AVAX: '#E84142',
      ARBITRUM: '#28A0F0',
      OPTIMISM: '#FF0420',
      BASE: '#0052FF',
    };
    return colors[chainId] || '#808080';
  };

  const getChainName = (chainId) => {
    const names = {
      SOL: 'Solana',
      ETH: 'Ethereum',
      BSC: 'BSC',
      MATIC: 'Polygon',
      AVAX: 'Avalanche',
      ARBITRUM: 'Arbitrum',
      OPTIMISM: 'Optimism',
      BASE: 'Base',
    };
    return names[chainId] || chainId;
  };

  // Auto-refresh stats
  useEffect(() => {
    if (monitoringSettings.autoRefresh) {
      const interval = setInterval(() => {
        setChainStats(prev => ({
          ...prev,
          totalScanned: prev.totalScanned + Math.floor(Math.random() * 10) + 1,
          gemsFound: prev.gemsFound + (Math.random() > 0.7 ? 1 : 0),
          activeAlerts: Math.max(0, prev.activeAlerts + (Math.random() > 0.5 ? 1 : -1)),
        }));
      }, monitoringSettings.refreshInterval * 1000);

      return () => clearInterval(interval);
    }
  }, [monitoringSettings.autoRefresh, monitoringSettings.refreshInterval]);

  return (
    <div className="bg-[#000000] text-[#FFFFFF] px-8 pb-8 space-y-8 min-h-screen">
      {/* Page Header */}
      <div className="flex items-center justify-between pt-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-[#FEF200] mb-2">
            🔗 Chain Monitor Command Center
          </h1>
          <p className="text-[#808080] text-lg">
            Real-time blockchain monitoring across all major networks
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[#438732] text-sm bg-[#438732]/10 px-4 py-2 rounded-lg border border-[#438732]/20">
            <div className="w-3 h-3 bg-[#438732] rounded-full animate-pulse" />
            <span className="font-medium">LIVE MONITORING</span>
          </div>
          <button
            onClick={() => setMonitoringSettings(prev => ({ ...prev, autoRefresh: !prev.autoRefresh }))}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              monitoringSettings.autoRefresh
                ? 'bg-[#EC1D25]/20 text-[#EC1D25] border border-[#EC1D25]/40'
                : 'bg-[#438732]/20 text-[#438732] border border-[#438732]/40'
            }`}
          >
            {monitoringSettings.autoRefresh ? '⏸️ PAUSE' : '▶️ RESUME'}
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-[#438732]/20 to-[#438732]/10 rounded-xl p-4 border border-[#438732]/20">
          <div className="text-[#438732] text-sm font-medium mb-1">Total Scanned</div>
          <div className="text-[#FFFFFF] text-2xl font-bold">{chainStats.totalScanned.toLocaleString()}</div>
          <div className="text-[#808080] text-xs">Tokens analyzed</div>
        </div>
        <div className="bg-gradient-to-br from-[#FEF200]/20 to-[#FEF200]/10 rounded-xl p-4 border border-[#FEF200]/20">
          <div className="text-[#FEF200] text-sm font-medium mb-1">Gems Found</div>
          <div className="text-[#FFFFFF] text-2xl font-bold">{chainStats.gemsFound}</div>
          <div className="text-[#808080] text-xs">High potential tokens</div>
        </div>
        <div className="bg-gradient-to-br from-[#01658F]/20 to-[#01658F]/10 rounded-xl p-4 border border-[#01658F]/20">
          <div className="text-[#01658F] text-sm font-medium mb-1">Success Rate</div>
          <div className="text-[#FFFFFF] text-2xl font-bold">{chainStats.successRate}%</div>
          <div className="text-[#808080] text-xs">Prediction accuracy</div>
        </div>
        <div className="bg-gradient-to-br from-[#EC1D25]/20 to-[#EC1D25]/10 rounded-xl p-4 border border-[#EC1D25]/20">
          <div className="text-[#EC1D25] text-sm font-medium mb-1">Active Alerts</div>
          <div className="text-[#FFFFFF] text-2xl font-bold">{chainStats.activeAlerts}</div>
          <div className="text-[#808080] text-xs">Monitoring targets</div>
        </div>
        <div className="bg-gradient-to-br from-[#782391]/20 to-[#782391]/10 rounded-xl p-4 border border-[#782391]/20">
          <div className="text-[#782391] text-sm font-medium mb-1">Avg Gain</div>
          <div className="text-[#FFFFFF] text-2xl font-bold">{chainStats.averageGain}%</div>
          <div className="text-[#808080] text-xs">Portfolio performance</div>
        </div>
      </div>

      {/* Chain Selection & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chain Selection */}
        <div className="bg-gradient-to-br from-[#808080]/10 to-[#808080]/5 backdrop-blur-sm rounded-xl p-6 border border-[#808080]/10">
          <h3 className="text-xl font-bold text-[#FFFFFF] mb-4">🔗 Active Chains</h3>
          <div className="space-y-3">
            {Object.entries(selectedChains).map(([chainId, enabled]) => (
              <div key={chainId} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: getChainColor(chainId) }}
                  />
                  <span className="text-[#FFFFFF] font-medium">{getChainName(chainId)}</span>
                </div>
                <button
                  onClick={() => handleChainToggle(chainId)}
                  className={`w-12 h-6 rounded-full transition-colors relative ${
                    enabled ? 'bg-[#438732]' : 'bg-[#808080]/30'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                      enabled ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Monitoring Settings */}
        <div className="bg-gradient-to-br from-[#808080]/10 to-[#808080]/5 backdrop-blur-sm rounded-xl p-6 border border-[#808080]/10">
          <h3 className="text-xl font-bold text-[#FFFFFF] mb-4">⚙️ Monitor Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="text-[#808080] text-sm">Refresh Interval</label>
              <select
                value={monitoringSettings.refreshInterval}
                onChange={(e) => setMonitoringSettings(prev => ({ ...prev, refreshInterval: parseInt(e.target.value) }))}
                className="w-full mt-1 px-3 py-2 bg-[#000000]/40 border border-[#808080]/20 rounded-lg text-[#FFFFFF] text-sm focus:outline-none focus:border-[#FEF200]/40"
              >
                <option value={1}>1 second</option>
                <option value={5}>5 seconds</option>
                <option value={10}>10 seconds</option>
                <option value={30}>30 seconds</option>
              </select>
            </div>
            <div>
              <label className="text-[#808080] text-sm">Min Market Cap ($)</label>
              <input
                type="number"
                value={monitoringSettings.minMarketCap}
                onChange={(e) => setMonitoringSettings(prev => ({ ...prev, minMarketCap: parseInt(e.target.value) }))}
                className="w-full mt-1 px-3 py-2 bg-[#000000]/40 border border-[#808080]/20 rounded-lg text-[#FFFFFF] text-sm focus:outline-none focus:border-[#FEF200]/40"
              />
            </div>
            <div>
              <label className="text-[#808080] text-sm">Max Rug Score</label>
              <input
                type="range"
                min="0"
                max="100"
                value={monitoringSettings.maxRugScore}
                onChange={(e) => setMonitoringSettings(prev => ({ ...prev, maxRugScore: parseInt(e.target.value) }))}
                className="w-full mt-1"
              />
              <div className="text-[#FFFFFF] text-sm font-bold">{monitoringSettings.maxRugScore}/100</div>
            </div>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="bg-gradient-to-br from-[#808080]/10 to-[#808080]/5 backdrop-blur-sm rounded-xl p-6 border border-[#808080]/10">
          <h3 className="text-xl font-bold text-[#FFFFFF] mb-4">🚨 Active Alerts</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="text-[#808080] text-sm text-center py-4">
                No active alerts
              </div>
            ) : (
              alerts.slice(0, 10).map((alert) => (
                <div key={alert.id} className="bg-[#000000]/40 rounded-lg p-3 border border-[#808080]/10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[#FFFFFF] font-bold">{alert.token}</span>
                    <span className="text-[#EC1D25] text-xs bg-[#EC1D25]/20 px-2 py-0.5 rounded">
                      {alert.type}
                    </span>
                  </div>
                  <div className="text-[#808080] text-xs">
                    Threshold: {alert.threshold}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Chain Monitor */}
      <div className="grid grid-cols-1 gap-8">
        <ChainMonitor
          compact={false}
          onTokenSelect={handleTokenSelect}
          selectedChains={selectedChains}
          monitoringSettings={monitoringSettings}
        />
      </div>

      {/* Token Details Modal */}
      {selectedToken && (
        <div className="fixed inset-0 bg-[#000000]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-[#808080]/20 to-[#808080]/10 rounded-xl p-6 border border-[#808080]/20 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-[#FFFFFF]">
                {selectedToken.name} ({selectedToken.symbol})
              </h3>
              <button
                onClick={() => setSelectedToken(null)}
                className="text-[#808080] hover:text-[#FFFFFF] text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-[#000000]/40 rounded-lg p-4">
                <div className="text-[#808080] text-sm">Market Cap</div>
                <div className="text-[#FEF200] text-xl font-bold">{selectedToken.marketCap}</div>
              </div>
              <div className="bg-[#000000]/40 rounded-lg p-4">
                <div className="text-[#808080] text-sm">Volume 24h</div>
                <div className="text-[#438732] text-xl font-bold">{selectedToken.volume}</div>
              </div>
              <div className="bg-[#000000]/40 rounded-lg p-4">
                <div className="text-[#808080] text-sm">Holders</div>
                <div className="text-[#01658F] text-xl font-bold">{selectedToken.holders}</div>
              </div>
              <div className="bg-[#000000]/40 rounded-lg p-4">
                <div className="text-[#808080] text-sm">Potential</div>
                <div className="text-[#EC1D25] text-xl font-bold">{selectedToken.potential}</div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => handleAddAlert(selectedToken)}
                className="flex-1 px-4 py-2 bg-[#EC1D25] text-[#FFFFFF] rounded-lg font-bold hover:bg-[#EC1D25]/80 transition-colors"
              >
                🚨 ADD ALERT
              </button>
              <button className="flex-1 px-4 py-2 bg-[#438732] text-[#FFFFFF] rounded-lg font-bold hover:bg-[#438732]/80 transition-colors">
                🎯 START HUNTING
              </button>
              <button className="flex-1 px-4 py-2 bg-[#01658F] text-[#FFFFFF] rounded-lg font-bold hover:bg-[#01658F]/80 transition-colors">
                📊 DEEP ANALYSIS
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4">
        <button className="px-6 py-3 bg-[#FEF200] text-[#000000] rounded-xl hover:bg-[#FEF200]/90 transition-all duration-200 font-bold shadow-lg hover:shadow-[#FEF200]/20 hover:scale-105">
          🔍 Scan All Chains
        </button>
        <button className="px-6 py-3 bg-[#438732] text-[#FFFFFF] rounded-xl hover:bg-[#438732]/80 transition-all duration-200 font-semibold border border-[#438732]/40 hover:border-[#438732]/60">
          📈 Export Data
        </button>
        <button className="px-6 py-3 bg-[#782391] text-[#FFFFFF] rounded-xl hover:bg-[#782391]/80 transition-all duration-200 font-semibold border border-[#782391]/40 hover:border-[#782391]/60">
          ⚙️ Advanced Settings
        </button>
        <button className="px-6 py-3 bg-[#01658F] text-[#FFFFFF] rounded-xl hover:bg-[#01658F]/80 transition-all duration-200 font-semibold border border-[#01658F]/40 hover:border-[#01658F]/60">
          🤖 Auto-Hunt Mode
        </button>
      </div>
    </div>
  );
};

export default ChainMonitorPage;
