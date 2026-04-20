import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart2, PieChart as PieChartIcon } from 'lucide-react';
import { useTransactions } from '../../hooks/useTransactions';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2DD4BF', '#818CF8', '#F472B6', '#FBBF24', '#A78BFA', '#34D399'];

const Analytics = () => {
  const { transactions } = useTransactions();

  // Aggregate expenses by category
  const categoryData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, curr) => {
      const cat = curr.category || 'Other';
      acc[cat] = (acc[cat] || 0) + parseFloat(curr.amount);
      return acc;
    }, {});
    
    return Object.entries(grouped)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value); // Sort highest to lowest
  }, [transactions]);

  const totalIncome = useMemo(() => transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + parseFloat(t.amount), 0), [transactions]);
  const totalExpense = useMemo(() => transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + parseFloat(t.amount), 0), [transactions]);
  const totalInvestment = useMemo(() => transactions.filter(t => t.type === 'investment').reduce((acc, t) => acc + parseFloat(t.amount), 0), [transactions]);

  const distributionData = [
    { name: 'Income', value: totalIncome },
    { name: 'Expenses', value: totalExpense },
    { name: 'Investments', value: totalInvestment },
  ].filter(d => d.value > 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans relative overflow-x-hidden p-6 md:p-10">
      <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 max-w-6xl mx-auto space-y-8 mt-4">
        <header className="flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center">
             <BarChart2 className="w-6 h-6 mr-3 text-purple-400" />
             Alpha Analytics Engine
          </h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart: Spending By Category */}
          <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-200 mb-6 flex items-center">
                  <BarChart2 className="w-5 h-5 mr-2 text-purple-400" />
                  Expense Breakdown by Category
              </h2>
              <div className="h-80 w-full">
                {categoryData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
                            <XAxis type="number" stroke="#64748b" tickFormatter={(val) => `$${val}`} />
                            <YAxis dataKey="name" type="category" stroke="#64748b" width={100} tick={{fontSize: 12}} />
                            <Tooltip 
                                cursor={{fill: '#1e293b'}}
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                                itemStyle={{ color: '#A78BFA' }}
                                formatter={(value) => [`$${value}`, 'Spent']}
                            />
                            <Bar dataKey="value" fill="#A78BFA" radius={[0, 4, 4, 0]}>
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">No expense data available.</div>
                )}
              </div>
          </section>

          {/* Pie Chart: Income vs Expense vs Investment */}
          <section className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-200 mb-6 flex items-center">
                  <PieChartIcon className="w-5 h-5 mr-2 text-purple-400" />
                  Cash Flow Distribution
              </h2>
              <div className="h-80 w-full flex justify-center">
                {distributionData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={distributionData}
                                cx="50%"
                                cy="50%"
                                innerRadius={80}
                                outerRadius={120}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {distributionData.map((entry, index) => (
                                    <Cell 
                                      key={`cell-${index}`} 
                                      fill={entry.name === 'Income' ? '#10B981' : entry.name === 'Expenses' ? '#EF4444' : '#06B6D4'} 
                                    />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                                itemStyle={{ color: '#fff' }}
                                formatter={(value) => [`$${value}`, '']}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">No transaction data available.</div>
                )}
              </div>
              <div className="flex justify-center mt-2 space-x-6">
                <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></span><span className="text-sm text-slate-300">Income</span></div>
                <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-red-500 mr-2"></span><span className="text-sm text-slate-300">Expenses</span></div>
                <div className="flex items-center"><span className="w-3 h-3 rounded-full bg-cyan-500 mr-2"></span><span className="text-sm text-slate-300">Investments</span></div>
              </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
