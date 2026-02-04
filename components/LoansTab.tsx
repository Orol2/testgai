
import React, { useState } from 'react';
import { Loan, Language } from '../types';
import { formatCurrency, generateId } from '../utils';
import { translations } from '../translations';
import { Plus, Trash2, HelpCircle, ShieldOff } from 'lucide-react';

interface LoansTabProps {
  loans: Loan[];
  setLoans: React.Dispatch<React.SetStateAction<Loan[]>>;
  language: Language;
}

const LoansTab: React.FC<LoansTabProps> = ({ loans, setLoans, language }) => {
  const t = translations[language];
  const [showAdd, setShowAdd] = useState(false);
  const [newLoan, setNewLoan] = useState<Partial<Loan>>({
    name: '',
    balance_remaining: 0,
    apr_annual_percent: 10,
    monthly_payment: 0,
    type: 'annuity',
    early_payoff_penalty_amount: 0
  });

  const handleAddLoan = () => {
    if (!newLoan.name || !newLoan.balance_remaining || !newLoan.monthly_payment) return;
    
    const id = generateId();
    const loan: Loan = {
      ...newLoan as Loan,
      id
    };

    setLoans([...loans, loan]);
    setShowAdd(false);
    setNewLoan({ name: '', balance_remaining: 0, apr_annual_percent: 10, monthly_payment: 0, type: 'annuity', early_payoff_penalty_amount: 0 });
  };

  const deleteLoan = (id: string) => {
    setLoans(loans.filter(l => l.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-lg font-bold text-slate-800">{t.unsecuredLiabilities}</h2>
           <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">{t.standaloneLoans}</p>
        </div>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1 bg-rose-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-rose-600 transition-colors"
        >
          <Plus size={16} /> {t.addLoan}
        </button>
      </div>

      {showAdd && (
        <div className="bg-white border border-rose-200 rounded-xl p-4 space-y-3 shadow-md">
          <h3 className="font-bold text-slate-800 text-sm">{t.loanDetails}</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs text-slate-500 font-semibold mb-1 block uppercase">{t.name}</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none" 
                placeholder="e.g. Credit Card or Personal Loan"
                value={newLoan.name}
                onChange={e => setNewLoan({...newLoan, name: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 font-semibold mb-1 block uppercase">{t.balance}</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none" 
                value={newLoan.balance_remaining}
                onChange={e => setNewLoan({...newLoan, balance_remaining: Number(e.target.value)})}
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 font-semibold mb-1 block uppercase">{t.apr}</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none" 
                value={newLoan.apr_annual_percent}
                onChange={e => setNewLoan({...newLoan, apr_annual_percent: Number(e.target.value)})}
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-slate-500 font-semibold mb-1 block uppercase">{t.monthlyPayment}</label>
              <input 
                type="number" 
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none" 
                value={newLoan.monthly_payment}
                onChange={e => setNewLoan({...newLoan, monthly_payment: Number(e.target.value)})}
              />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button 
              onClick={handleAddLoan}
              className="flex-1 bg-rose-500 text-white py-2 rounded-lg font-bold text-sm"
            >
              {t.confirm}
            </button>
            <button 
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-bold text-sm"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loans.map(loan => (
          <div key={loan.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative group overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-rose-400" />
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                   <ShieldOff size={16} className="text-rose-400" />
                   <h4 className="font-bold text-slate-800">{loan.name}</h4>
                </div>
                <button onClick={() => deleteLoan(loan.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-y-3 mt-3">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight mb-0.5">{t.balance}</p>
                  <p className="text-sm font-bold text-slate-700">{formatCurrency(loan.balance_remaining)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight mb-0.5">{t.apr}</p>
                  <p className="text-sm font-bold text-rose-600">{loan.apr_annual_percent}%</p>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight mb-0.5">{t.monthlyPayment}</p>
                  <p className="text-sm font-bold text-slate-700">{formatCurrency(loan.monthly_payment)}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
        {loans.length === 0 && (
          <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl">
            <HelpCircle size={32} className="mx-auto text-slate-300 mb-2" />
            <p className="text-slate-400 text-sm">{t.noLiabilitiesYet}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoansTab;
