import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTransactions } from '../../hooks/useTransactions'; 
import { LogOut, Wallet, ArrowUpRight, ArrowDownRight, Activity, TrendingUp, CreditCard, X, PieChart, Filter } from 'lucide-react';
import TransactionCard from '../../components/features/TransactionCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate, Link } from 'react-router-dom';
import { parseISO, getMonth, getYear, getWeekOfMonth, format } from 'date-fns';

const Dashboard = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const { transactions, isLoading, addTx, updateTx, deleteTx } = useTransactions();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error("Failed to sign out", error);
    }
  };
  
  // Form State
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ amount: "", category: "", type: "expense" });
  const [editingTxId, setEditingTxId] = useState(null);
  const amountRef = useRef(null);

  // Filter Bar State
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());
  const [filterMonth, setFilterMonth] = useState(new Date().getMonth().toString());
  const [viewType, setViewType] = useState('Daily');

  useEffect(() => {
    if (showModal && amountRef.current) {
      amountRef.current.focus();
    }
  }, [showModal]);

  const handleEditClick = useCallback((tx) => {
    setFormData({ amount: tx.amount, category: tx.category, type: tx.type });
    setEditingTxId(tx.id);
    setShowModal(true);
  }, []);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.category) return;
    
    setIsSubmitting(true);
    if (editingTxId) {
      await updateTx(editingTxId, {
        amount: parseFloat(formData.amount),
        category: formData.category,
        type: formData.type,
      });
    } else {
      await addTx({
        amount: parseFloat(formData.amount),
        category: formData.category,
        type: formData.type,
        timestamp: new Date().toISOString()
      });
    }
    setShowModal(false);
    setFormData({ amount: "", category: "", type: "expense" });
    setEditingTxId(null);
    setIsSubmitting(false);
  };

  // FILTER ENGINE: Date-fns implementation
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      if (!tx.timestamp) return true;
      const date = parseISO(tx.timestamp);
      const txYear = getYear(date).toString();
      const txMonth = getMonth(date).toString();

      if (filterYear !== 'all' && txYear !== filterYear) return false;
      if (filterMonth !== 'all' && txMonth !== filterMonth) return false;
      
      return true;
    });
  }, [transactions, filterYear, filterMonth]);


  // DYNAMIC STATS: All cards derive explicitly from FILTERED data
  const totalBalance = useMemo(() => {
    return filteredTransactions.reduce((acc, curr) => {
      const amt = parseFloat(curr.amount || 0);
      return curr.type === 'income' ? acc + amt : acc - amt;
    }, 0);
  }, [filteredTransactions]);

  const incomeTotal = useMemo(() => 
    filteredTransactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0)
  , [filteredTransactions]);

  const expenseTotal = useMemo(() => 
    filteredTransactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0)
  , [filteredTransactions]);

  // CHART DATA: Also mapped to the filtered boundaries
  const chartData = useMemo(() => {
    let runningBalance = 0;
    const chronological = [...filteredTransactions].reverse();
    
    return chronological.map((tx) => {
      const amt = parseFloat(tx.amount || 0);
      runningBalance += (tx.type === 'income' ? amt : -amt);
      return {
        date: format(parseISO(tx.timestamp), 'MMM dd'),
        balance: runningBalance
      };
    });
  }, [filteredTransactions]);

  // PORTFOLIO INSIGHTS
  const portfolioInsights = useMemo(() => {
    let totalInvestments = 0;
    let standardExpenses = 0;
    
    filteredTransactions.forEach(tx => {
      const amt = parseFloat(tx.amount || 0);
      if (tx.type === 'investment') {
        totalInvestments += amt;
      } else if (tx.type === 'expense') {
        standardExpenses += amt;
      }
    });

    const totalOutflow = totalInvestments + standardExpenses;
    const invPercent = totalOutflow > 0 ? ((totalInvestments / totalOutflow) * 100).toFixed(1) : 0;
    const expPercent = totalOutflow > 0 ? ((standardExpenses / totalOutflow) * 100).toFixed(1) : 0;

    return { invPercent, expPercent, totalInvestments, standardExpenses };
  }, [filteredTransactions]);

  // WEEKLY GROUPING LOGIC
  const groupedWeeklyData = useMemo(() => {
    if (viewType !== 'Weekly') return null;
    const groups = {};
    filteredTransactions.forEach(tx => {
      const date = parseISO(tx.timestamp);
      const weekNum = getWeekOfMonth(date);
      const weekLabel = `Week ${weekNum}`;
      if (!groups[weekLabel]) groups[weekLabel] = [];
      groups[weekLabel].push(tx);
    });
    return groups;
  }, [filteredTransactions, viewType]);


  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Activity className="w-10 h-10 text-cyan-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans relative overflow-x-hidden md:overflow-visible">
      
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-900/10 blur-[120px]" />
        <div className="absolute top-[60%] right-[-10%] w-[40%] h-[60%] rounded-full bg-purple-900/10 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto p-6 md:p-10 space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Main Dashboard</h1>
            <p className="text-slate-400 mt-1">Welcome back, {currentUser?.email}</p>
          </div>
          <div className="flex items-center space-x-3 md:space-x-4">
            <Link to="/analytics" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              Analytics
            </Link>
            <Link to="/profile" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
              Profile
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-slate-400 hover:text-white bg-transparent hover:bg-slate-800/50 border border-transparent hover:border-slate-700 rounded-lg transition-all"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
            <button 
              onClick={() => {
                setEditingTxId(null);
                setFormData({ amount: "", category: "", type: "expense" });
                setShowModal(true);
              }}
              className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(45,212,191,0.4)] whitespace-nowrap"
            >
              + Add Transaction
            </button>
          </div>
        </header>

        {/* TIME-BASED FILTER BAR */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-4 relative z-20 shadow-md">
          <div className="flex items-center text-slate-400 font-medium whitespace-nowrap w-full md:w-auto">
            <Filter className="w-4 h-4 mr-2 text-cyan-400" />
            <span className="text-sm uppercase tracking-wider">Date Filters</span>
          </div>

          <div className="flex flex-1 gap-3 w-full overflow-x-auto">
            <select 
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="bg-slate-950 border border-slate-700 hover:border-slate-500 rounded-lg px-4 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all cursor-pointer min-w-[120px]"
            >
              <option value="all">All Years</option>
              <option value="2027">2027</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>

            <select 
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="bg-slate-950 border border-slate-700 hover:border-slate-500 rounded-lg px-4 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all cursor-pointer min-w-[140px]"
            >
              <option value="all">All Months</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i} value={i.toString()}>
                  {format(new Date(2024, i, 1), 'MMMM')}
                </option>
              ))}
            </select>

            <select 
              value={viewType}
              onChange={(e) => setViewType(e.target.value)}
              className="bg-slate-950 border border-slate-700 hover:border-slate-500 rounded-lg px-4 py-2 text-white text-sm focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all cursor-pointer min-w-[140px] ml-auto"
            >
              <option value="Daily">Daily View</option>
              <option value="Weekly">Weekly Group</option>
              <option value="Monthly">Monthly View</option>
            </select>
          </div>
        </div>

        {/* Top Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="group bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/50 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
              <Wallet className="w-16 h-16 text-cyan-400" />
            </div>
            <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">Filtered Liquid Balance</p>
            <h2 className="text-4xl font-extrabold text-white tracking-tight">
              ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-emerald-500/50 transition-all duration-300">
            <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">Filtered Income</p>
            <h2 className="text-2xl font-bold text-white mb-1">
              ${incomeTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>

          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 hover:border-red-500/50 transition-all duration-300">
            <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">Filtered Expenses</p>
            <h2 className="text-2xl font-bold text-white mb-1">
              ${expenseTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
          </div>
        </div>

        {/* Chart & Insights Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <section className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-slate-100 flex items-center mb-6">
              <Activity className="w-5 h-5 mr-2 text-cyan-400" />
              Balance Over Time (Active Filter)
            </h3>
            <div className="h-64 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      stroke="#64748b" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="#64748b" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `$${value}`}
                      width={60}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#2DD4BF' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="#2DD4BF" 
                      strokeWidth={3} 
                      dot={false}
                      activeDot={{ r: 6, fill: '#2DD4BF', stroke: '#0f172a', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  No data points match the current filter.
                </div>
              )}
            </div>
          </section>

          {/* Portfolio Insights */}
          <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-slate-100 flex items-center mb-6">
              <PieChart className="w-5 h-5 mr-2 text-cyan-400" />
              Outflow Breakdown
            </h3>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Total Investments</span>
                  <span className="text-cyan-400 font-medium">{portfolioInsights.invPercent}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5">
                  <div className="bg-cyan-400 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${portfolioInsights.invPercent}%` }}></div>
                </div>
                <p className="text-sm font-semibold text-white mt-1">${portfolioInsights.totalInvestments.toLocaleString()}</p>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">Standard Expenses</span>
                  <span className="text-red-400 font-medium">{portfolioInsights.expPercent}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5">
                  <div className="bg-red-400 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${portfolioInsights.expPercent}%` }}></div>
                </div>
                <p className="text-sm font-semibold text-white mt-1">${portfolioInsights.standardExpenses.toLocaleString()}</p>
              </div>
            </div>
          </section>

        </div>

        {/* Transactions List */}
        <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl overflow-hidden mt-8">
          <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
            <h3 className="text-xl font-bold text-slate-100 flex items-center">
              <CreditCard className="w-5 h-5 mr-2 text-cyan-400" />
              Filtered Transactions
            </h3>
            <span className="text-sm font-medium px-3 py-1 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20 shadow-sm">
              {filteredTransactions.length} found
            </span>
          </div>
          
          <div className="p-0 max-h-[400px] overflow-y-auto">
            {filteredTransactions.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-slate-400">No transactions match the selected filters.</p>
              </div>
            ) : viewType === 'Weekly' ? (
              <div className="divide-y divide-slate-800/50">
                {Object.entries(groupedWeeklyData).sort().reverse().map(([weekLabel, weekTxs]) => (
                  <div key={weekLabel} className="bg-slate-900/20">
                    <div className="px-6 py-3 bg-slate-800/40 border-b border-t border-slate-800 flex justify-between items-center sticky top-0 z-10 backdrop-blur-md">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">{weekLabel}</span>
                      <span className="text-xs font-medium text-slate-400">{weekTxs.length} records</span>
                    </div>
                    {weekTxs.map((tx) => (
                      <TransactionCard key={tx.id} transaction={tx} onDelete={deleteTx} onEdit={handleEditClick} />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="divide-y divide-slate-800/50">
                {filteredTransactions.map((tx) => (
                  <TransactionCard key={tx.id} transaction={tx} onDelete={deleteTx} onEdit={handleEditClick} />
                ))}
              </div>
            )}
          </div>
        </section>

      </div>

      {/* MODAL: ADD TRANSACTION */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => {
                setShowModal(false);
                setEditingTxId(null);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">
              {editingTxId ? "Edit Transaction" : "Create Transaction"}
            </h2>
            
            <form onSubmit={handleFormSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  required
                  ref={amountRef}
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                  placeholder="0.00"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Category / Asset Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-600 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                  placeholder="e.g., Apple Stock, Rent, Salary..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Transaction Type</label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, type: "expense"})}
                    className={`py-2 rounded-lg border text-sm font-medium transition-all ${
                      formData.type === "expense" 
                        ? "bg-red-500/20 border-red-500 text-red-400" 
                        : "bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, type: "income"})}
                    className={`py-2 rounded-lg border text-sm font-medium transition-all ${
                      formData.type === "income" 
                        ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" 
                        : "bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, type: "investment"})}
                    className={`py-2 rounded-lg border text-sm font-medium transition-all ${
                      formData.type === "investment" 
                        ? "bg-cyan-500/20 border-cyan-500 text-cyan-400" 
                        : "bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-500"
                    }`}
                  >
                    Investment
                  </button>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-3 px-4 rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.15)] disabled:opacity-50 flex justify-center items-center"
                >
                  {isSubmitting ? (
                    <Activity className="w-5 h-5 animate-spin" />
                  ) : (
                    editingTxId ? "Update Transaction" : "Save Transaction"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
