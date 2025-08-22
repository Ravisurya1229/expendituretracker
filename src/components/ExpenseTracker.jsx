import React, { useEffect, useMemo, useState } from "react";
import {
  PlusCircle, DollarSign, TrendingUp, TrendingDown, Calendar, Search,
  Trash2, ArrowUpRight, ArrowDownRight, Filter
} from "lucide-react";
import { formatCurrency, idGen } from "../utils/format";
import { BarCard, LineCard, PieCard } from "./ChartCard";

const defaultSeed = [
  { id: 1, title: "Grocery Shopping", amount: 85.5, category: "Food", date: "2024-08-20", type: "expense" },
  { id: 2, title: "Salary", amount: 3500.0, category: "Income", date: "2024-08-20", type: "income" },
  { id: 3, title: "Coffee", amount: 4.5, category: "Food", date: "2024-08-19", type: "expense" },
  { id: 4, title: "Gas Station", amount: 45.0, category: "Transport", date: "2024-08-19", type: "expense" },
  { id: 5, title: "Netflix Subscription", amount: 12.99, category: "Entertainment", date: "2024-08-18", type: "expense" }
];

const categories = ["Food","Transport","Entertainment","Shopping","Bills","Health","Income"];

const categoryColors = {
  Food: "#ff6b6b",
  Transport: "#4d94ff",
  Entertainment: "#a64dff",
  Shopping: "#ff4da6",
  Bills: "#ff595e",
  Health: "#32d48e",
  Income: "#00c851"
};

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState(() => {
    try {
      const cached = localStorage.getItem("expenses:v1");
      return cached ? JSON.parse(cached) : defaultSeed;
    } catch {
      return defaultSeed;
    }
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [newExpense, setNewExpense] = useState({
    title: "", amount: "", category: "Food", type: "expense"
  });

  // persist
  useEffect(() => {
    localStorage.setItem("expenses:v1", JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = () => {
    const title = newExpense.title.trim();
    const amount = parseFloat(newExpense.amount);
    if (!title || !Number.isFinite(amount) || amount <= 0) return;

    const item = {
      id: idGen(),
      title,
      amount,
      category: newExpense.category,
      date: new Date().toISOString().split("T")[0],
      type: newExpense.type
    };
    setExpenses((prev) => [item, ...prev]);
    setNewExpense({ title: "", amount: "", category: "Food", type: "expense" });
  };

  const deleteExpense = (id) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  const onEnter = (e, action) => { if (e.key === "Enter") action(); };

  // derived
  const sortedExpenses = useMemo(
    () => [...expenses].sort((a,b) => (b.date + b.id).localeCompare(a.date + a.id)),
    [expenses]
  );

  const filteredExpenses = useMemo(() =>
    sortedExpenses.filter((exp) => {
      const s = exp.title.toLowerCase().includes(searchTerm.toLowerCase());
      const c = filterCategory === "all" || exp.category === filterCategory;
      const t = filterType === "all" || exp.type === filterType;
      const f = !dateFrom || exp.date >= dateFrom;
      const to = !dateTo || exp.date <= dateTo;
      return s && c && t && f && to;
    }), [sortedExpenses, searchTerm, filterCategory, filterType, dateFrom, dateTo]
  );

  const totals = useMemo(() => {
    const income = expenses.filter(e => e.type==="income").reduce((s,e)=>s+e.amount,0);
    const spend  = expenses.filter(e => e.type==="expense").reduce((s,e)=>s+e.amount,0);
    return { totalIncome: income, totalExpenses: spend, balance: income - spend };
  }, [expenses]);

  const getCategoryColor = (category) => categoryColors[category] || "#6b7280";

  // insights data
  const byCategory = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      const k = e.category;
      const val = e.type === "expense" ? e.amount : 0;
      map[k] = (map[k] || 0) + val;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [expenses]);

  const byMonth = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      const key = e.date.slice(0,7); // YYYY-MM
      const sign = e.type === "income" ? 1 : -1;
      map[key] = (map[key] || 0) + sign * e.amount;
    });
    return Object.entries(map)
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([label, value]) => ({ label, value: +value.toFixed(2) }));
  }, [expenses]);

  const balanceTrend = useMemo(() => {
    // cumulative daily balance
    const days = [...new Set(expenses.map(e => e.date))].sort();
    let running = 0;
    return days.map(d => {
      expenses.filter(e=>e.date===d).forEach(e => running += (e.type==="income" ? e.amount : -e.amount));
      return { label: d.slice(5), value: +running.toFixed(2) };
    });
  }, [expenses]);

  return (
    <div>
      {/* Hero header */}
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">
          Expense <span className="text-transparent bg-clip-text"
            style={{ background: "linear-gradient(45deg, #a64dff, #ff4da6)",
                     WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Tracker</span>
        </h1>
        <p className="text-slate-500 dark:text-slate-300">Take control of your finances with style</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
        <div className="rounded-2xl p-6 text-white shadow-soft transform hover:scale-105 transition-all"
             style={{ background: "linear-gradient(135deg, #00c851, #007e33)" }}>
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="w-7 h-7" /><ArrowUpRight className="w-6 h-6 opacity-70" />
          </div>
          <p className="text-green-100 text-sm">Total Income</p>
          <p className="text-3xl font-bold">{formatCurrency(totals.totalIncome)}</p>
        </div>

        <div className="rounded-2xl p-6 text-white shadow-soft transform hover:scale-105 transition-all"
             style={{ background: "linear-gradient(135deg, #ff595e, #d50000)" }}>
          <div className="flex items-center justify-between mb-4">
            <TrendingDown className="w-7 h-7" /><ArrowDownRight className="w-6 h-6 opacity-70" />
          </div>
          <p className="text-red-100 text-sm">Total Expenses</p>
          <p className="text-3xl font-bold">{formatCurrency(totals.totalExpenses)}</p>
        </div>

        <div className="rounded-2xl p-6 text-white shadow-soft transform hover:scale-105 transition-all"
          style={{ background: totals.balance >= 0
            ? "linear-gradient(135deg, #4d94ff, #002366)"
            : "linear-gradient(135deg, #ff6b6b, #b71c1c)" }}>
          <div className="flex items-center justify-between mb-4">
            <DollarSign className="w-7 h-7" />
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: totals.balance >= 0 ? "#86efac" : "#fca5a5" }}/>
          </div>
          <p className="text-blue-100 text-sm">Balance</p>
          <p className="text-3xl font-bold">{formatCurrency(totals.balance)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
        {/* Add Transaction */}
        <div className="xl:col-span-1">
          <div className="rounded-2xl p-6 shadow-soft border bg-white/70 dark:bg-slate-900/70 backdrop-blur border-white/20 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Add Transaction</h2>
              <PlusCircle className="w-7 h-7 text-brand-500" />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Type</label>
                <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                  <button type="button"
                    onClick={() => setNewExpense({ ...newExpense, type: "expense" })}
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                      newExpense.type==="expense" ? "bg-red-500 text-white shadow-lg" : "text-slate-600 dark:text-slate-300 hover:text-white hover:bg-slate-700/30"}`}>
                    Expense
                  </button>
                  <button type="button"
                    onClick={() => setNewExpense({ ...newExpense, type: "income" })}
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                      newExpense.type==="income" ? "bg-green-500 text-white shadow-lg" : "text-slate-600 dark:text-slate-300 hover:text-white hover:bg-slate-700/30"}`}>
                    Income
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Title</label>
                <input
                  type="text"
                  value={newExpense.title}
                  onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })}
                  onKeyDown={(e) => onEnter(e, addExpense)}
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  placeholder="e.g., Grocery"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Amount</label>
                <input
                  type="number" step="0.01" min="0" inputMode="decimal"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                  onKeyDown={(e) => onEnter(e, addExpense)}
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Category</label>
                <select
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <button
                type="button"
                onClick={addExpense}
                className="w-full text-white py-3 rounded-lg font-semibold transition-all transform hover:scale-[1.02] shadow-lg bg-gradient-to-r from-[#a64dff] to-[#ff4da6] hover:from-[#9333ea] hover:to-[#ff1ac6]"
              >
                Add Transaction
              </button>
            </div>
          </div>
        </div>

        {/* Transactions + Filters */}
        <div className="xl:col-span-2">
          <div className="rounded-2xl p-6 shadow-soft border bg-white/70 dark:bg-slate-900/70 backdrop-blur border-white/20 dark:border-slate-700/50">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Recent Transactions</h2>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
                <div className="relative w-full sm:w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    type="text" placeholder="Search..." value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  />
                </div>

                <div className="relative">
                  <Filter className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <option value="all">All Types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>

                <input type="date" value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  aria-label="From date"
                />
                <input type="date" value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  aria-label="To date"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredExpenses.map((expense) => (
                <div key={expense.id}
                  className="bg-slate-100/70 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200/60 dark:border-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all transform hover:scale-[1.01] group">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-lg"
                        style={{ backgroundColor: getCategoryColor(expense.category) }}
                        aria-label={`${expense.category} icon`}
                      >
                        {expense.category.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-slate-900 dark:text-white font-semibold">{expense.title}</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm flex items-center">
                          <Calendar className="w-4 h-4 mr-1" /> {expense.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className={`text-xl font-bold ${expense.type==="income" ? "text-green-500" : "text-red-400"}`}>
                          {expense.type==="income" ? "+" : "-"}{formatCurrency(expense.amount)}
                        </p>
                        <p className="text-slate-400 text-xs">{expense.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteExpense(expense.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all p-2 hover:bg-red-500/20 rounded-lg"
                        aria-label="Delete transaction"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredExpenses.length === 0 && (
                <div className="rounded-2xl border border-dashed p-10 text-center text-slate-500">
                  <p>No transactions found</p>
                  <p className="text-sm mt-1">Try adjusting your search or filters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <BarCard title="Monthly Cashflow" data={byMonth} />
        <PieCard title="Spending by Category" data={byCategory}
                 colors={Object.values(categoryColors)} />
        <LineCard title="Balance Trend" data={balanceTrend} />
      </div>
    </div>
  );
}
