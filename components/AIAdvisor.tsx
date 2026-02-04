
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Household, Asset, Loan, SimulationResult, Language } from '../types';
import { translations } from '../translations';
import { Sparkles, Send, Bot, User, Loader2, Info } from 'lucide-react';
import { formatCurrency } from '../utils';

interface AIAdvisorProps {
  household: Household;
  assets: Asset[];
  loans: Loan[];
  baseline: SimulationResult;
  scenario: SimulationResult;
  language: Language;
}

interface Message {
  role: 'user' | 'model';
  content: string;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({
  household,
  assets,
  loans,
  baseline,
  scenario,
  language
}) => {
  const t = translations[language];
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const generateContextString = () => {
    const assetStr = assets.map(a => 
      `- ${a.name}: Value ${formatCurrency(a.market_value)}, Annual Growth ${a.growth_rate_annual_percent}%, Rent ${a.rented ? formatCurrency(a.net_rent_monthly) : 'No'}. Loan Balance: ${a.loan ? formatCurrency(a.loan.balance_remaining) : '0'}`
    ).join('\n');
    
    const loanStr = loans.map(l => 
      `- ${l.name}: Balance ${formatCurrency(l.balance_remaining)}, APR ${l.apr_annual_percent}%, Monthly Pmt ${formatCurrency(l.monthly_payment)}`
    ).join('\n');

    const nw = baseline.steps[baseline.steps.length - 1].netWorth;
    const cash = baseline.steps[baseline.steps.length - 1].cashReserve;

    return `
      USER PROFILE (Context for all questions):
      - Monthly Income: ${formatCurrency(household.monthly_net_income_total)}
      - Current Cash: ${formatCurrency(household.cash_reserve_start)}
      - Current Assets:
      ${assetStr}
      - Standalone Debts:
      ${loanStr}
      - 5-Year Baseline Projection (If no changes are made):
        Final Projected Net Worth: ${formatCurrency(nw)}
        Final Projected Cash Reserve: ${formatCurrency(cash)}
    `;
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessageContent = input;
    setInput('');
    const newMessages: Message[] = [...messages, { role: 'user', content: userMessageContent }];
    setMessages(newMessages);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      const context = generateContextString();
      
      // Prepare chat history for Gemini
      const contents = newMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      // Prepend system instructions and current context to the first message part for context awareness
      if (contents.length > 0) {
        contents[0].parts[0].text = `
          SYSTEM INSTRUCTION: You are an elite Financial Strategist. 
          Use the following REAL-TIME USER DATA context to answer. 
          Analyze profitability, cashflow impact, and long-term net worth growth.
          Response should be data-driven, encouraging, and clear.
          LANGUAGE: ${language === 'UZ' ? 'Uzbek' : 'English'}.

          DATA CONTEXT:
          ${context}

          USER'S FIRST QUERY:
          ${contents[0].parts[0].text}
        `;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: contents,
        config: {
          temperature: 0.7,
          topP: 0.9,
          topK: 40,
        }
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: 'model', content: aiResponse }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "Error communicating with AI Advisor. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] animate-in fade-in duration-700">
      <div className="bg-white p-4 rounded-t-[2.5rem] border-x border-t border-slate-200 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest leading-tight">{t.aiAdvisor}</h3>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Pro Strategy Chat</p>
          </div>
        </div>
        <button 
          onClick={() => setMessages([])}
          className="text-[9px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-full hover:bg-slate-200"
        >
          Reset
        </button>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 bg-slate-50 border-x border-slate-200 overflow-y-auto p-4 space-y-4 no-scrollbar"
      >
        {messages.length === 0 && (
          <div className="space-y-4 pt-10 px-4 text-center">
             <div className="w-20 h-20 bg-indigo-100 rounded-[2rem] flex items-center justify-center mx-auto text-indigo-600 animate-pulse">
                <Bot size={40} />
             </div>
             <div className="bg-white p-6 rounded-[2rem] border border-indigo-100 shadow-sm">
               <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                 "{t.aiIntro}"
               </p>
             </div>
             <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 flex gap-3 text-left">
               <Info size={16} className="text-indigo-600 shrink-0 mt-0.5" />
               <p className="text-[10px] text-indigo-600 font-medium">
                 I can see your {assets.length} assets and {loans.length} debts to help you decide.
               </p>
             </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
            <div className={`max-w-[90%] flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-indigo-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-slate-900 text-white rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start animate-pulse">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                <Loader2 size={16} className="animate-spin" />
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-indigo-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white p-4 border border-slate-200 rounded-b-[2.5rem] shadow-lg shadow-slate-100">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2 bg-slate-100 p-2 rounded-2xl border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all"
        >
          <input 
            type="text"
            className="flex-1 bg-transparent border-none px-4 py-2 text-sm font-bold focus:outline-none placeholder:text-slate-400"
            placeholder={t.aiPlaceholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${
              !input.trim() || isTyping 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 hover:scale-105 active:scale-95'
            }`}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAdvisor;
