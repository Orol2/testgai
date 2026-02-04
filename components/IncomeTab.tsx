
import React from 'react';
import { Household, Loan, Asset, Language } from '../types';
import { formatCurrency } from '../utils';
import { translations } from '../translations';
import { Wallet, PiggyBank, Receipt, ArrowRightCircle, Banknote, HelpCircle } from 'lucide-react';

interface IncomeTabProps {
  household: Household;
  setHousehold: React.Dispatch<React.SetStateAction<Household>>;
  loans: Loan[];
  assets: Asset[];
  language: Language;
}

const IncomeTab: React.FC<IncomeTabProps> = ({ household, setHousehold, loans, assets, language }) => {
  const t = translations[language];
  const totalLoanPayments = loans.reduce((sum, l) => sum + l.monthly_payment, 0);
  const totalRentIncome = assets.reduce((sum, a) => sum + (a.rented ? a.net_rent_monthly : 0), 0);
  
  const livingExpenses = household.expenses_mode === 'amount' 
    ? household.expenses_amount 
    : household.monthly_net_income_total * (household.expenses_percent / 100);

  const freeCashflow = household.monthly_net_income_total - livingExpenses - totalLoanPayments + totalRentIncome;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-black text-slate-800 italic">{t.cashflowExpenses}</h2>
        <HelpCircle size={14} className="text-slate-300" />
      </div>
      
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-3">
            <Wallet size={14} className="text-indigo-500" /> {t.monthlyNetIncome}
          </label>
          <div className="relative">
            <input 
              type="number"
              className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-lg font-black text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              value={household.monthly_net_income_total}
              onChange={e => setHousehold({...household, monthly_net_income_total: Number(e.target.value)})}
            />
            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">UZS / Mo</div>
          </div>
          <p className="mt-2 text-[9px] text-slate-400 font-bold uppercase tracking-tight">Your take-home pay after taxes.</p>
        </div>

        <div>
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-3">
            <Receipt size={14} className="text-rose-500" /> {t.monthlyExpenses}
          </label>
          <div className="relative">
            <input 
              type="number"
              className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-lg font-black text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none transition-all"
              value={household.expenses_amount}
              onChange={e => setHousehold({...household, expenses_amount: Number(e.target.value), expenses_mode: 'amount'})}
            />
            <div className="absolute right-5 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300 uppercase">UZS / Mo</div>
          </div>
          <p className="mt-2 text-[9px] text-slate-400 font-bold uppercase tracking-tight">Food, rent, leisure, etc (excluding debt).</p>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-3">
            <PiggyBank size={14} className="text-amber-500" /> {t.initialCash}
          </label>
          <div className="relative">
            <input 
              type="number"
              className="w-full bg-slate-50 border-none rounded-2xl px-5 py-4 text-lg font-black text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none transition-all"
              value={household.cash_reserve_start}
              onChange={e => setHousehold({...household, cash_reserve_start: Number(e.target.value)})}
            />
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full -mr-20 -mt-20 blur-3xl" />
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8 flex items-center gap-2">
          <ArrowRightCircle size={16} className="text-indigo-400" /> {t.cashflowIntel}
        </h3>
        <div className="space-y-6">
          <div className="flex justify-between items-center text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>{t.grossIncome}</span>
            <span className="text-white">{formatCurrency(household.monthly_net_income_total)}</span>
          </div>
          <div className="flex justify-between items-center text-slate-400 font-bold uppercase text-[10px] tracking-wider">
            <span>{t.expensesDebt}</span>
            <span className="text-rose-400">-{formatCurrency(livingExpenses + totalLoanPayments)}</span>
          </div>
          {totalRentIncome > 0 && (
            <div className="flex justify-between items-center text-emerald-400 font-bold uppercase text-[10px] tracking-wider">
              <span>{t.rentalIncome}</span>
              <span>+{formatCurrency(totalRentIncome)}</span>
            </div>
          )}
          <div className="pt-8 border-t border-slate-800">
            <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">{t.surplus}</p>
            <div className="flex justify-between items-end">
              <span className="text-4xl font-black italic tracking-tighter">
                {formatCurrency(freeCashflow)}
              </span>
              <div className={`p-4 rounded-2xl ${freeCashflow >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                <Banknote size={28} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncomeTab;
