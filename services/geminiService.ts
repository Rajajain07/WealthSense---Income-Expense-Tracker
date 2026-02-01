
import { GoogleGenAI } from "@google/genai";
import { Transaction, Budget, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFinancialAdvice = async (
  transactions: Transaction[],
  budgets: Budget[],
  categories: Category[]
) => {
  const model = "gemini-3-flash-preview";
  
  const summaryData = {
    totalIncome: transactions.filter(t => t.type === 'INCOME').reduce((acc, curr) => acc + curr.amount, 0),
    totalExpenses: transactions.filter(t => t.type === 'EXPENSE').reduce((acc, curr) => acc + curr.amount, 0),
    recentTransactions: transactions.slice(-5).map(t => ({
      amount: t.amount,
      type: t.type,
      category: categories.find(c => c.id === t.categoryId)?.name,
      date: t.date
    })),
    budgets: budgets.map(b => ({
      category: categories.find(c => c.id === b.categoryId)?.name,
      limit: b.amount,
      spent: transactions
        .filter(t => t.type === 'EXPENSE' && t.categoryId === b.categoryId)
        .reduce((acc, curr) => acc + curr.amount, 0)
    }))
  };

  const prompt = `
    Act as a professional financial advisor. Analyze the following user financial data:
    ${JSON.stringify(summaryData)}
    
    Provide 3 concise, actionable insights to help the user save more or manage their money better. 
    Keep it friendly and encouraging. Focus on categories where they are close to or over budget.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I couldn't analyze your data right now, but keeping track of your expenses is a great first step!";
  }
};
