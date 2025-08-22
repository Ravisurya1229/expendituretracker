import React, { useState } from 'react';
import { 
  PlusCircle, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Search, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownRight 
} from 'lucide-react';

const ExpenseTracker = () => {
  const [expenses, setExpenses] = useState([
    { id: 1, title: 'Grocery Shopping', amount: 85.50, category: 'Food', date: '2024-08-20', type: 'expense' },
    { id: 2, title: 'Salary', amount: 3500.00, category: 'Income', date: '2024-08-20', type: 'income' },
    { id: 3, title: 'Coffee', amount: 4.50, category: 'Food', date: '2024-08-19', type: 'expense' },
    { id: 4, title: 'Gas Station', amount: 45.00, category: 'Transport', date: '2024-08-19', type: 'expense' },
    { id: 5, title: 'Netflix Subscription', amount: 12.99, category: 'Entertainment', date: '2024-08-18', type: 'expense' },
  ]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [newExpense, setNewExpense] = useState({
    title: '',
    amount: '',
    category: 'Food',
    type: 'expense'
  });

  const categories = [
    'Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Income'
  ];

  const addExpense = () => {
    if (newExpense.title && newExpense.amount) {
      const expense = {
        id: Date.now(),
        title: newExpense.title,
        amount: parseFloat(newExpense.amount),
        category: newExpense.category,
        date: new Date().toISOString().split('T')[0],
        type: newExpense.type
      };
      setExpenses([expense, ...expenses]);
      setNewExpense({ title: '', amount: '', category: 'Food', type: 'expense' });
    }
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') addExpense();
  };

  const totalIncome = expenses.filter(exp => exp.type === 'income').reduce((sum, exp) => sum + exp.amount, 0);
  const totalExpenses = expenses.filter(exp => exp.type === 'expense').reduce((sum, exp) => sum + exp.amount, 0);
  const balance = totalIncome - totalExpenses;

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || expense.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category) => {
    const colors = {
      Food: '#ff6b6b',
      Transport: '#4d94ff',
      Entertainment: '#a64dff',
      Shopping: '#ff4da6',
      Bills: '#ff595e',
      Health: '#32d48e',
      Income: '#00c851'
    };
    return colors[category] || '#6b7280';
  };

  return (
    <div 
      className="min-h-screen p-4"
      style={{ background: 'linear-gradient(135deg, #0f172a 0%, #6a0dad 50%, #0f172a 100%)' }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 tracking-tight">
            Expense{' '}
            <span 
              className="text-transparent bg-clip-text"
              style={{ background: 'linear-gradient(45deg, #a64dff, #ff4da6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
            >
              Tracker
            </span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg">
            Take control of your finances with style
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {/* Income Card */}
          <div className="rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white shadow-2xl transform hover:scale-105 transition-all duration-300" style={{ background: 'linear-gradient(135deg, #00c851, #007e33)' }}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8" />
              <ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6 opacity-70" />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <p className="text-green-100 font-medium text-sm sm:text-base">Total Income</p>
              <p className="text-2xl sm:text-3xl font-bold">${totalIncome.toLocaleString()}</p>
            </div>
          </div>

          {/* Expenses Card */}
          <div className="rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white shadow-2xl transform hover:scale-105 transition-all duration-300" style={{ background: 'linear-gradient(135deg, #ff595e, #d50000)' }}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <TrendingDown className="w-6 h-6 sm:w-8 sm:h-8" />
              <ArrowDownRight className="w-5 h-5 sm:w-6 sm:h-6 opacity-70" />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <p className="text-red-100 font-medium text-sm sm:text-base">Total Expenses</p>
              <p className="text-2xl sm:text-3xl font-bold">${totalExpenses.toLocaleString()}</p>
            </div>
          </div>

          {/* Balance Card */}
          <div className="rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white shadow-2xl transform hover:scale-105 transition-all duration-300 sm:col-span-2 lg:col-span-1" style={{ background: balance >= 0 ? 'linear-gradient(135deg, #4d94ff, #002366)' : 'linear-gradient(135deg, #ff6b6b, #b71c1c)' }}>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8" />
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: balance >= 0 ? '#86efac' : '#fca5a5' }} />
            </div>
            <div className="space-y-1 sm:space-y-2">
              <p className="text-blue-100 font-medium text-sm sm:text-base">Balance</p>
              <p className="text-2xl sm:text-3xl font-bold">${balance.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
          {/* Add Transaction Form */}
          <div className="xl:col-span-1">
            <div className="rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-2xl border" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderColor: 'rgba(255, 255, 255, 0.2)' }}>
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-bold text-white">Add Transaction</h2>
                <PlusCircle className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
              </div>

              <div className="space-y-4">
                {/* Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Type</label>
                  <div className="flex rounded-lg bg-slate-800/50 p-1">
                    <button type="button" onClick={() => setNewExpense({ ...newExpense, type: 'expense' })} className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${newExpense.type === 'expense' ? 'bg-red-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Expense</button>
                    <button type="button" onClick={() => setNewExpense({ ...newExpense, type: 'income' })} className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${newExpense.type === 'income' ? 'bg-green-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>Income</button>
                  </div>
                </div>

                {/* Title Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Title</label>
                  <input type="text" value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} onKeyPress={handleKeyPress} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" placeholder="Enter title..." />
                </div>

                {/* Amount Input */}
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Amount</label>
                  <input type="number" step="0.01" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} onKeyPress={handleKeyPress} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" placeholder="0.00" />
                </div>

                {/* Category Select */}
                <div>
                  <label className="block text-sm font-medium text-slate-200 mb-2">Category</label>
                  <select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all">
                    {categories.map(category => (
                      <option key={category} value={category} className="bg-slate-800">{category}</option>
                    ))}
                  </select>
                </div>

                {/* Add Button */}
                <button type="button" onClick={addExpense} className="w-full text-white py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg" style={{ background: 'linear-gradient(45deg, #a64dff, #ff4da6)' }} onMouseEnter={(e) => { e.target.style.background = 'linear-gradient(45deg, #9333ea, #ff1ac6)'; }} onMouseLeave={(e) => { e.target.style.background = 'linear-gradient(45deg, #a64dff, #ff4da6)'; }}>Add Transaction</button>
              </div>
            </div>
          </div>

          {/* Transactions List */}
          <div className="xl:col-span-2">
            <div className="rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-2xl border" style={{ background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', borderColor: 'rgba(255, 255, 255, 0.2)' }}>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 space-y-4 sm:space-y-0">
                <h2 className="text-xl sm:text-2xl font-bold text-white">Recent Transactions</h2>

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input type="text" placeholder="Search..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all w-full sm:w-48" />
                  </div>

                  {/* Category Filter */}
                  <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-4 py-2 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all">
                    <option value="all">All Categories</option>
                    {categories.map(category => <option key={category} value={category}>{category}</option>)}
                  </select>
                </div>
              </div>

              {/* Transactions List */}
              <div className="space-y-3 max-h-96 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#a64dff #334155' }}>
                {filteredExpenses.map((expense) => (
                  <div key={expense.id} className="bg-slate-800/30 rounded-lg sm:rounded-xl p-3 sm:p-4 border border-slate-700/50 hover:bg-slate-800/50 transition-all duration-300 transform hover:scale-[1.02] group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 sm:space-x-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-lg" style={{ backgroundColor: getCategoryColor(expense.category) }}>
                          {expense.category.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-white font-semibold text-base sm:text-lg">{expense.title}</h3>
                          <p className="text-slate-400 text-xs sm:text-sm flex items-center"><Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />{expense.date}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="text-right">
                          <p className={`text-lg sm:text-xl font-bold ${expense.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                            {expense.type === 'income' ? '+' : '-'}${expense.amount.toFixed(2)}
                          </p>
                          <p className="text-slate-400 text-xs sm:text-sm">{expense.category}</p>
                        </div>
                        <button type="button" onClick={() => deleteExpense(expense.id)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all duration-300 p-1 sm:p-2 hover:bg-red-500/20 rounded-lg">
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredExpenses.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-slate-400 text-lg">No transactions found</div>
                    <div className="text-slate-500 text-sm mt-2">Try adjusting your search or filters</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseTracker;
