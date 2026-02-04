
import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { Household, Asset, Loan, SimulationResult, Language } from '../types';
import { formatCurrency, formatSimulationMonth } from '../utils';
import { translations } from '../translations';
import { TrendingUp, Gem, Wallet, Activity, Coins, ArrowUpRight, ArrowDownRight, Info, Zap } from 'lucide-react';

interface DashboardProps {
  household: Household;
  assets: Asset[];
  loans: Loan[];
  baseline: SimulationResult;
  scenario: SimulationResult;
  isScenarioEnabled: boolean;
  language: Language;
  horizonMonths: number;
  setHorizonMonths: (months: number) => void;
}

const StatCard = ({ label, value, sub, color = "text-slate-900", icon }: { label: string, value: string, sub: string, color?: string, icon: React.ReactNode }) => (
  <div className="bg-white p-5 rounded-[2.5rem] border border-slate-200 shadow-sm">
    <div className="flex items-center gap-2 mb-2">
      <div className="p-2 bg-slate-50 rounded-xl">
        {icon}
      </div>
      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</span>
    </div>
    <div className={`text-xl font-black italic tracking-tight ${color}`}>{value}</div>
    <div className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{sub}</div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ 
  household, 
  assets, 
  loans, 
  baseline, 
  scenario, 
  isScenarioEnabled,
  language,
  horizonMonths,
  setHorizonMonths
}) => {
  const t = translations[language];
  const current = baseline.steps[0];
  const finalBaseline = baseline.steps[baseline.steps.length - 1];
  const finalScenario = scenario.steps[scenario.steps.length - 1];
  
  const totalOutflow = current.freeCashflow < 0 ? Math.abs(current.freeCashflow) : 0;
  const runwayMonths = totalOutflow > 0 ? current.cashReserve / totalOutflow : 999;

  const deltaNetWorth = finalScenario.netWorth - finalBaseline.netWorth;
  const deltaCash = finalScenario.cashReserve - finalBaseline.cashReserve;

  const chartData = useMemo(() => baseline.steps.map((step, i) => ({
    month: i,
    dateLabel: formatSimulationMonth(i),
    "Current Path": step.netWorth,
    "Your Strategy": isScenarioEnabled ? scenario.steps[i].netWorth : null,
  })), [baseline, scenario, isScenarioEnabled]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-8">
      <div className="bg-indigo-50 border border-indigo-100 p-5 rounded-[2rem] flex gap-4">
        <Info size={24} className="text-indigo-600 shrink-0 mt-1" />
        <div>
          <h4 className="text-[11px] font-black text-indigo-700 uppercase tracking-[0.2em] mb-2">{t.appreciation}</h4>
          <p className="text-[12px] text-indigo-600 leading-relaxed font-medium">
            {t.appreciationHint}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard 
          label={t.netWorth} 
          value={formatCurrency(current.netWorth)} 
          sub="Current Equity + Cash"
          icon={<Gem className="text-emerald-500" size={16} />}
        />
        <StatCard 
          label={t.liquidCash} 
          value={formatCurrency(current.cashReserve)} 
          sub="Available Liquidity"
          color="text-amber-600"
          icon={<Coins className="text-amber-500" size={16} />}
        />
        <StatCard 
          label={t.monthlySurplus} 
          value={formatCurrency(current.freeCashflow)} 
          sub="Net Savings per Month"
          color={current.freeCashflow >= 0 ? 'text-emerald-600' : 'text-rose-600'}
          icon={<Wallet className="text-indigo-500" size={16} />}
        />
        <StatCard 
          label={t.runway} 
          value={`${runwayMonths > 100 ? '∞' : runwayMonths.toFixed(1)} mo`} 
          sub="Survival Without Income"
          color={runwayMonths < 3 ? 'text-rose-600' : 'text-slate-900'}
          icon={<Activity className="text-rose-400" size={16} />}
        />
      </div>

      <div className="flex bg-slate-200/50 p-1.5 rounded-[1.5rem] w-full max-w-xs mx-auto shadow-inner border border-slate-200">
        {[12, 36, 60, 120].map(val => (
          <button
            key={val}
            onClick={() => setHorizonMonths(val)}
            className={`flex-1 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${horizonMonths === val ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
          >
            {val/12}Y
          </button>
        ))}
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-6">
          <TrendingUp size={14} className="text-indigo-600" /> {t.wealthProjection}
        </h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="0" vertical={true} horizontal={true} stroke="#e2e8f0" strokeOpacity={0.5} />
              <XAxis dataKey="dateLabel" hide />
              <YAxis hide domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px' }}
                labelStyle={{ fontWeight: 800, color: '#1e293b', marginBottom: '8px' }}
                formatter={(val: number) => [formatCurrency(val), ""]}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }} />
              <Line 
                name="Current Path"
                type="monotone" 
                dataKey="Current Path" 
                stroke="#cbd5e1" 
                strokeWidth={2} 
                dot={false} 
                strokeDasharray="5 5"
              />
              {isScenarioEnabled && (
                <Line 
                  name="Your Strategy"
                  type="monotone" 
                  dataKey="Your Strategy" 
                  stroke="#4f46e5" 
                  strokeWidth={4} 
                  dot={false} 
                  animationDuration={1500}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {isScenarioEnabled && (
        <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/10 rounded-full -mr-20 -mt-20 blur-3xl" />
          <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300 mb-8">{t.strategyImpact}</h3>
          
          <div className="grid grid-cols-1 gap-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.deltaNetWorth}</p>
                <p className={`text-3xl font-black italic ${deltaNetWorth >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {deltaNetWorth >= 0 ? '+' : ''}{formatCurrency(deltaNetWorth)}
                </p>
              </div>
              <div className={`p-4 rounded-2xl ${deltaNetWorth >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {deltaNetWorth >= 0 ? <ArrowUpRight size={28} /> : <ArrowDownRight size={28} />}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Cashflow Jump</p>
                <p className={`text-3xl font-black italic text-indigo-400`}>
                  {formatCurrency(finalScenario.freeCashflow - current.freeCashflow)} /mo
                </p>
                <p className="text-[8px] text-slate-500 font-bold uppercase mt-1">Extra profit gained through strategy</p>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-500/20 text-indigo-400">
                <Zap size={28} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
