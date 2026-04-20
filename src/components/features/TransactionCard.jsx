import React from 'react';
import { ArrowUpRight, ArrowDownRight, Trash2, LineChart, Edit2 } from 'lucide-react';

// Demonstrates Props & Component Composition
const TransactionCard = ({ transaction, onDelete, onEdit }) => {
  const isIncome = transaction.type === 'income';
  const isInvestment = transaction.type === 'investment';

  let bgColorClass = 'bg-red-500/10 text-red-400';
  let textColorClass = 'text-slate-200';
  let sign = '-';
  
  if (isIncome) {
    bgColorClass = 'bg-emerald-500/10 text-emerald-400';
    textColorClass = 'text-emerald-400';
    sign = '+';
  } else if (isInvestment) {
    bgColorClass = 'bg-cyan-500/10 text-cyan-400';
    textColorClass = 'text-cyan-400';
    sign = '-'; // Investment decreases liquid cash
  }

  return (
    <div className="p-6 flex items-center justify-between hover:bg-slate-800/20 transition-colors group">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-xl ${bgColorClass} transition-transform duration-300 group-hover:scale-110`}>
          {isIncome ? <ArrowUpRight className="w-5 h-5" /> : isInvestment ? <LineChart className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
        </div>
        <div>
          <p className="font-semibold text-slate-200 capitalize w-32 md:w-auto truncate">
            {transaction.category || "Uncategorized"}
          </p>
          <div className="flex items-center space-x-2 mt-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
              {transaction.type}
            </span>
            <p className="text-xs text-slate-500">
              {transaction.timestamp ? new Date(transaction.timestamp).toLocaleDateString() : 'Just now'} 
            </p>
          </div>
        </div>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="text-right">
          <p className={`font-bold text-lg ${textColorClass}`}>
            {sign}${parseFloat(transaction.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onEdit(transaction)}
            className="p-2 text-slate-500 bg-slate-900 border border-slate-700 hover:bg-cyan-500/20 hover:text-cyan-400 hover:border-cyan-500/50 rounded-lg transition-all"
            title="Edit Transaction"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onDelete(transaction.id)}
            className="p-2 text-slate-500 bg-slate-900 border border-slate-700 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 rounded-lg transition-all"
            title="Delete Transaction"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(TransactionCard);
