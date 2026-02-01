
import { Category, PaymentMethod } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Food', icon: '🍔', color: '#ef4444', isCustom: false },
  { id: '2', name: 'Rent', icon: '🏠', color: '#3b82f6', isCustom: false },
  { id: '3', name: 'Travel', icon: '✈️', color: '#f59e0b', isCustom: false },
  { id: '4', name: 'Utilities', icon: '💡', color: '#10b981', isCustom: false },
  { id: '5', name: 'Entertainment', icon: '🎬', color: '#8b5cf6', isCustom: false },
  { id: '6', name: 'Healthcare', icon: '🏥', color: '#ec4899', isCustom: false },
  { id: '7', name: 'Savings', icon: '💰', color: '#6366f1', isCustom: false },
  { id: '8', name: 'Income', icon: '💵', color: '#22c55e', isCustom: false },
];

export const PAYMENT_METHODS = [
  { value: PaymentMethod.CASH, label: 'Cash' },
  { value: PaymentMethod.CARD, label: 'Card' },
  { value: PaymentMethod.UPI, label: 'UPI' },
  { value: PaymentMethod.BANK_TRANSFER, label: 'Bank Transfer' },
];

export const LARGE_EXPENSE_THRESHOLD = 5000; // Define threshold for alerts
