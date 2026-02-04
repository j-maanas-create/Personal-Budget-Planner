import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const FinancialPlanner = () => {
  const [step, setStep] = useState(1);
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [currentMonth, setCurrentMonth] = useState('');
  const [theme, setTheme] = useState('blue'); // Theme state
  
  // Fixed Expenses
  const [emergencyFund, setEmergencyFund] = useState('');
  const [debtPayments, setDebtPayments] = useState('');
  const [customFixed, setCustomFixed] = useState([]);
  const [newFixedName, setNewFixedName] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState('');
  
  // Budget Allocations
  const [savings, setSavings] = useState('');
  const [healthFitness, setHealthFitness] = useState('');
  const [subscriptions, setSubscriptions] = useState('');
  const [shopping, setShopping] = useState('');
  const [others, setOthers] = useState('');
  
  // Essentials with subcategories
  const [rent, setRent] = useState('');
  const [groceries, setGroceries] = useState('');
  const [transport, setTransport] = useState('');
  const [utilities, setUtilities] = useState('');
  const [customEssentials, setCustomEssentials] = useState([]);
  const [newEssentialName, setNewEssentialName] = useState('');
  const [newEssentialAmount, setNewEssentialAmount] = useState('');
  
  // Custom categories
  const [customCategories, setCustomCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryAmount, setNewCategoryAmount] = useState('');
  
  // Saved budgets
  const [savedBudgets, setSavedBudgets] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load saved budgets from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('financialPlannerBudgets');
    if (saved) {
      setSavedBudgets(JSON.parse(saved));
    }
  }, []);

  // Calculate totals
  const getTotalFixed = () => {
    const emergency = parseFloat(emergencyFund) || 0;
    const debt = parseFloat(debtPayments) || 0;
    const customSum = customFixed.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    return emergency + debt + customSum;
  };

  const getRemainingAfterFixed = () => {
    const income = parseFloat(monthlyIncome) || 0;
    return income - getTotalFixed();
  };

  const getTotalEssentials = () => {
    const rentAmt = parseFloat(rent) || 0;
    const groceriesAmt = parseFloat(groceries) || 0;
    const transportAmt = parseFloat(transport) || 0;
    const utilitiesAmt = parseFloat(utilities) || 0;
    const customSum = customEssentials.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    return rentAmt + groceriesAmt + transportAmt + utilitiesAmt + customSum;
  };

  const getTotalAllocated = () => {
    const savingsAmt = parseFloat(savings) || 0;
    const healthAmt = parseFloat(healthFitness) || 0;
    const subsAmt = parseFloat(subscriptions) || 0;
    const shoppingAmt = parseFloat(shopping) || 0;
    const othersAmt = parseFloat(others) || 0;
    const essentialsAmt = getTotalEssentials();
    const customSum = customCategories.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    return savingsAmt + healthAmt + subsAmt + shoppingAmt + othersAmt + essentialsAmt + customSum;
  };

  const getRemainingBudget = () => {
    return getRemainingAfterFixed() - getTotalAllocated();
  };

  // Add custom items
  const addCustomFixed = () => {
    if (newFixedName && newFixedAmount) {
      setCustomFixed([...customFixed, { name: newFixedName, amount: newFixedAmount }]);
      setNewFixedName('');
      setNewFixedAmount('');
    }
  };

  const addCustomEssential = () => {
    if (newEssentialName && newEssentialAmount) {
      setCustomEssentials([...customEssentials, { name: newEssentialName, amount: newEssentialAmount }]);
      setNewEssentialName('');
      setNewEssentialAmount('');
    }
  };

  const addCustomCategory = () => {
    if (newCategoryName && newCategoryAmount) {
      setCustomCategories([...customCategories, { name: newCategoryName, amount: newCategoryAmount }]);
      setNewCategoryName('');
      setNewCategoryAmount('');
    }
  };

  // Save budget
  const saveBudget = () => {
    if (!currentMonth) {
      alert('Please enter a month/year for this budget');
      return;
    }

    const budget = {
      month: currentMonth,
      income: parseFloat(monthlyIncome),
      fixed: {
        emergencyFund: parseFloat(emergencyFund) || 0,
        debtPayments: parseFloat(debtPayments) || 0,
        custom: customFixed
      },
      allocations: {
        savings: parseFloat(savings) || 0,
        healthFitness: parseFloat(healthFitness) || 0,
        subscriptions: parseFloat(subscriptions) || 0,
        shopping: parseFloat(shopping) || 0,
        others: parseFloat(others) || 0,
        essentials: {
          rent: parseFloat(rent) || 0,
          groceries: parseFloat(groceries) || 0,
          transport: parseFloat(transport) || 0,
          utilities: parseFloat(utilities) || 0,
          custom: customEssentials
        },
        customCategories: customCategories
      },
      timestamp: new Date().toISOString()
    };

    const updated = [...savedBudgets, budget];
    setSavedBudgets(updated);
    localStorage.setItem('financialPlannerBudgets', JSON.stringify(updated));
    alert(`Budget saved for ${currentMonth}!`);
  };

  // Get suggestions based on past budgets
  const getSuggestions = () => {
    if (savedBudgets.length === 0) return [];
    
    const suggestions = [];
    const avgIncome = savedBudgets.reduce((sum, b) => sum + b.income, 0) / savedBudgets.length;
    const currentIncome = parseFloat(monthlyIncome) || 0;
    
    // Savings rate analysis
    const avgSavingsRate = savedBudgets.reduce((sum, b) => {
      const totalSavings = b.allocations.savings + b.fixed.emergencyFund;
      return sum + (totalSavings / b.income);
    }, 0) / savedBudgets.length;
    
    const currentSavingsRate = ((parseFloat(savings) || 0) + (parseFloat(emergencyFund) || 0)) / currentIncome;
    
    if (currentSavingsRate < 0.2) {
      suggestions.push({
        type: 'warning',
        message: 'Your savings rate is below 20%. Financial experts recommend saving at least 20% of your income.'
      });
    }
    
    if (currentSavingsRate < avgSavingsRate - 0.05) {
      suggestions.push({
        type: 'info',
        message: `Your savings rate (${(currentSavingsRate * 100).toFixed(1)}%) is lower than your average (${(avgSavingsRate * 100).toFixed(1)}%). Consider increasing savings.`
      });
    }
    
    // Essential spending analysis
    const avgEssentialsRate = savedBudgets.reduce((sum, b) => {
      const totalEss = b.allocations.essentials.rent + b.allocations.essentials.groceries + 
                      b.allocations.essentials.transport + b.allocations.essentials.utilities +
                      b.allocations.essentials.custom.reduce((s, i) => s + parseFloat(i.amount), 0);
      return sum + (totalEss / b.income);
    }, 0) / savedBudgets.length;
    
    const currentEssentialsRate = getTotalEssentials() / currentIncome;
    
    if (currentEssentialsRate > 0.5) {
      suggestions.push({
        type: 'warning',
        message: 'Your essential expenses exceed 50% of income. This limits financial flexibility.'
      });
    }
    
    // Debt analysis
    const avgDebtRate = savedBudgets.reduce((sum, b) => sum + (b.fixed.debtPayments / b.income), 0) / savedBudgets.length;
    const currentDebtRate = (parseFloat(debtPayments) || 0) / currentIncome;
    
    if (currentDebtRate > 0.3) {
      suggestions.push({
        type: 'warning',
        message: 'Debt payments exceed 30% of income. Consider debt consolidation or refinancing.'
      });
    }
    
    return suggestions;
  };

  // Prepare data for charts
  const getPieData = () => {
    const data = [];
    
    // Fixed Expenses
    if (parseFloat(emergencyFund)) data.push({ name: 'Emergency Fund', value: parseFloat(emergencyFund) });
    if (parseFloat(debtPayments)) data.push({ name: 'Debt Payments', value: parseFloat(debtPayments) });
    customFixed.forEach(item => {
      if (parseFloat(item.amount)) data.push({ name: item.name, value: parseFloat(item.amount) });
    });
    
    // Budget Allocations
    if (parseFloat(savings)) data.push({ name: 'Savings', value: parseFloat(savings) });
    if (parseFloat(healthFitness)) data.push({ name: 'Health & Fitness', value: parseFloat(healthFitness) });
    if (parseFloat(subscriptions)) data.push({ name: 'Subscriptions', value: parseFloat(subscriptions) });
    if (parseFloat(shopping)) data.push({ name: 'Shopping', value: parseFloat(shopping) });
    if (parseFloat(others)) data.push({ name: 'Others', value: parseFloat(others) });
    if (getTotalEssentials()) data.push({ name: 'Essentials', value: getTotalEssentials() });
    
    customCategories.forEach(cat => {
      if (parseFloat(cat.amount)) data.push({ name: cat.name, value: parseFloat(cat.amount) });
    });
    
    return data;
  };

  const getComparisonData = () => {
    if (savedBudgets.length === 0) return [];
    
    const categories = ['Savings', 'Health & Fitness', 'Subscriptions', 'Shopping', 'Essentials'];
    return categories.map(cat => {
      const avgPast = savedBudgets.reduce((sum, b) => {
        switch(cat) {
          case 'Savings': return sum + b.allocations.savings;
          case 'Health & Fitness': return sum + b.allocations.healthFitness;
          case 'Subscriptions': return sum + b.allocations.subscriptions;
          case 'Shopping': return sum + b.allocations.shopping;
          case 'Essentials': 
            return sum + b.allocations.essentials.rent + b.allocations.essentials.groceries + 
                   b.allocations.essentials.transport + b.allocations.essentials.utilities +
                   b.allocations.essentials.custom.reduce((s, i) => s + parseFloat(i.amount), 0);
          default: return sum;
        }
      }, 0) / savedBudgets.length;
      
      let current = 0;
      switch(cat) {
        case 'Savings': current = parseFloat(savings) || 0; break;
        case 'Health & Fitness': current = parseFloat(healthFitness) || 0; break;
        case 'Subscriptions': current = parseFloat(subscriptions) || 0; break;
        case 'Shopping': current = parseFloat(shopping) || 0; break;
        case 'Essentials': current = getTotalEssentials(); break;
      }
      
      return {
        category: cat,
        'Past Average': Math.round(avgPast),
        'Current Plan': Math.round(current)
      };
    });
  };

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16'];

  // Theme configurations
  const themes = {
    blue: {
      gradient: 'from-blue-50 to-indigo-100',
      primary: 'blue',
      primaryBg: 'bg-blue-600',
      primaryHover: 'hover:bg-blue-700',
      primaryText: 'text-blue-600',
      primaryBorder: 'border-blue-500',
      accentBg: 'bg-blue-50',
      accentBorder: 'border-blue-300'
    },
    green: {
      gradient: 'from-green-50 to-emerald-100',
      primary: 'green',
      primaryBg: 'bg-green-600',
      primaryHover: 'hover:bg-green-700',
      primaryText: 'text-green-600',
      primaryBorder: 'border-green-500',
      accentBg: 'bg-green-50',
      accentBorder: 'border-green-300'
    },
    purple: {
      gradient: 'from-purple-50 to-violet-100',
      primary: 'purple',
      primaryBg: 'bg-purple-600',
      primaryHover: 'hover:bg-purple-700',
      primaryText: 'text-purple-600',
      primaryBorder: 'border-purple-500',
      accentBg: 'bg-purple-50',
      accentBorder: 'border-purple-300'
    },
    rose: {
      gradient: 'from-rose-50 to-pink-100',
      primary: 'rose',
      primaryBg: 'bg-rose-600',
      primaryHover: 'hover:bg-rose-700',
      primaryText: 'text-rose-600',
      primaryBorder: 'border-rose-500',
      accentBg: 'bg-rose-50',
      accentBorder: 'border-rose-300'
    },
    orange: {
      gradient: 'from-orange-50 to-amber-100',
      primary: 'orange',
      primaryBg: 'bg-orange-600',
      primaryHover: 'hover:bg-orange-700',
      primaryText: 'text-orange-600',
      primaryBorder: 'border-orange-500',
      accentBg: 'bg-orange-50',
      accentBorder: 'border-orange-300'
    },
    slate: {
      gradient: 'from-slate-50 to-gray-100',
      primary: 'slate',
      primaryBg: 'bg-slate-600',
      primaryHover: 'hover:bg-slate-700',
      primaryText: 'text-slate-600',
      primaryBorder: 'border-slate-500',
      accentBg: 'bg-slate-50',
      accentBorder: 'border-slate-300'
    }
  };

  const currentTheme = themes[theme];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${currentTheme.gradient} p-8`}>
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">💰 Personal Financial Planner</h1>
              <p className="text-gray-600">Plan your monthly budget wisely</p>
            </div>
            
            {/* Theme Selector */}
            <div className="flex flex-col items-end">
              <label className="text-sm font-semibold text-gray-600 mb-2">Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none font-medium"
              >
                <option value="blue">🔵 Blue</option>
                <option value="green">🟢 Green</option>
                <option value="purple">🟣 Purple</option>
                <option value="rose">🌸 Rose</option>
                <option value="orange">🟠 Orange</option>
                <option value="slate">⚫ Slate</option>
              </select>
            </div>
          </div>

          {/* Step 1: Monthly Income */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  What is your monthly income?
                </label>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  className={`w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:${currentTheme.primaryBorder} focus:outline-none text-lg`}
                  placeholder="Enter your monthly income"
                />
              </div>
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  Month/Year (e.g., January 2026)
                </label>
                <input
                  type="text"
                  value={currentMonth}
                  onChange={(e) => setCurrentMonth(e.target.value)}
                  className={`w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:${currentTheme.primaryBorder} focus:outline-none text-lg`}
                  placeholder="January 2026"
                />
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!monthlyIncome || !currentMonth}
                className={`w-full ${currentTheme.primaryBg} text-white py-3 rounded-lg font-semibold text-lg ${currentTheme.primaryHover} disabled:bg-gray-400 disabled:cursor-not-allowed transition`}
              >
                Next: Fixed Expenses →
              </button>
            </div>
          )}

          {/* Step 2: Fixed Expenses */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Fixed Expenses</h2>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Monthly Income</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(parseFloat(monthlyIncome))}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Emergency Fund</label>
                  <input
                    type="number"
                    value={emergencyFund}
                    onChange={(e) => setEmergencyFund(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Debt Payments</label>
                  <input
                    type="number"
                    value={debtPayments}
                    onChange={(e) => setDebtPayments(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
              </div>

              {/* Custom Fixed Expenses */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <h3 className="font-semibold text-gray-700 mb-3">Add Other Fixed Expenses</h3>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <input
                    type="text"
                    value={newFixedName}
                    onChange={(e) => setNewFixedName(e.target.value)}
                    className="col-span-2 px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="Expense name"
                  />
                  <input
                    type="number"
                    value={newFixedAmount}
                    onChange={(e) => setNewFixedAmount(e.target.value)}
                    className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="Amount"
                  />
                </div>
                <button
                  onClick={addCustomFixed}
                  className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                >
                  + Add Fixed Expense
                </button>
                {customFixed.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {customFixed.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-700">{formatCurrency(parseFloat(item.amount))}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={`${currentTheme.accentBg} p-4 rounded-lg`}>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Total Fixed Expenses:</span>
                  <span className={`text-xl font-bold ${currentTheme.primaryText}`}>{formatCurrency(getTotalFixed())}</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-semibold text-gray-700">Remaining for Budget:</span>
                  <span className="text-xl font-bold text-green-600">{formatCurrency(getRemainingAfterFixed())}</span>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
                >
                  ← Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className={`flex-1 ${currentTheme.primaryBg} text-white py-3 rounded-lg font-semibold ${currentTheme.primaryHover} transition`}
                >
                  Next: Budget Allocation →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Budget Allocation */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Budget Allocation</h2>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Available to Allocate</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(getRemainingAfterFixed())}</p>
                </div>
              </div>

              <div className={`p-4 rounded-lg ${getRemainingBudget() < 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Allocated:</span>
                  <span className="text-lg font-bold">{formatCurrency(getTotalAllocated())}</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="font-semibold text-gray-700">Remaining:</span>
                  <span className={`text-xl font-bold ${getRemainingBudget() < 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {formatCurrency(getRemainingBudget())}
                  </span>
                </div>
                {getRemainingBudget() < 0 && (
                  <p className="text-red-600 text-sm mt-2">⚠️ You've exceeded your available budget!</p>
                )}
              </div>

              {/* Main Categories */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Savings</label>
                  <input
                    type="number"
                    value={savings}
                    onChange={(e) => setSavings(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Health & Fitness</label>
                  <input
                    type="number"
                    value={healthFitness}
                    onChange={(e) => setHealthFitness(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Subscriptions</label>
                  <input
                    type="number"
                    value={subscriptions}
                    onChange={(e) => setSubscriptions(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Shopping</label>
                  <input
                    type="number"
                    value={shopping}
                    onChange={(e) => setShopping(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Others</label>
                  <input
                    type="number"
                    value={others}
                    onChange={(e) => setOthers(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="₹0"
                  />
                </div>
              </div>

              {/* Essentials with Subcategories */}
              <div className="border-2 border-indigo-300 rounded-lg p-4 bg-indigo-50">
                <h3 className="font-bold text-gray-800 mb-3 text-lg">Essentials</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Rent</label>
                    <input
                      type="number"
                      value={rent}
                      onChange={(e) => setRent(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="₹0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Groceries</label>
                    <input
                      type="number"
                      value={groceries}
                      onChange={(e) => setGroceries(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="₹0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Transport</label>
                    <input
                      type="number"
                      value={transport}
                      onChange={(e) => setTransport(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="₹0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Utilities</label>
                    <input
                      type="number"
                      value={utilities}
                      onChange={(e) => setUtilities(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="₹0"
                    />
                  </div>
                </div>

                {/* Custom Essentials */}
                <div className="mt-4">
                  <h4 className="font-semibold text-gray-700 mb-2">Add Other Essentials</h4>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <input
                      type="text"
                      value={newEssentialName}
                      onChange={(e) => setNewEssentialName(e.target.value)}
                      className="col-span-2 px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="Essential name"
                    />
                    <input
                      type="number"
                      value={newEssentialAmount}
                      onChange={(e) => setNewEssentialAmount(e.target.value)}
                      className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      placeholder="Amount"
                    />
                  </div>
                  <button
                    onClick={addCustomEssential}
                    className="w-full bg-indigo-200 text-indigo-800 py-2 rounded-lg font-medium hover:bg-indigo-300 transition"
                  >
                    + Add Essential
                  </button>
                  {customEssentials.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {customEssentials.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-white px-3 py-2 rounded">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-gray-700">{formatCurrency(parseFloat(item.amount))}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t-2 border-indigo-300">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-800">Total Essentials:</span>
                    <span className="text-lg font-bold text-indigo-600">{formatCurrency(getTotalEssentials())}</span>
                  </div>
                </div>
              </div>

              {/* Custom Categories */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <h3 className="font-semibold text-gray-700 mb-3">Add Custom Categories</h3>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="col-span-2 px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="Category name"
                  />
                  <input
                    type="number"
                    value={newCategoryAmount}
                    onChange={(e) => setNewCategoryAmount(e.target.value)}
                    className="px-3 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="Amount"
                  />
                </div>
                <button
                  onClick={addCustomCategory}
                  className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                >
                  + Add Category
                </button>
                {customCategories.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {customCategories.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-700">{formatCurrency(parseFloat(item.amount))}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pie Chart */}
              {getTotalAllocated() > 0 && (
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="font-bold text-gray-800 mb-4 text-center">Complete Budget Breakdown (Fixed + Allocations)</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={getPieData()}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {getPieData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-400 transition"
                >
                  ← Back
                </button>
                <button
                  onClick={saveBudget}
                  disabled={getRemainingBudget() < 0}
                  className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  💾 Save Budget
                </button>
              </div>

              {savedBudgets.length > 0 && (
                <div className="flex gap-4">
                  <button
                    onClick={() => setShowComparison(!showComparison)}
                    className={`flex-1 ${currentTheme.primaryBg} text-white py-3 rounded-lg font-semibold ${currentTheme.primaryHover} transition`}
                  >
                    📊 Compare with Past Months
                  </button>
                  <button
                    onClick={() => setShowSuggestions(!showSuggestions)}
                    className="flex-1 bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition"
                  >
                    💡 Get Suggestions
                  </button>
                </div>
              )}

              {/* Comparison Chart */}
              {showComparison && savedBudgets.length > 0 && (
                <div className={`${currentTheme.accentBg} p-6 rounded-lg border-2 ${currentTheme.accentBorder}`}>
                  <h3 className="font-bold text-gray-800 mb-4 text-center text-xl">
                    Current Plan vs Past Average
                  </h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={getComparisonData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Legend />
                      <Bar dataKey="Past Average" fill="#8b5cf6" />
                      <Bar dataKey="Current Plan" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-4">
                    <h4 className="font-semibold text-gray-700 mb-2">Past Budgets:</h4>
                    <div className="space-y-1">
                      {savedBudgets.map((budget, idx) => (
                        <div key={idx} className="bg-white px-3 py-2 rounded flex justify-between items-center">
                          <span className="font-medium">{budget.month}</span>
                          <span className="text-gray-600">Income: {formatCurrency(budget.income)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {showSuggestions && (
                <div className="bg-orange-50 p-6 rounded-lg border-2 border-orange-300">
                  <h3 className="font-bold text-gray-800 mb-4 text-xl">💡 Smart Suggestions</h3>
                  {getSuggestions().length === 0 ? (
                    <p className="text-gray-600">
                      Great job! Your budget looks balanced. Keep saving data over multiple months for more personalized insights.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {getSuggestions().map((suggestion, idx) => (
                        <div
                          key={idx}
                          className={`p-4 rounded-lg ${
                            suggestion.type === 'warning' ? 'bg-red-100 border-l-4 border-red-500' : 'bg-blue-100 border-l-4 border-blue-500'
                          }`}
                        >
                          <p className="text-gray-800">{suggestion.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-gray-600 mt-6 text-sm">
          All data is stored locally in your browser for privacy 🔒
        </p>
      </div>
    </div>
  );
};

export default FinancialPlanner;