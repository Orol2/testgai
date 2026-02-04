
import React, { useState } from 'react';
import { ScenarioEvent, Asset, Loan, EventType, AssetType, Language, Household } from '../types';
import { generateId, formatCurrency, formatSimulationMonth, dateToMonthIndex, monthIndexToInputMonth } from '../utils';
import { runSimulation } from '../engine';
import { translations } from '../translations';
import { Trash2, TrendingUp, ArrowRightLeft, Plus, X, Calendar, Edit2, Wallet, Receipt, Zap, AlertTriangle, Coins } from 'lucide-react';

interface SimulatorTabProps {
  events: ScenarioEvent[];
  setEvents: React.Dispatch<React.SetStateAction<ScenarioEvent[]>>;
  isScenarioEnabled: boolean;
  setIsScenarioEnabled: (v: boolean) => void;
  assets: Asset[];
  loans: Loan[];
  household: Household;
  language: Language;
}

const SimulatorTab: React.FC<SimulatorTabProps> = ({ 
  events, 
  setEvents, 
  isScenarioEnabled, 
  setIsScenarioEnabled,
  assets,
  loans,
  household,
  language
}) => {
  const t = translations[language];
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showSwapWizard, setShowSwapWizard] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // States
  const [msType, setMsType] = useState<EventType>('CHANGE_INCOME');
  const [msMonth, setMsMonth] = useState(12);
  const [msValue, setMsValue] = useState(0);

  const [swapMonth, setSwapMonth] = useState(24);
  const [sellAssetId, setSellAssetId] = useState('');
  const [sellPrice, setSellPrice] = useState(0);
  const [buyType, setBuyType] = useState<AssetType>('apartment');
  const [buyName, setBuyName] = useState('');
  const [buyPrice, setBuyPrice] = useState(0);
  const [downPayment, setDownPayment] = useState(0);
  const [buyApr, setBuyApr] = useState(18);
  const [buyPayment, setBuyPayment] = useState(0);
  const [buyRent, setBuyRent] = useState(0);

  // Capital Verification Logic
  const getFundsAtMonth = (month: number) => {
    // We run a simulation of the BASELINE up to the swap month to see how much cash we've accumulated
    const tempSim = runSimulation(household, assets, loans, [], month);
    const cashAccumulated = tempSim.steps[tempSim.steps.length - 1].cashReserve;
    
    const assetToSell = assets.find(a => a.id === sellAssetId);
    if (!assetToSell) return { total: cashAccumulated, proceeds: 0, cash: cashAccumulated };

    const sellingCost = sellPrice * (assetToSell.selling_cost_percent / 100);
    const netProceeds = sellPrice - sellingCost - (assetToSell.loan?.balance_remaining || 0);
    
    return {
      total: cashAccumulated + netProceeds,
      proceeds: netProceeds,
      cash: cashAccumulated
    };
  };

  const funds = getFundsAtMonth(swapMonth);
  const isOverspending = downPayment > funds.total;

  const handleUseSurplusShortcut = () => {
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
    // Future surplus logic
    const totalLoanPayments = loans.reduce((sum, l) => sum + l.monthly_payment, 0) +
                              assets.reduce((sum, a) => sum + (a.loan?.monthly_payment || 0), 0);
    const totalRentIncome = assets.reduce((sum, a) => sum + (a.rented ? a.net_rent_monthly : 0), 0);
    const livingExpenses = household.expenses_mode === 'amount' ? household.expenses_amount : household.monthly_net_income_total * (household.expenses_percent / 100);
    let s = household.monthly_net_income_total - livingExpenses - totalLoanPayments + totalRentIncome;
    
    const a = assets.find(x => x.id === sellAssetId);
    if (a) {
      if (a.rented) s -= a.net_rent_monthly;
      if (a.loan) s += a.loan.monthly_payment;
    }
    setBuyPayment(Math.max(0, s + buyRent));
  };

  const handleAddSwap = () => {
    if (isOverspending || !sellAssetId || !buyPrice) return;
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.notificationOccurred('success');
    }
    const swapId = editingEventId || generateId();
    const sellEvent: ScenarioEvent = { id: `${swapId}_sell`, type: 'SELL_ASSET', start_month: swapMonth, params: { asset_id: sellAssetId, sale_price: sellPrice } };
    const buyEvent: ScenarioEvent = { 
      id: `${swapId}_buy`, type: 'ADD_ASSET', start_month: swapMonth, 
      params: { funding: 'cash_reserve', down_payment: downPayment, asset: {
        id: generateId(), type: buyType, name: buyName || `New ${buyType}`, market_value: buyPrice, growth_rate_annual_percent: 5,
        rented: buyRent > 0, net_rent_monthly: buyRent, selling_cost_percent: 5,
        loan: buyPayment > 0 ? { id: generateId(), name: `${buyName || buyType} Loan`, balance_remaining: buyPrice - downPayment, apr_annual_percent: buyApr, monthly_payment: buyPayment, type: 'annuity', early_payoff_penalty_amount: 0 } : undefined
      }}
    };
    const otherEvents = events.filter(e => !e.id.startsWith(swapId));
    setEvents([...otherEvents, sellEvent, buyEvent]);
    setShowSwapWizard(false);
  };

  const groupedEvents = events.reduce((acc: any[], event) => {
    const baseId = event.id.split('_')[0];
    if (!acc.find(e => e.id.startsWith(baseId))) acc.push(event);
    return acc;
  }, []).sort((a, b) => a.start_month - b.start_month);

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-black text-slate-800 italic tracking-tight">{t.strategyLab}</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">High Fidelity Modeling</p>
          </div>
          <button 
            onClick={() => {
              setIsScenarioEnabled(!isScenarioEnabled);
              window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('medium');
            }}
            className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${isScenarioEnabled ? 'bg-indigo-600 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}
          >
            {isScenarioEnabled ? t.strategyActive : 'OFF'}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setShowAddEvent(true)} className="flex flex-col items-center gap-3 bg-slate-50 border border-slate-100 p-6 rounded-[2rem] hover:bg-indigo-50 transition-all group">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm"><TrendingUp size={24} /></div>
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest text-center">{t.incomeBoost}</span>
          </button>
          <button onClick={() => setShowSwapWizard(true)} className="flex flex-col items-center gap-3 bg-slate-50 border border-slate-100 p-6 rounded-[2rem] hover:bg-emerald-50 transition-all group">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm"><ArrowRightLeft size={24} /></div>
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest text-center">{t.equitySwap}</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {groupedEvents.map(event => (
          <div key={event.id} className="bg-white p-5 rounded-[2rem] border border-slate-200 shadow-sm flex items-center gap-4">
             <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${event.id.includes('_') ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                {event.id.includes('_') ? <ArrowRightLeft size={24} /> : <Wallet size={24} />}
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-black text-slate-400 uppercase">{formatSimulationMonth(event.start_month)}</span>
                <h4 className="text-sm font-black text-slate-800 italic">{event.id.includes('_') ? t.equitySwap : t.incomeBoost}</h4>
              </div>
              <button onClick={() => setEvents(events.filter(e => !e.id.startsWith(event.id.split('_')[0])))} className="p-2 text-slate-300 hover:text-rose-500"><Trash2 size={16}/></button>
          </div>
        ))}
      </div>

      {showSwapWizard && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Swap & Verification</h3>
              <button onClick={() => setShowSwapWizard(false)} className="bg-slate-200 p-2 rounded-full"><X size={16}/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-8 no-scrollbar">
              <div className="bg-slate-900 rounded-3xl p-5 text-white">
                <h4 className="text-[9px] font-black uppercase text-indigo-400 mb-3 tracking-widest">Verification: Capital Availability</h4>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <p className="text-[8px] text-slate-400 uppercase font-bold">Proj. Cash @ Month {swapMonth}</p>
                      <p className="text-xs font-black">{formatCurrency(funds.cash)}</p>
                   </div>
                   <div>
                      <p className="text-[8px] text-slate-400 uppercase font-bold">Net Sale Proceeds</p>
                      <p className="text-xs font-black text-emerald-400">+{formatCurrency(funds.proceeds)}</p>
                   </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center">
                   <span className="text-[10px] font-black uppercase">Total Funds</span>
                   <span className={`text-lg font-black italic ${isOverspending ? 'text-rose-400' : 'text-white'}`}>{formatCurrency(funds.total)}</span>
                </div>
                {isOverspending && (
                  <div className="mt-2 flex items-center gap-2 text-rose-400 text-[9px] font-bold uppercase animate-pulse">
                    <AlertTriangle size={12} /> Transaction impossible: Overspending funds
                  </div>
                )}
              </div>

              <section className="space-y-4">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-widest block">1. Set Timing</label>
                <input type="month" className="w-full px-5 py-4 bg-slate-100 rounded-2xl text-sm font-bold" value={monthIndexToInputMonth(swapMonth)} onChange={e => setSwapMonth(dateToMonthIndex(e.target.value))} />
              </section>

              <section className="space-y-4">
                <label className="text-[10px] text-rose-500 font-black uppercase tracking-widest block">2. Property to Sell</label>
                <select className="w-full px-5 py-4 bg-rose-50 border border-rose-100 rounded-2xl text-sm font-bold" value={sellAssetId} onChange={e => { const a = assets.find(x => x.id === e.target.value); setSellAssetId(e.target.value); setSellPrice(a?.market_value || 0); }}>
                  <option value="">-- Choose Asset --</option>
                  {assets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                <input type="number" className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm font-bold" placeholder="Selling Price" value={sellPrice} onChange={e => setSellPrice(Number(e.target.value))} />
              </section>

              <section className="space-y-4">
                <label className="text-[10px] text-emerald-500 font-black uppercase tracking-widest block">3. New Investment</label>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" className="w-full px-5 py-4 bg-emerald-50 rounded-2xl text-sm font-bold" placeholder="Price" value={buyPrice} onChange={e => setBuyPrice(Number(e.target.value))} />
                  <input type="number" className={`w-full px-5 py-4 bg-emerald-50 rounded-2xl text-sm font-bold ${isOverspending ? 'ring-2 ring-rose-500' : ''}`} placeholder="Down Payment" value={downPayment} onChange={e => setDownPayment(Number(e.target.value))} />
                </div>
                <div>
                   <div className="flex justify-between items-center mb-2">
                     <span className="text-[10px] font-black uppercase text-slate-400">Target Monthly Pmt</span>
                     <button onClick={handleUseSurplusShortcut} className="flex items-center gap-1 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg text-[10px] font-black"><Zap size={10}/> USE SURPLUS</button>
                   </div>
                   <input type="number" className="w-full px-5 py-4 bg-slate-50 rounded-2xl text-sm font-bold" value={buyPayment} onChange={e => setBuyPayment(Number(e.target.value))} />
                </div>
                <input type="number" className="w-full px-5 py-4 bg-emerald-50 rounded-2xl text-sm font-bold" placeholder="Target Monthly Rent" value={buyRent} onChange={e => setBuyRent(Number(e.target.value))} />
              </section>
            </div>
            <div className="p-8 bg-slate-900">
              <button onClick={handleAddSwap} disabled={isOverspending || !sellAssetId} className="w-full bg-emerald-500 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl disabled:bg-slate-700 disabled:opacity-50">Apply Strategy</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulatorTab;
