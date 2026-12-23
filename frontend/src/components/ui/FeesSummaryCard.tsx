import React from 'react';
import { IndianRupee, TrendingUp } from 'lucide-react';

interface FeesSummaryCardProps {
    title: string;
    amount: number;
    type: 'total' | 'paid' | 'pending';
    progress?: number;
}

export function FeesSummaryCard({ title, amount, type, progress }: FeesSummaryCardProps) {
    const getCardStyle = (type: 'total' | 'paid' | 'pending') => {
        switch (type) {
            case 'total':
                return 'border-slate-200 bg-gradient-to-br from-white to-slate-50';
            case 'paid':
                return 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50/50';
            case 'pending':
                return 'border-red-200 bg-gradient-to-br from-red-50 to-rose-50/50';
            default:
                return 'border-slate-200 bg-white';
        }
    };

    const getIconStyle = (type: 'total' | 'paid' | 'pending') => {
        switch (type) {
            case 'total':
                return 'bg-slate-900 text-white shadow-md shadow-slate-200';
            case 'paid':
                return 'bg-green-500 text-white shadow-md shadow-green-200';
            case 'pending':
                return 'bg-red-500 text-white shadow-md shadow-red-200';
            default:
                return 'bg-slate-100 text-slate-600';
        }
    };

    const getProgressColor = (type: 'total' | 'paid' | 'pending') => {
        switch (type) {
            case 'total': return 'bg-slate-900';
            case 'paid': return 'bg-green-500';
            case 'pending': return 'bg-red-500';
            default: return 'bg-slate-900';
        }
    };

    const formattedAmount = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(amount);

    return (
        <div className={`p-6 rounded-3xl border shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group h-full flex flex-col justify-between ${getCardStyle(type)}`}>
            {/* Background pattern/glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full -mr-12 -mt-12 transition-transform duration-500 group-hover:scale-150 opacity-20 blur-2xl ${
                type === 'total' ? 'bg-slate-400' : type === 'paid' ? 'bg-green-400' : 'bg-red-400'
            }`}></div>
            
            <div className="relative z-10 w-full">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex flex-col">
                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{title}</span>
                    </div>
                    <div className={`p-2.5 rounded-2xl ${getIconStyle(type)} group-hover:-translate-y-1 transition-transform duration-300`}>
                        <IndianRupee className="size-5" />
                    </div>
                </div>
                
                <div className="space-y-4">
                    <div className="flex items-end gap-2 text-slate-900 group-hover:translate-x-1 transition-transform duration-300">
                        <p className={`text-4xl font-black tracking-tight ${
                            type === 'pending' ? 'text-red-950' : type === 'paid' ? 'text-green-950' : 'text-slate-900'
                        }`}>
                            {formattedAmount}
                        </p>
                    </div>

                    {progress !== undefined && (
                        <div className="space-y-1.5 w-full">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-bold text-slate-500 uppercase">Progress</span>
                                <span className="text-[10px] font-black text-slate-700">{progress}%</span>
                            </div>
                            <div className="w-full bg-black/5 rounded-full h-1.5 overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${getProgressColor(type)} transition-all duration-1000 ease-out`} 
                                    style={{ width: `${progress}%` }} 
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
