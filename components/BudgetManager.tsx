
import React, { useState, useEffect } from 'react';
import { Budget, Category, Transaction, TransactionType } from '../types';
import { PlusIcon, SaveIcon, AlertCircleIcon, Trash2Icon, PencilIcon } from 'lucide-react';

interface BudgetManagerProps {
  budgets: Budget[];
  categories: Category[];
  transactions: Transaction[];
  onAddBudget: (budget: any) => void;
  onUpdateBudget: (id: string, amount: number) => void;
  onDeleteBudget: (id: string) => void;
  formatCurrency: (amount: number) => string;
}

const BudgetManager: React.FC<BudgetManagerProps> = ({ budgets, categories, transactions, onAddBudget, onUpdateBudget, onDeleteBudget, formatCurrency }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState<string>('');
  
  const activeBudgets = budgets.filter(b => b.month === currentMonth);
  // Categories that don't have a budget yet
  const availableCategories = categories.filter(c => 
    !activeBudgets.some(b => b.categoryId === c.id) && 
    c.name !== 'Income'
  );

  const [newBudget, setNewBudget] = useState({
    categoryId: '',
    amount: '',
    month: currentMonth
  });

  // Keep the selected category in sync with available options
  useEffect(() => {
    if (availableCategories.length > 0) {
      const isCurrentAvailable = availableCategories.some(c => c.id === newBudget.categoryId);
      if (!isCurrentAvailable || !newBudget.categoryId) {
        setNewBudget(prev => ({ ...prev, categoryId: availableCategories[0].id }));
      }
    } else {
      setNewBudget(prev => ({ ...prev, categoryId: '' }));
    }
  }, [availableCategories, newBudget.categoryId]);

  const getSpent = (categoryId: string) => {
    return transactions
      .filter(t => t.type === TransactionType.EXPENSE && t.categoryId === categoryId && t.date.startsWith(currentMonth))
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const handleAdd = () => {
    if (!newBudget.amount || !newBudget.categoryId) return;
    onAddBudget({
      categoryId: newBudget.categoryId,
      amount: parseFloat(newBudget.amount),
      month: newBudget.month
    });
    setNewBudget(prev => ({ ...prev, amount: '' }));
  };

  return (
    <div className="space-y-6">
      {/* New Budget Creator */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800">Set Category Budget</h3>
          <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-md">
            For {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
            <select 
              className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none bg-white text-slate-700 focus:ring-2 focus:ring-indigo-500 transition-all"
              value={newBudget.categoryId}
              onChange={e => setNewBudget(prev => ({ ...prev, categoryId: e.target.value }))}
            >
              {availableCategories.length > 0 ? availableCategories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              )) : (
                <option disabled value="">All categories budgeted</option>
              )}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Limit Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
              <input 
                type="number"
                placeholder="0.00"
                className="w-full pl-7 pr-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={newBudget.amount}
                onChange={e => setNewBudget(prev => ({ ...prev, amount: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex items-end">
            <button 
              onClick={handleAdd}
              disabled={!newBudget.amount || !newBudget.categoryId}
              className="w-full bg-indigo-600 text-white py-2 rounded-lg font-bold hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-100 disabled:shadow-none"
            >
              <PlusIcon size={20} />
              Set Budget
            </button>
          </div>
        </div>
      </div>

      {/* Existing Budgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activeBudgets.map(budget => {
          const cat = categories.find(c => c.id === budget.categoryId);
          const spent = getSpent(budget.categoryId);
          const progress = Math.min((spent / budget.amount) * 100, 100);
          const isOver = spent > budget.amount;
          const isWarning = spent > budget.amount * 0.8 && !isOver;

          return (
            <div key={budget.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:border-indigo-100 transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl p-2 bg-slate-50 rounded-xl">{cat?.icon || '🏷️'}</span>
                  <span className="font-bold text-slate-800 text-lg">{cat?.name}</span>
                </div>
                
                <div className="flex items-center gap-1">
                  {editingId === budget.id ? (
                    <div className="flex gap-2">
                      <input 
                        autoFocus
                        type="number"
                        className="w-24 px-2 py-1 border border-indigo-300 rounded outline-none text-sm font-bold"
                        value={editAmount}
                        onChange={e => setEditAmount(e.target.value)}
                      />
                      <button 
                        onClick={() => {
                          onUpdateBudget(budget.id, parseFloat(editAmount));
                          setEditingId(null);
                        }} 
                        className="p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                        title="Save Changes"
                      >
                        <SaveIcon size={18} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button 
                        onClick={() => {
                          setEditingId(budget.id);
                          setEditAmount(budget.amount.toString());
                        }}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        title="Edit Budget"
                      >
                        <PencilIcon size={18} />
                      </button>
                      <button 
                        onClick={() => onDeleteBudget(budget.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        title="Delete Budget"
                      >
                        <Trash2Icon size={18} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 font-medium">Spent: <span className="text-slate-900">{formatCurrency(spent)}</span></span>
                <span className="text-slate-700 font-bold">Limit: {formatCurrency(budget.amount)}</span>
              </div>

              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-4 shadow-inner">
                <div 
                  className={`h-full transition-all duration-500 rounded-full ${
                    isOver ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]' : 
                    isWarning ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.4)]' : 
                    'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-400 font-medium">
                  {isOver ? 'Limit exceeded' : `${formatCurrency(Math.max(0, budget.amount - spent))} remaining`}
                </p>
                {isOver && (
                  <div className="flex items-center gap-1 text-rose-600 text-xs font-bold animate-pulse">
                    <AlertCircleIcon size={14}/>
                    Over Budget
                  </div>
                )}
                {isWarning && (
                  <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                    <AlertCircleIcon size={14}/>
                    Near Limit
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activeBudgets.length === 0 && (
        <div className="py-20 text-center bg-white border-2 border-dashed border-slate-100 rounded-2xl">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <WalletIcon className="text-slate-300" size={32} />
          </div>
          <p className="text-slate-400 font-medium">No budgets set for {new Date().toLocaleString('default', { month: 'long' })}.</p>
          <p className="text-slate-300 text-sm">Start by selecting a category from the form above.</p>
        </div>
      )}
    </div>
  );
};

// Simplified local WalletIcon since it's not imported globally
const WalletIcon = ({ className, size }: { className?: string, size?: number }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

export default BudgetManager;
