
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Household, 
  Asset, 
  Loan, 
  ScenarioEvent, 
  SimulationResult,
  Language
} from './types';
import { DEFAULT_HOUSEHOLD } from './constants';
import { generateId } from './utils';
import { runSimulation } from './engine';
import { translations } from './translations';
import { 
  LayoutDashboard, 
  Gem, 
  CreditCard, 
  Wallet, 
  PlayCircle,
  Globe,
  Sparkles
} from 'lucide-react';

import Dashboard from './components/Dashboard';
import AssetsTab from './components/AssetsTab';
import LoansTab from './components/LoansTab';
import IncomeTab from './components/IncomeTab';
import SimulatorTab from './components/SimulatorTab';
import AIAdvisor from './components/AIAdvisor';

declare global {
  interface Window {
    Telegram: any;
  }
}

const App: React.FC = () => {
  const [household, setHousehold] = useState<Household>(() => {
    const saved = localStorage.getItem('dva_household');
    return saved ? JSON.parse(saved) : DEFAULT_HOUSEHOLD;
  });

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('dva_lang');
    return (saved as Language) || 'EN';
  });

  const [horizonMonths, setHorizonMonths] = useState<number>(60);

  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem('dva_assets');
    if (saved) return JSON.parse(saved);
    
    const assetId = generateId();
    return [
      {
        id: assetId,
        type: 'home',
        name: 'Aviasozlar',
        icon_emoji: '🏠',
        market_value: 500000000,
        growth_rate_annual_percent: 5,
        rented: false,
        net_rent_monthly: 0,
        selling_cost_percent: 5,
        loan: {
          id: generateId(),
          name: 'Home Mortgage',
          balance_remaining: 0,
          apr_annual_percent: 18,
          monthly_payment: 0,
          type: 'annuity',
          early_payoff_penalty_amount: 0
        }
      }
    ];
  });

  const [standaloneLoans, setStandaloneLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem('dva_standalone_loans');
    return saved ? JSON.parse(saved) : [];
  });

  const [events, setEvents] = useState<ScenarioEvent[]>(() => {
    const saved = localStorage.getItem('dva_events');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'assets' | 'loans' | 'income' | 'simulator' | 'ai'>('dashboard');
  const [isScenarioEnabled, setIsScenarioEnabled] = useState(true);

  // Telegram Initialization
  useEffect(() => {
    if (window.Telegram && window.Telegram.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();
      // Apply theme color
      tg.setHeaderColor(tg.themeParams.header_bg_color || '#ffffff');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('dva_household', JSON.stringify(household));
    localStorage.setItem('dva_assets', JSON.stringify(assets));
    localStorage.setItem('dva_standalone_loans', JSON.stringify(standaloneLoans));
    localStorage.setItem('dva_events', JSON.stringify(events));
    localStorage.setItem('dva_lang', language);
  }, [household, assets, standaloneLoans, events, language]);

  const baselineResult = useMemo(() => 
    runSimulation(household, assets, standaloneLoans, [], horizonMonths), 
  [household, assets, standaloneLoans, horizonMonths]);

  const scenarioResult = useMemo(() => 
    isScenarioEnabled ? runSimulation(household, assets, standaloneLoans, events, horizonMonths) : baselineResult,
  [household, assets, standaloneLoans, events, isScenarioEnabled, baselineResult, horizonMonths]);

  const t = translations[language];

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard 
          household={household} 
          assets={assets} 
          loans={standaloneLoans} 
          baseline={baselineResult} 
          scenario={scenarioResult} 
          isScenarioEnabled={isScenarioEnabled}
          language={language}
          horizonMonths={horizonMonths}
          setHorizonMonths={setHorizonMonths}
        />;
      case 'assets':
        return <AssetsTab assets={assets} setAssets={setAssets} language={language} />;
      case 'loans':
        return <LoansTab loans={standaloneLoans} setLoans={setStandaloneLoans} language={language} />;
      case 'income':
        return <IncomeTab household={household} setHousehold={setHousehold} loans={standaloneLoans} assets={assets} language={language} />;
      case 'simulator':
        return <SimulatorTab 
          events={events} 
          setEvents={setEvents} 
          isScenarioEnabled={isScenarioEnabled} 
          setIsScenarioEnabled={setIsScenarioEnabled}
          assets={assets}
          loans={standaloneLoans}
          household={household}
          language={language}
        />;
      case 'ai':
        return <AIAdvisor 
          household={household}
          assets={assets}
          loans={standaloneLoans}
          baseline={baselineResult}
          scenario={scenarioResult}
          language={language}
        />;
      default:
        return null;
    }
  };

  const switchTab = (tab: any) => {
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
    setActiveTab(tab);
  };

  const toggleScenario = () => {
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    }
    setIsScenarioEnabled(!isScenarioEnabled);
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden">
      <header className="bg-white border-b border-slate-200 shrink-0 px-4 py-3 z-50 shadow-sm">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-bold text-indigo-600 font-mono tracking-tight">{t.appTitle}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                setLanguage(language === 'EN' ? 'UZ' : 'EN');
                window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-full text-[10px] font-black uppercase text-slate-600"
            >
              <Globe size={14} /> {language}
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">SCENARIO</span>
              <button 
                onClick={toggleScenario}
                className={`w-10 h-5 rounded-full transition-all relative ${isScenarioEnabled ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${isScenarioEnabled ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-md mx-auto p-4 overflow-y-auto no-scrollbar pb-32">
        {renderTab()}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-1 py-1 pb-safe z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.03)]">
        <div className="max-w-md mx-auto flex justify-around items-center gap-0.5">
          <NavItem 
            active={activeTab === 'dashboard'} 
            onClick={() => switchTab('dashboard')} 
            icon={<LayoutDashboard size={18} />} 
            label={t.dashboard} 
          />
          <NavItem 
            active={activeTab === 'assets'} 
            onClick={() => switchTab('assets')} 
            icon={<Gem size={18} />} 
            label={t.assets} 
          />
          <NavItem 
            active={activeTab === 'loans'} 
            onClick={() => switchTab('loans')} 
            icon={<CreditCard size={18} />} 
            label={t.liabilities} 
          />
          <NavItem 
            active={activeTab === 'income'} 
            onClick={() => switchTab('income')} 
            icon={<Wallet size={18} />} 
            label={t.cashflow} 
          />
          <NavItem 
            active={activeTab === 'simulator'} 
            onClick={() => switchTab('simulator')} 
            icon={<PlayCircle size={18} />} 
            label={t.simulator} 
          />
          <NavItem 
            active={activeTab === 'ai'} 
            onClick={() => switchTab('ai')} 
            icon={<Sparkles size={18} />} 
            label={t.aiAdvisor} 
          />
        </div>
      </nav>
    </div>
  );
};

const NavItem: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition-all duration-200 flex-1 min-w-0 ${active ? 'text-indigo-600 bg-indigo-50 shadow-sm font-bold' : 'text-slate-400'}`}
  >
    {icon}
    <span className="text-[8px] mt-1 font-bold uppercase tracking-tight truncate w-full text-center">{label}</span>
  </button>
);

export default App;
