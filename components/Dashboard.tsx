
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts';
import { Transaction, Budget, Category, TransactionType } from '../types';
import { TrendingUpIcon, TrendingDownIcon, WalletIcon } from 'lucide-react';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  formatCurrency: (amount: number) => string;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, budgets, categories, formatCurrency }) => {
  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const stats = useMemo(() => {
    const monthTx = transactions.filter(t => t.date.startsWith(currentMonth));
    const income = monthTx.filter(t => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter(t => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions, currentMonth]);

  const categoryPieData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE && t.date.startsWith(currentMonth));
    const data: any[] = [];
    categories.forEach(cat => {
      const amount = expenses.filter(t => t.categoryId === cat.id).reduce((s, t) => s + t.amount, 0);
      if (amount > 0) {
        data.push({ name: cat.name, value: amount, color: cat.color });
      }
    });
    return data;
  }, [transactions, categories, currentMonth]);

  const budgetComparisonData = useMemo(() => {
    const currentBudgets = budgets.filter(b => b.month === currentMonth);
    return currentBudgets.map(b => {
      const category = categories.find(c => c.id === b.categoryId);
      const spent = transactions
        .filter(t => t.type === TransactionType.EXPENSE && t.categoryId === b.categoryId && t.date.startsWith(currentMonth))
        .reduce((s, t) => s + t.amount, 0);
      return {
        name: category?.name || 'Unknown',
        Budget: b.amount,
        Actual: spent
      };
    });
  }, [transactions, budgets, categories, currentMonth]);

  const trendData = useMemo(() => {
    // Last 6 months trend
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      months.push(d.toISOString().slice(0, 7));
    }

    return months.map(m => {
      const monthTx = transactions.filter(t => t.date.startsWith(m));
      const income = monthTx.filter(t => t.type === TransactionType.INCOME).reduce((s, t) => s + t.amount, 0);
      const expense = monthTx.filter(t => t.type === TransactionType.EXPENSE).reduce((s, t) => s + t.amount, 0);
      return { month: m, Income: income, Expense: expense };
    });
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Total Income" 
          amount={stats.income} 
          icon={<TrendingUpIcon className="text-emerald-500"/>} 
          color="emerald" 
          formatCurrency={formatCurrency}
        />
        <StatCard 
          label="Total Expenses" 
          amount={stats.expense} 
          icon={<TrendingDownIcon className="text-rose-500"/>} 
          color="rose" 
          formatCurrency={formatCurrency}
        />
        <StatCard 
          label="Net Balance" 
          amount={stats.balance} 
          icon={<WalletIcon className="text-indigo-500"/>} 
          color="indigo" 
          formatCurrency={formatCurrency}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Spending */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Spending by Category</h3>
          <div className="h-64">
            {categoryPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 italic">No expenses recorded this month</div>
            )}
          </div>
        </div>

        {/* Budget vs Actual */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Budget vs Actual</h3>
          <div className="h-64">
            {budgetComparisonData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetComparisonData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis hide />
                  <Tooltip cursor={{fill: '#f8fafc'}} />
                  <Legend iconType="circle" />
                  <Bar dataKey="Budget" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar dataKey="Actual" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 italic">Set budgets to see comparison</div>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Income vs Expense Trend</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <Tooltip />
              <Area type="monotone" dataKey="Income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
              <Area type="monotone" dataKey="Expense" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{label: string, amount: number, icon: React.ReactNode, color: string, formatCurrency: any}> = ({ label, amount, icon, color, formatCurrency }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{formatCurrency(amount)}</p>
    </div>
    <div className={`p-3 rounded-xl bg-${color}-50`}>
      {icon}
    </div>
  </div>
);

export default Dashboard;
