import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import ExpenseService from '../services/ExpenseService';
import BudgetService from '../services/BudgetService';

const ExpenseContext = createContext(null);

function getMonthKey(month, year) {
  return `${year}-${String(Number(month) + 1).padStart(2, '0')}`;
}

function normalizeExpense(exp) {
  return {
    id: exp.id,
    title: exp.title,
    amount: Number(exp.amount),
    category: exp.category,
    date: exp.date,
    description: exp.description || '',
    createdAt: exp.created_at,
  };
}

export function ExpenseProvider({ children }) {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState({});
  const [dashboardData, setDashboardData] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const userId = user?.id || null;

  const fetchExpenses = useCallback(
    async (filters = {}) => {
      if (!userId) {
        setExpenses([]);
        return { success: true, data: [] };
      }
      const res = await ExpenseService.getExpenses(filters);
      if (res.success && Array.isArray(res.data)) {
        const normalized = res.data.map(normalizeExpense);
        if (Object.keys(filters).length === 0) {
          setExpenses(normalized);
        }
        return { success: true, data: normalized };
      }
      return { success: false, error: res.error, data: [] };
    },
    [userId]
  );

  const fetchBudgetForMonth = useCallback(
    async (monthIndex, year) => {
      if (!userId) return { success: false, amount: 0, hasBudget: false };
      const apiMonth = Number(monthIndex) + 1;
      const apiYear = Number(year);
      const res = await BudgetService.getBudget({ month: apiMonth, year: apiYear });
      if (res.success && res.data) {
        const key = getMonthKey(monthIndex, year);
        if (res.data.has_budget && res.data.budget) {
          const amount = Number(res.data.budget.amount);
          setBudgets((prev) => ({ ...prev, [key]: amount }));
          return { success: true, amount, hasBudget: true };
        }
        setBudgets((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
        return { success: true, amount: 0, hasBudget: false };
      }
      return { success: false, error: res.error, amount: 0, hasBudget: false };
    },
    [userId]
  );

  const fetchDashboardData = useCallback(
    async (monthIndex, year) => {
      if (!userId) {
        setDashboardData(null);
        return null;
      }
      const now = new Date();
      const targetMonth = monthIndex !== undefined ? Number(monthIndex) + 1 : now.getMonth() + 1;
      const targetYear = year !== undefined ? Number(year) : now.getFullYear();

      const res = await BudgetService.getDashboard({
        month: targetMonth,
        year: targetYear,
      });

      if (res.success && res.data) {
        setDashboardData(res.data);
        const key = getMonthKey(targetMonth - 1, targetYear);
        if (res.data.has_budget) {
          setBudgets((prev) => ({
            ...prev,
            [key]: Number(res.data.total_monthly_budget),
          }));
        } else {
          setBudgets((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
        }
        return res.data;
      }
      return null;
    },
    [userId]
  );

  const refreshAll = useCallback(
    async (monthIndex, year) => {
      if (!userId) {
        setExpenses([]);
        setBudgets({});
        setDashboardData(null);
        return;
      }
      setIsLoading(true);
      try {
        const now = new Date();
        const m = monthIndex !== undefined ? monthIndex : now.getMonth();
        const y = year !== undefined ? year : now.getFullYear();
        await Promise.all([fetchExpenses(), fetchDashboardData(m, y)]);
      } finally {
        setIsLoading(false);
      }
    },
    [userId, fetchExpenses, fetchDashboardData]
  );

  useEffect(() => {
    if (!userId) {
      setExpenses([]);
      setBudgets({});
      setDashboardData(null);
      return;
    }
    refreshAll();
  }, [userId, refreshAll]);

  const addExpense = async (expenseInput) => {
    const res = await ExpenseService.addExpense(expenseInput);
    if (!res.success) {
      return { success: false, error: res.error };
    }
    const created = normalizeExpense(res.data.expense);
    const expDate = new Date(`${created.date}T00:00:00`);
    await refreshAll(expDate.getMonth(), expDate.getFullYear());
    return { success: true, expense: created, message: res.message };
  };

  const updateExpense = async (id, updatedFields) => {
    const res = await ExpenseService.updateExpense(id, updatedFields);
    if (!res.success) {
      return { success: false, error: res.error };
    }
    const updated = normalizeExpense(res.data.expense);
    const expDate = new Date(`${updated.date}T00:00:00`);
    await refreshAll(expDate.getMonth(), expDate.getFullYear());
    return { success: true, expense: updated, message: res.message };
  };

  const deleteExpense = async (id) => {
    const res = await ExpenseService.deleteExpense(id);
    if (!res.success) {
      return { success: false, error: res.error };
    }
    await refreshAll();
    return { success: true, message: res.message };
  };

  const getMonthlyBudget = useCallback(
    (monthIndex, year) => {
      const key = getMonthKey(monthIndex, year);
      if (Object.prototype.hasOwnProperty.call(budgets, key)) {
        return Number(budgets[key]);
      }
      return 0;
    },
    [budgets]
  );

  const hasExplicitBudget = useCallback(
    (monthIndex, year) => {
      const key = getMonthKey(monthIndex, year);
      return Object.prototype.hasOwnProperty.call(budgets, key);
    },
    [budgets]
  );

  const setMonthlyBudget = async (monthIndex, year, amount) => {
    const apiMonth = Number(monthIndex) + 1;
    const apiYear = Number(year);
    const exists = hasExplicitBudget(monthIndex, year);

    const res = exists
      ? await BudgetService.updateBudget({ amount, month: apiMonth, year: apiYear })
      : await BudgetService.createBudget({ amount, month: apiMonth, year: apiYear });

    if (!res.success) {
      return { success: false, error: res.error };
    }

    const savedAmount = Number(res.data?.budget?.amount ?? amount);
    const key = getMonthKey(monthIndex, year);
    setBudgets((prev) => ({ ...prev, [key]: savedAmount }));
    await fetchDashboardData(monthIndex, year);
    return { success: true, amount: savedAmount, message: res.message };
  };

  const setAllMonthsBudget = async (year, amount) => {
    const results = [];
    for (let m = 0; m < 12; m += 1) {
      const res = await BudgetService.updateBudget({
        amount,
        month: m + 1,
        year: Number(year),
      });
      results.push(res);
    }
    const failed = results.find((r) => !r.success);
    if (failed) {
      return { success: false, error: failed.error };
    }
    const nextBudgets = {};
    for (let m = 0; m < 12; m += 1) {
      nextBudgets[getMonthKey(m, year)] = Number(amount);
    }
    setBudgets((prev) => ({ ...prev, ...nextBudgets }));
    return { success: true };
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        budgets,
        dashboardData,
        isLoading,
        searchQuery,
        setSearchQuery,
        fetchExpenses,
        fetchBudgetForMonth,
        fetchDashboardData,
        refreshAll,
        addExpense,
        updateExpense,
        deleteExpense,
        getMonthlyBudget,
        hasExplicitBudget,
        setMonthlyBudget,
        setAllMonthsBudget,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within ExpenseProvider');
  }
  return ctx;
}
