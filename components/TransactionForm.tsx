
import React, { useState } from 'react';
import { XIcon, PlusIcon } from 'lucide-react';
import { Category, TransactionType, PaymentMethod } from '../types';
import { PAYMENT_METHODS } from '../constants';

interface TransactionFormProps {
  categories: Category[];
  onClose: () => void;
  onSubmit: (data: any) => void;
  onAddCategory: (name: string) => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ categories, onClose, onSubmit, onAddCategory }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    type: TransactionType.EXPENSE,
    amount: '',
    categoryId: categories[0]?.id || '',
    paymentMethod: PaymentMethod.UPI,
    notes: ''
  });
  const [newCatName, setNewCatName] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.categoryId) return;
    
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount)
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <h3 className="text-xl font-bold text-slate-800">New Transaction</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
            <XIcon size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Type Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: TransactionType.EXPENSE }))}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                formData.type === TransactionType.EXPENSE 
                  ? 'bg-white text-rose-600 shadow-sm' 
                  : 'text-slate-500'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, type: TransactionType.INCOME }))}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${
                formData.type === TransactionType.INCOME 
                  ? 'bg-white text-emerald-600 shadow-sm' 
                  : 'text-slate-500'
              }`}
            >
              Income
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Date</label>
              <input 
                type="date"
                required
                className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={formData.date}
                onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium">₹</span>
                <input 
                  type="number"
                  required
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={formData.amount}
                  onChange={e => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">Category</label>
              <button 
                type="button" 
                onClick={() => setShowAddCat(!showAddCat)}
                className="text-xs text-indigo-600 font-medium hover:underline"
              >
                + Add New
              </button>
            </div>
            {showAddCat && (
              <div className="flex gap-2 mb-2 animate-in slide-in-from-top-2">
                <input 
                  type="text"
                  placeholder="Category Name"
                  className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={() => {
                    if (newCatName) {
                      onAddCategory(newCatName);
                      setNewCatName('');
                      setShowAddCat(false);
                    }
                  }}
                  className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium"
                >
                  Save
                </button>
              </div>
            )}
            <select 
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
              value={formData.categoryId}
              onChange={e => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Payment Method</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PAYMENT_METHODS.map(method => (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, paymentMethod: method.value }))}
                  className={`py-2 px-1 text-[10px] sm:text-xs font-bold rounded-lg border transition-all ${
                    formData.paymentMethod === method.value 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                      : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Notes (Optional)</label>
            <textarea 
              rows={2}
              className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
              placeholder="What was this for?"
              value={formData.notes}
              onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold text-lg hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98]"
          >
            Save Transaction
          </button>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
