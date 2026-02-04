
import React, { useState } from 'react';
import { Asset, Loan, AssetType, Language } from '../types';
import { ASSET_ICONS } from '../constants';
import { formatCurrency, generateId } from '../utils';
import { translations } from '../translations';
import { Plus, Trash2, HelpCircle, CreditCard, Edit2, TrendingUp, X } from 'lucide-react';

interface AssetsTabProps {
  assets: Asset[];
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;
  language: Language;
}

const AssetsTab: React.FC<AssetsTabProps> = ({ assets, setAssets, language }) => {
  const t = translations[language];
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [hasLoan, setHasLoan] = useState(false);
  
  const initialAsset: Partial<Asset> = {
    type: 'home',
    name: '',
    market_value: 0,
    growth_rate_annual_percent: 5,
    rented: false,
    net_rent_monthly: 0,
    selling_cost_percent: 5
  };

  const initialLoan: Partial<Loan> = {
    balance_remaining: 0,
    apr_annual_percent: 18,
    monthly_payment: 0,
    type: 'annuity',
    early_payoff_penalty_amount: 0
  };

  const [formData, setFormData] = useState<Partial<Asset>>(initialAsset);
  const [loanData, setLoanData] = useState<Partial<Loan>>(initialLoan);

  const startEdit = (asset: Asset) => {
    setEditingId(asset.id);
    setFormData({ ...asset });
    setHasLoan(!!asset.loan);
    if (asset.loan) {
      setLoanData({ ...asset.loan });
    } else {
      setLoanData(initialLoan);
    }
    setShowForm(true);
  };

  const startAdd = () => {
    setEditingId(null);
    setFormData(initialAsset);
    setLoanData(initialLoan);
    setHasLoan(false);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.market_value) return;
    
    const assetLoan = hasLoan ? { 
      ...loanData as Loan, 
      id: loanData.id || generateId(), 
      name: `${formData.name} Loan` 
    } : undefined;

    const assetToSave: Asset = {
      ...formData as Asset,
      id: editingId || generateId(),
      icon_emoji: ASSET_ICONS[formData.type as AssetType] || '💎',
      loan: assetLoan
    };

    if (editingId) {
      setAssets(assets.map(a => a.id === editingId ? assetToSave : a));
    } else {
      setAssets([...assets, assetToSave]);
    }

    setShowForm(false);
    setEditingId(null);
  };

  const deleteAsset = (id: string) => {
    setAssets(assets.filter(a => a.id !== id));
  };

  return (
    <div className="space-y-4 pb-20">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight">{t.myAssets}</h2>
        <button 
          onClick={startAdd}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all"
        >
          <Plus size={16} /> {t.addAsset}
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-sm rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="bg-slate-50 px-8 py-6 border-b border-slate-200 flex justify-between items-center">
              <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">{editingId ? t.confirm : t.addAsset}</h3>
              <button onClick={() => setShowForm(false)} className="bg-slate-200 p-2 rounded-full hover:bg-slate-300"><X size={16}/></button>
            </div>
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto no-scrollbar">
              <div>
                <label className="text-[10px] text-slate-400 font-black mb-2 block uppercase tracking-widest">{t.name}</label>
                <input 
                  type="text" 
                  className="w-full px-5 py-4 bg-slate-100 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-indigo-500" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-400 font-black mb-2 block uppercase tracking-widest">{t.type}</label>
                  <select 
                    className="w-full px-4 py-4 bg-slate-100 border-none rounded-2xl text-sm font-bold"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as AssetType})}
                  >
                    <option value="home">Home</option>
                    <option value="apartment">Apartment</option>
                    <option value="car">Car</option>
                    <option value="land">Land</option>
                    <option value="custom">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-black mb-2 block uppercase tracking-widest">{t.growthRate}</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-4 bg-slate-100 border-none rounded-2xl text-sm font-bold" 
                    value={formData.growth_rate_annual_percent}
                    onChange={e => setFormData({...formData, growth_rate_annual_percent: Number(e.target.value)})}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-black mb-2 block uppercase tracking-widest">{t.marketValue}</label>
                <input 
                  type="number" 
                  className="w-full px-5 py-4 bg-slate-100 border-none rounded-2xl text-sm font-bold" 
                  value={formData.market_value}
                  onChange={e => setFormData({...formData, market_value: Number(e.target.value)})}
                />
              </div>

              <div className="space-y-4">
                 <label className="flex items-center gap-3 text-xs font-bold text-slate-700 bg-slate-100 p-4 rounded-2xl cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={hasLoan}
                    onChange={e => setHasLoan(e.target.checked)}
                    className="w-5 h-5 rounded-lg border-none bg-white text-indigo-600 focus:ring-indigo-500"
                  /> 
                  <span className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest">
                    <CreditCard size={14} className="text-rose-500" /> {t.hasMortgage}
                  </span>
                </label>

                {hasLoan && (
                  <div className="bg-rose-50 p-6 rounded-[2rem] border border-rose-100 space-y-5 animate-in fade-in slide-in-from-top-2">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-rose-500 font-black mb-1 block uppercase tracking-widest">{t.balance}</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-3 bg-white border-none rounded-xl text-sm font-bold" 
                          value={loanData.balance_remaining}
                          onChange={e => setLoanData({...loanData, balance_remaining: Number(e.target.value)})}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-rose-500 font-black mb-1 block uppercase tracking-widest">{t.apr}</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-3 bg-white border-none rounded-xl text-sm font-bold" 
                          value={loanData.apr_annual_percent}
                          onChange={e => setLoanData({...loanData, apr_annual_percent: Number(e.target.value)})}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] text-rose-500 font-black mb-1 block uppercase tracking-widest">{t.monthlyPayment}</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-3 bg-white border-none rounded-xl text-sm font-bold" 
                          value={loanData.monthly_payment}
                          onChange={e => setLoanData({...loanData, monthly_payment: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <label className="flex items-center gap-3 text-xs font-bold text-slate-700 bg-emerald-50 p-4 rounded-2xl">
                  <input 
                    type="checkbox" 
                    checked={formData.rented}
                    onChange={e => setFormData({...formData, rented: e.target.checked})}
                    className="w-5 h-5 rounded-lg border-none bg-white text-emerald-600 focus:ring-emerald-500"
                  /> 
                  <span className="font-black uppercase tracking-widest text-[10px] text-emerald-600">{t.rented}</span>
                </label>
                
                {formData.rented && (
                  <div className="animate-in fade-in">
                    <label className="text-[10px] text-emerald-600 font-black mb-2 block uppercase tracking-widest">{t.monthlyRent}</label>
                    <input 
                      type="number" 
                      className="w-full px-5 py-4 bg-emerald-50 border-none rounded-2xl text-sm font-bold" 
                      value={formData.net_rent_monthly}
                      onChange={e => setFormData({...formData, net_rent_monthly: Number(e.target.value)})}
                    />
                  </div>
                )}
              </div>
            </div>
            
            <div className="p-8 bg-slate-50 border-t border-slate-200 flex gap-4">
              <button 
                onClick={handleSave}
                className="flex-1 bg-indigo-600 text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-indigo-700 active:scale-95 transition-all"
              >
                {t.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {assets.map(asset => {
          const equity = asset.market_value - (asset.loan?.balance_remaining || 0);
          
          return (
            <div key={asset.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center gap-6 relative group overflow-hidden">
              <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-[1.8rem] flex items-center justify-center text-4xl shadow-inner shrink-0">
                {asset.icon_emoji}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-black text-slate-800 text-lg italic tracking-tight">{asset.name}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                        <TrendingUp size={10} /> +{asset.growth_rate_annual_percent}% yr
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button 
                      onClick={() => startEdit(asset)} 
                      className="p-2.5 text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => deleteAsset(asset.id)} 
                      className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-5 border-t border-slate-50 pt-3">
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1">{t.marketValue}</p>
                    <p className="text-sm font-black text-slate-800 tracking-tight">{formatCurrency(asset.market_value)}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mb-1">{t.equity}</p>
                    <p className="text-sm font-black text-emerald-600 tracking-tight">{formatCurrency(equity)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 mt-4">
                  {asset.loan && asset.loan.balance_remaining > 0 && (
                    <div className="bg-rose-50 px-3.5 py-2 rounded-2xl flex items-center gap-2">
                      <CreditCard size={14} className="text-rose-400" />
                      <span className="text-[10px] font-black text-rose-600 uppercase tracking-tight">
                        {formatCurrency(asset.loan.balance_remaining)} @ {asset.loan.apr_annual_percent}%
                      </span>
                    </div>
                  )}
                  {asset.rented && (
                    <div className="bg-emerald-50 px-3.5 py-2 rounded-2xl flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tight">
                        {formatCurrency(asset.net_rent_monthly)} /mo
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {assets.length === 0 && (
          <div className="text-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-[3rem] shadow-inner">
            <HelpCircle size={56} className="mx-auto text-slate-200 mb-5" />
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest">{t.noAssetsYet}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssetsTab;
