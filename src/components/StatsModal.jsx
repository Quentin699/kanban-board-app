import React from 'react';
import { X, BarChart2, PieChart } from 'lucide-react';
import { Button } from './ui/Button';
import { useBoardStore } from '../store/useBoardStore';

export function StatsModal({ onClose }) {
    const { columns, cards } = useBoardStore();

    const totalCards = cards.length;

    // Stats by Column
    const cardsPerColumn = columns.map(col => ({
        ...col,
        count: cards.filter(c => c.columnId === col.id).length
    }));

    // Stats by Priority
    const priorityStats = {
        high: cards.filter(c => c.priority === 'high').length,
        medium: cards.filter(c => c.priority === 'medium').length,
        low: cards.filter(c => c.priority === 'low').length,
        none: cards.filter(c => !c.priority).length
    };

    // Completion Status (assuming 'done' logic based on column id 'done' or similar)
    // We can just rely on the column named "Done" or id "done" if it exists
    const doneColumn = columns.find(c => c.id === 'done' || c.title.toLowerCase() === 'done');
    const completedCards = doneColumn
        ? cards.filter(c => c.columnId === doneColumn.id).length
        : 0;

    const completionRate = totalCards > 0 ? Math.round((completedCards / totalCards) * 100) : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl ring-1 ring-slate-900/5 dark:ring-slate-700/50 flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                            <BarChart2 size={20} />
                        </div>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Statistiques du tableau</h2>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-500 dark:text-slate-400">
                        <X size={20} />
                    </Button>
                </div>

                <div className="p-6 overflow-y-auto max-h-[70vh]">
                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col gap-1 text-center">
                            <span className="text-3xl font-bold text-slate-800 dark:text-slate-100">{totalCards}</span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide font-semibold">Total des cartes</span>
                        </div>
                        <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30 flex flex-col gap-1 text-center">
                            <span className="text-3xl font-bold text-green-600 dark:text-green-400">{completedCards}</span>
                            <span className="text-xs text-green-700 dark:text-green-300 uppercase tracking-wide font-semibold">Terminées</span>
                        </div>
                        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/30 flex flex-col gap-1 text-center">
                            <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">{completionRate}%</span>
                            <span className="text-xs text-blue-700 dark:text-blue-300 uppercase tracking-wide font-semibold">Progression</span>
                        </div>
                        <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/30 flex flex-col gap-1 text-center">
                            <span className="text-3xl font-bold text-purple-600 dark:text-purple-400">{columns.length}</span>
                            <span className="text-xs text-purple-700 dark:text-purple-300 uppercase tracking-wide font-semibold">Colonnes</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Priority Distribution */}
                        <div className="flex flex-col gap-4">
                            <h3 className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                                <PieChart size={18} /> Répartition par priorité
                            </h3>
                            <div className="space-y-3">
                                {Object.entries(priorityStats).map(([key, count]) => {
                                    if (key === 'none' && count === 0) return null;
                                    const percentage = totalCards > 0 ? Math.round((count / totalCards) * 100) : 0;
                                    const color = key === 'high' ? 'bg-red-500' : key === 'medium' ? 'bg-yellow-500' : key === 'low' ? 'bg-blue-400' : 'bg-slate-300';

                                    return (
                                        <div key={key} className="flex flex-col gap-1">
                                            <div className="flex justify-between text-sm">
                                                <span className="capitalize text-slate-600 dark:text-slate-300 font-medium">Priorité {key === 'high' ? 'haute' : key === 'medium' ? 'moyenne' : key === 'low' ? 'basse' : 'aucune'}</span>
                                                <span className="text-slate-500 dark:text-slate-400">{count} ({percentage}%)</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div className={`h-full ${color}`} style={{ width: `${percentage}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Column Distribution */}
                        <div className="flex flex-col gap-4">
                            <h3 className="font-semibold text-slate-700 dark:text-slate-200">Cartes par colonne</h3>
                            <div className="space-y-3">
                                {cardsPerColumn.map((col) => {
                                    const percentage = totalCards > 0 ? Math.round((col.count / totalCards) * 100) : 0;
                                    return (
                                        <div key={col.id} className="flex flex-col gap-1">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-slate-600 dark:text-slate-300 font-medium">{col.title}</span>
                                                <span className="text-slate-500 dark:text-slate-400">{col.count}</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div className="h-full bg-slate-600 dark:bg-slate-400" style={{ width: `${percentage}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
