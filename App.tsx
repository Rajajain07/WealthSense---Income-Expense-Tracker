
import React, { useState, useEffect, useMemo } from 'react';
import { 
  PlusIcon, 
  LayoutDashboardIcon, 
  ListIcon, 
  SettingsIcon, 
  BellIcon,
  PieChartIcon,
  WalletIcon,
  TrendingUpIcon,
  DownloadIcon,
  SparklesIcon
} from 'lucide-react';
import { Transaction, Category, Budget, TransactionType, PaymentMethod, Alert } from './types';
import { DEFAULT_CATEGORIES, LARGE_EXPENSE_THRESHOLD } from './constants';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Dashboard from './components/Dashboard';
import BudgetManager from './components/BudgetManager';
import AlertsList from './components/AlertsList';
import FinancialAdvisor from './components/FinancialAdvisor';

const STORAGE_KEYS = {
  TRANSACTIONS: 'wealthsense_transactions',
  CATEGORIES: 'wealthsense_categories',
  BUDGETS: 'wealthsense_budgets',
  ALERTS: 'wealthsense_alerts'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'budgets' | 'advisor'>('dashboard');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // Load initial data
  useEffect(() => {
    const savedTransactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const savedCategories = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    const savedBudgets = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    const savedAlerts = localStorage.getItem(STORAGE_KEYS.ALERTS);

    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    } else {
      setCategories(DEFAULT_CATEGORIES);
    }
    if (savedBudgets) setBudgets(JSON.parse(savedBudgets));
    if (savedAlerts) setAlerts(JSON.parse(savedAlerts));
  }, []);

  // Save data on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
  }, [alerts]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: Math.random().toString(36).substr(2, 9) };
    setTransactions(prev => [newTransaction, ...prev]);
    setShowTransactionModal(false);

    // Alert Logic: Large Expense
    if (transaction.type === TransactionType.EXPENSE && transaction.amount > LARGE_EXPENSE_THRESHOLD) {
      addAlert(`High expense alert! You just spent ${formatCurrency(transaction.amount)} on ${categories.find(c => c.id === transaction.categoryId)?.name}.`, 'warning');
    }

    // Alert Logic: Budget checks
    checkBudgetsAfterTransaction(transaction.categoryId, transaction.amount);
  };

  const addBudget = (budget: Omit<Budget, 'id'>) => {
    const newBudget = { ...budget, id: Math.random().toString(36).substr(2, 9) };
    setBudgets(prev => [...prev, newBudget]);
  };

  const updateBudget = (id: string, amount: number) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, amount } : b));
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const addAlert = (message: string, type: 'warning' | 'error' | 'info') => {
    const newAlert: Alert = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      type,
      date: new Date(),
      read: false
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const checkBudgetsAfterTransaction = (categoryId: string, _amount: number) => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    const budget = budgets.find(b => b.categoryId === categoryId && b.month === currentMonth);
    
    if (budget) {
      const categorySpent = transactions
        .filter(t => t.type === TransactionType.EXPENSE && t.categoryId === categoryId && t.date.startsWith(currentMonth))
        .reduce((sum, t) => sum + t.amount, 0) + _amount;

      const percentage = (categorySpent / budget.amount) * 100;
      const categoryName = categories.find(c => c.id === categoryId)?.name || 'Category';

      if (percentage >= 100) {
        addAlert(`Budget Exceeded! You've spent 100% of your ${categoryName} budget.`, 'error');
      } else if (percentage >= 80) {
        addAlert(`Budget Warning: You've reached 80% of your ${categoryName} budget.`, 'warning');
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Amount', 'Category', 'Payment Method', 'Notes'];
    const rows = transactions.map(t => [
      t.date,
      t.type,
      t.amount,
      categories.find(c => c.id === t.categoryId)?.name,
      t.paymentMethod,
      t.notes
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "wealthsense_transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-0 md:pl-64">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-slate-200 z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">W</div>
          <h1 className="text-xl font-bold text-slate-800">WealthSense</h1>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          <SidebarItem 
            icon={<LayoutDashboardIcon size={20}/>} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={<ListIcon size={20}/>} 
            label="Transactions" 
            active={activeTab === 'transactions'} 
            onClick={() => setActiveTab('transactions')} 
          />
          <SidebarItem 
            icon={<WalletIcon size={20}/>} 
            label="Budgets" 
            active={activeTab === 'budgets'} 
            onClick={() => setActiveTab('budgets')} 
          />
          <SidebarItem 
            icon={<SparklesIcon size={20}/>} 
            label="AI Insights" 
            active={activeTab === 'advisor'} 
            onClick={() => setActiveTab('advisor')} 
          />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={exportToCSV}
            className="w-full flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
          >
            <DownloadIcon size={18}/>
            Export for Looker
          </button>
        </div>
      </aside>

      {/* Header - Mobile & Desktop Top Bar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800 capitalize">
          {activeTab}
        </h2>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors relative">
              <BellIcon size={20} />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
                  {unreadAlertsCount}
                </span>
              )}
            </button>
            <div className="absolute right-0 top-full mt-2 w-80 bg-white shadow-xl border border-slate-200 rounded-xl overflow-hidden hidden group-hover:block z-50">
               <AlertsList alerts={alerts} onMarkAsRead={(id) => setAlerts(prev => prev.map(a => a.id === id ? {...a, read: true} : a))} />
            </div>
          </div>
          <button 
            onClick={() => setShowTransactionModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
          >
            <PlusIcon size={20} />
            <span className="hidden sm:inline">Add Transaction</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="p-4 md:p-8 max-w-6xl mx-auto">
        {activeTab === 'dashboard' && (
          <Dashboard 
            transactions={transactions} 
            budgets={budgets} 
            categories={categories} 
            formatCurrency={formatCurrency}
          />
        )}
        {activeTab === 'transactions' && (
          <TransactionList 
            transactions={transactions} 
            categories={categories} 
            onDelete={deleteTransaction}
            formatCurrency={formatCurrency}
          />
        )}
        {activeTab === 'budgets' && (
          <BudgetManager 
            budgets={budgets} 
            categories={categories} 
            onAddBudget={addBudget} 
            onUpdateBudget={updateBudget}
            onDeleteBudget={deleteBudget}
            transactions={transactions}
            formatCurrency={formatCurrency}
          />
        )}
        {activeTab === 'advisor' && (
          <FinancialAdvisor 
            transactions={transactions} 
            budgets={budgets} 
            categories={categories} 
          />
        )}
      </main>

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-30">
        <MobileNavItem icon={<LayoutDashboardIcon/>} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <MobileNavItem icon={<ListIcon/>} active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} />
        <MobileNavItem icon={<WalletIcon/>} active={activeTab === 'budgets'} onClick={() => setActiveTab('budgets')} />
        <MobileNavItem icon={<SparklesIcon/>} active={activeTab === 'advisor'} onClick={() => setActiveTab('advisor')} />
      </nav>

      {/* Transaction Modal */}
      {showTransactionModal && (
        <TransactionForm 
          categories={categories} 
          onClose={() => setShowTransactionModal(false)} 
          onSubmit={addTransaction}
          onAddCategory={(name) => {
            const newCat: Category = {
              id: Math.random().toString(36).substr(2, 9),
              name,
              icon: '🏷️',
              color: '#94a3b8',
              isCustom: true
            };
            setCategories(prev => [...prev, newCat]);
          }}
        />
      )}
    </div>
  );
};

const SidebarItem: React.FC<{icon: React.ReactNode, label: string, active: boolean, onClick: () => void}> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
      active 
        ? 'bg-indigo-50 text-indigo-700' 
        : 'text-slate-600 hover:bg-slate-50'
    }`}
  >
    <span className={active ? 'text-indigo-600' : 'text-slate-400'}>{icon}</span>
    {label}
  </button>
);

const MobileNavItem: React.FC<{icon: React.ReactNode, active: boolean, onClick: () => void}> = ({ icon, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`p-3 rounded-xl transition-all ${
      active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-400'
    }`}
  >
    {icon}
  </button>
);

export default App;
