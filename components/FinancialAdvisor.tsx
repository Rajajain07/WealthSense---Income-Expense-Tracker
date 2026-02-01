
import React, { useState } from 'react';
import { SparklesIcon, SendIcon, Loader2Icon } from 'lucide-react';
import { Transaction, Budget, Category } from '../types';
import { getFinancialAdvice } from '../services/geminiService';

interface FinancialAdvisorProps {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
}

const FinancialAdvisor: React.FC<FinancialAdvisorProps> = ({ transactions, budgets, categories }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAdvice = async () => {
    setLoading(true);
    try {
      const result = await getFinancialAdvice(transactions, budgets, categories);
      setAdvice(result);
    } catch (error) {
      setAdvice("Error getting advice. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-indigo-100 rotate-3">
          <SparklesIcon size={32} className="text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800">AI Financial Insights</h2>
        <p className="text-slate-500 max-w-md mx-auto">
          Get personalized analysis and actionable tips based on your spending patterns and budgets.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
        <div className="p-8">
          {!advice && !loading ? (
            <div className="text-center space-y-6">
              <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                <p className="text-slate-600 font-medium">
                  Let Gemini analyze your {transactions.length} transactions and {budgets.length} budgets.
                </p>
              </div>
              <button 
                onClick={fetchAdvice}
                className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98]"
              >
                Analyze My Finances
                <SendIcon size={20} />
              </button>
            </div>
          ) : loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-4">
              <Loader2Icon size={40} className="text-indigo-600 animate-spin" />
              <p className="text-slate-500 font-bold animate-pulse">Consulting the AI Oracle...</p>
            </div>
          ) : (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2 text-indigo-600 mb-2">
                <SparklesIcon size={18} />
                <span className="text-xs font-black uppercase tracking-widest">Personalized Report</span>
              </div>
              <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-line">
                {advice}
              </div>
              <div className="pt-6 border-t border-slate-100 flex justify-center">
                <button 
                  onClick={fetchAdvice}
                  className="text-sm font-bold text-indigo-600 hover:text-indigo-700 underline"
                >
                  Refresh Insights
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-indigo-600 rounded-3xl p-8 text-white">
        <h4 className="font-bold text-lg mb-2">Quick Tip</h4>
        <p className="text-indigo-100 opacity-90 italic">
          "The easiest way to save money is to automate your savings immediately after you get your income."
        </p>
      </div>
    </div>
  );
};

export default FinancialAdvisor;
