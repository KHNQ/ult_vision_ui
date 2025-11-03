import React, { useState } from 'react';
import ApiKeyManagement from './components/ApiKeyManagement';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('stats');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [currentUser, setCurrentUser] = useState({
    name: 'Administrator',
    role: 'Super Admin',
    avatar: 'A',
    permissions: ['*'],
  });

  // Function to scroll to top when changing tabs
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    // Scroll to top of main content area
    const mainContent = document.querySelector('main');
    if (mainContent) {
      mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // Also scroll window to header area
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const menuItems = [
    {
      id: 'api',
      label: 'Video Search API',
      icon: '🎬',
      category: 'integration',
      badge: 'Demo',
    },
  ];

  const renderContent = () => {
    console.log('Current active tab:', activeTab); // Debug log

    try {
      switch (activeTab) {
        case 'api':
          return <ApiKeyManagement />;
        default:
          console.log('Using default component for tab:', activeTab);
          return <ApiKeyManagement />;
      }
    } catch (error) {
      console.error('Error rendering content for tab:', activeTab, error);
      return (
        <div className="p-8 text-center min-h-screen bg-[#000000] flex items-center justify-center">
          <div className="bg-[#EC1D25]/10 border border-[#EC1D25]/20 rounded-xl p-8 max-w-lg">
            <h3 className="text-[#EC1D25] text-2xl font-bold mb-4">
              Component Error
            </h3>
            <p className="text-[#808080] text-lg mb-6">
              Failed to load component for "{activeTab}". Please check the
              console for details.
            </p>
            <button
              onClick={() => setActiveTab('stats')}
              className="px-6 py-3 bg-[#FEF200] text-[#000000] rounded-xl font-semibold hover:bg-[#FEF200]/80 transition-all duration-200 shadow-lg hover:scale-105"
            >
              Return to Overview
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-[#FFFFFF] transition-all duration-300 flex">
      {/* Enhanced Background Pattern - Gotham Grid */}
      <div className="fixed inset-0 opacity-5 pointer-events-none">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `linear-gradient(#808080 1px, transparent 1px), linear-gradient(90deg, #808080 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Mobile Overlay */}
      {!sidebarCollapsed && (
        <div
          className="fixed inset-0 bg-[#000000]/70 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      <Sidebar
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
        menuItems={menuItems}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Enhanced Header */}
        <header className="bg-gradient-to-r from-[#808080]/10 to-[#808080]/5 backdrop-blur-xl px-4 py-4 lg:px-8 lg:py-6 flex-shrink-0 border-b border-[#808080]/20">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            {/* Page Title Section */}
            {/* <div className="flex items-center gap-6">
              <button
                className="lg:hidden p-3 rounded-xl bg-[#808080]/15 hover:bg-[#FEF200]/20 text-[#FEF200] transition-all duration-300 border border-[#808080]/20"
                onClick={() => setSidebarCollapsed(false)}
              >
                ☰
              </button>
              <div>
                <h2 className="text-3xl lg:text-5xl font-bold mb-2 lg:mb-3 text-[#FFFFFF]">
                  {menuItems.find((item) => item.id === activeTab)?.label}
                </h2>
                <p className="text-[#808080] text-base lg:text-xl">
                  Welcome back,{' '}
                  <span className="text-[#FEF200] font-semibold">
                    {currentUser.name}
                  </span>
                </p>
              </div>
            </div>*/}
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto">{renderContent()}</main>
      </div>

      {/* Enhanced Active Tab Indicator for debugging */}
      <div className="fixed bottom-6 left-6 bg-[#000000]/90 text-[#FEF200] px-6 py-3 rounded-xl text-sm font-mono z-50 opacity-75 hover:opacity-100 transition-all duration-300 border border-[#FEF200]/20 backdrop-blur-sm shadow-xl">
        <div className="flex items-center gap-3">
          <span className="w-2.5 h-2.5 bg-[#438732] rounded-full animate-pulse shadow-lg shadow-[#438732]/30"></span>
          <span>
            Active: <strong>{activeTab}</strong>
          </span>
        </div>
      </div>

      {/* Enhanced Floating Action Button - Bat Signal Style */}
      <button
        className="fixed bottom-10 right-10 w-18 h-18 bg-gradient-to-br from-[#FEF200] to-[#FEF200]/80 rounded-full flex items-center justify-center text-[#000000] text-3xl shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 z-50 font-bold border-2 border-[#FEF200]/20"
        title="Quick Actions"
      >
        ⚡
      </button>

      {/* Emergency Alert Bar (Hidden by default, shown when needed) */}
      <div className="fixed top-0 left-0 right-0 bg-[#EC1D25] text-[#FFFFFF] p-4 text-center font-bold text-base z-50 transform -translate-y-full transition-transform duration-300 hidden shadow-xl">
        🚨 SYSTEM ALERT: Immediate attention required
      </div>
    </div>
  );
};

// Enhanced Sidebar Component
const Sidebar = ({
  sidebarCollapsed,
  setSidebarCollapsed,
  menuItems,
  activeTab,
  setActiveTab,
}) => {
  return (
    <nav
      className={`sticky top-0 h-screen shrink-0 border-r transition-all duration-300 ease-in-out ${
        sidebarCollapsed ? 'w-20' : 'w-80'
      } border-[#808080]/20 bg-gradient-to-b from-[#808080]/10 to-[#808080]/5 backdrop-blur-xl shadow-2xl z-40 flex flex-col ${
        !sidebarCollapsed ? 'lg:translate-x-0' : ''
      }`}
    >
      <TitleSection sidebarCollapsed={sidebarCollapsed} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 scrollbar-thin scrollbar-track-[#808080]/10 scrollbar-thumb-[#FEF200]/50 hover:scrollbar-thumb-[#FEF200]/80">
        <div className="space-y-2 mb-10">
          {menuItems.slice(0, 7).map((item) => (
            <SidebarOption
              key={item.id}
              item={item}
              isSelected={activeTab === item.id}
              onClick={() => {
                console.log('🔄 Sidebar option clicked:', item.id, item.label);
                console.log('📍 Current activeTab before change:', activeTab);
                setActiveTab(item.id);
                console.log('✅ activeTab should now be:', item.id);
              }}
              sidebarCollapsed={sidebarCollapsed}
            />
          ))}
        </div>

        {!sidebarCollapsed && (
          <div className="border-t border-[#808080]/20 pt-6 space-y-2">
            <div className="px-4 py-3 text-xs font-bold text-[#808080] uppercase tracking-wide bg-[#000000]/20 rounded-lg">
              System & Security
            </div>
            {menuItems.slice(7).map((item) => (
              <SidebarOption
                key={item.id}
                item={item}
                isSelected={activeTab === item.id}
                onClick={() => {
                  console.log(
                    '🔄 Sidebar option clicked:',
                    item.id,
                    item.label,
                  );
                  console.log('📍 Current activeTab before change:', activeTab);
                  setActiveTab(item.id);
                  console.log('✅ activeTab should now be:', item.id);
                }}
                sidebarCollapsed={sidebarCollapsed}
              />
            ))}
          </div>
        )}
      </div>

      <ToggleButton
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />
    </nav>
  );
};

const SidebarOption = ({ item, isSelected, onClick, sidebarCollapsed }) => {
  return (
    <button
      onClick={onClick}
      className={`relative flex h-14 w-full items-center rounded-xl transition-all duration-300 group ${
        isSelected
          ? 'bg-gradient-to-r from-[#FEF200] to-[#FEF200]/80 text-[#000000] shadow-xl scale-[1.02] border-l-4 border-[#000000]'
          : 'text-[#808080] hover:bg-[#808080]/15 hover:text-[#FFFFFF] hover:scale-[1.02] border border-transparent hover:border-[#808080]/20'
      }`}
    >
      <div className="grid h-full w-16 place-content-center flex-shrink-0">
        <span
          className={`text-2xl transition-all duration-300 ${isSelected ? 'scale-110' : 'group-hover:scale-110'}`}
        >
          {item.icon}
        </span>
      </div>

      {!sidebarCollapsed && (
        <div className="flex items-center justify-between flex-1 min-w-0 pr-4">
          <span className="text-sm font-bold uppercase tracking-wide truncate">
            {item.label}
          </span>
          {item.badge && (
            <span
              className={`px-3 py-1.5 text-xs rounded-full font-bold flex-shrink-0 ml-3 shadow-md ${
                item.badge === 'New'
                  ? 'bg-[#438732] text-[#FFFFFF] shadow-[#438732]/30'
                  : item.badge === 'Pro'
                    ? 'bg-[#782391] text-[#FFFFFF] shadow-[#782391]/30'
                    : item.badge === 'Beta'
                      ? 'bg-[#8A2BE2] text-[#FFFFFF] shadow-[#8A2BE2]/30'
                      : 'bg-[#01658F] text-[#FFFFFF] shadow-[#01658F]/30'
              }`}
            >
              {item.badge}
            </span>
          )}
        </div>
      )}

      {/* Enhanced Tooltip for collapsed state */}
      {sidebarCollapsed && (
        <div className="absolute left-full ml-3 px-4 py-3 bg-[#000000]/95 text-[#FEF200] text-sm rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 whitespace-nowrap z-50 shadow-2xl border border-[#FEF200]/20 backdrop-blur-sm">
          {item.label}
          {item.badge && (
            <span
              className={`ml-3 px-2 py-1 text-xs rounded-lg font-bold shadow-md ${
                item.badge === 'New'
                  ? 'bg-[#438732] text-[#FFFFFF]'
                  : item.badge === 'Pro'
                    ? 'bg-[#782391] text-[#FFFFFF]'
                    : item.badge === 'Beta'
                      ? 'bg-[#8A2BE2] text-[#FFFFFF]'
                      : 'bg-[#01658F] text-[#FFFFFF]'
              }`}
            >
              {item.badge}
            </span>
          )}
        </div>
      )}
    </button>
  );
};

const TitleSection = ({ sidebarCollapsed }) => {
  return (
    <div className="border-b border-[#808080]/20 p-6 flex-shrink-0">
      <div className="flex cursor-pointer items-center justify-between transition-all duration-300 hover:bg-[#808080]/10 rounded-xl p-3">
        <div className="flex items-center gap-4">
          <div className="grid size-14 shrink-0 place-content-center rounded-xl bg-gradient-to-br from-[#FEF200] to-[#FEF200]/80 shadow-xl shadow-[#FEF200]/20 border-2 border-[#FEF200]/20">
            <span className="text-[#000000] font-bold text-2xl">⚡</span>
          </div>
          {!sidebarCollapsed && (
            <div className="transition-opacity duration-200">
              <div className="flex flex-col">
                <span className="block text-xl font-bold text-[#FEF200] uppercase tracking-wide">
                  سیستم شاهین
                </span>
                <span className="block text-sm text-[#808080] uppercase tracking-wider font-medium">
                  Admin Panel
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ToggleButton = ({ sidebarCollapsed, setSidebarCollapsed }) => {
  return (
    <button
      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
      className="border-t border-[#808080]/20 transition-all duration-300 hover:bg-[#808080]/15 group"
    >
      <div className="flex items-center p-6">
        <div className="grid size-14 place-content-center">
          <span
            className={`text-2xl text-[#FEF200] transition-all duration-300 group-hover:scale-125 ${
              sidebarCollapsed ? '' : 'rotate-180'
            }`}
          >
            ❮
          </span>
        </div>
        {!sidebarCollapsed && (
          <span className="text-sm font-bold text-[#808080] group-hover:text-[#FFFFFF] transition-colors duration-300 uppercase tracking-wide ml-2">
            Collapse
          </span>
        )}
      </div>
    </button>
  );
};

export default Dashboard;
