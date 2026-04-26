import React, { useState } from 'react';
import clsx from 'clsx';
import { X, Trash2, Plus, CheckSquare, AlignLeft, Calendar, Tag } from 'lucide-react';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { useBoardStore } from '../store/useBoardStore';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'framer-motion';

export function CardModal({ cardId, onClose }) {
    const { cards, updateCard, deleteCard } = useBoardStore();
    const card = cards.find((c) => c.id === cardId);
    const [checklistInput, setChecklistInput] = useState('');

    if (!card) return null;

    const handleUpdate = (updates) => {
        updateCard(cardId, updates);
    };

    const addChecklistItem = (e) => {
        e.preventDefault();
        if (!checklistInput.trim()) return;
        const newItem = { id: uuidv4(), text: checklistInput, checked: false };
        handleUpdate({ checklist: [...(card.checklist || []), newItem] });
        setChecklistInput('');
    };

    const toggleChecklistItem = (itemId) => {
        const updatedList = (card.checklist || []).map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
        );
        handleUpdate({ checklist: updatedList });
    };

    const deleteChecklistItem = (itemId) => {
        const updatedList = (card.checklist || []).filter((item) => item.id !== itemId);
        handleUpdate({ checklist: updatedList });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
                className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl ring-1 ring-black/5 flex flex-col scrollbar-thin scrollbar-thumb-slate-200"
            >
                {/* Spacer instead of header gradient */}
                <div className="h-8 w-full shrink-0"></div>

                <div className="px-8 pb-8 -mt-6 flex flex-col gap-6 relative z-10">

                    {/* Title */}
                    <div className="flex flex-col gap-3">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <Input
                                    className="text-[28px] font-semibold border-none shadow-none px-0 h-auto focus-visible:ring-0 bg-transparent text-slate-900 placeholder:text-slate-300 p-0 tracking-tight"
                                    value={card.title}
                                    onChange={(e) => handleUpdate({ title: e.target.value })}
                                    placeholder="Titre de la carte"
                                />
                                <div className="text-xs text-slate-400 mt-1 flex items-center gap-2 font-medium">
                                    <span>dans la colonne <span className="text-slate-600">{card.columnId}</span></span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-400 hover:text-slate-800 bg-slate-100/50 rounded-full h-8 w-8 mt-1">
                                <X size={18} />
                            </Button>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Left Column (Main) */}
                        <div className="md:col-span-2 flex flex-col gap-8">

                            {/* Description */}
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2 text-slate-800 font-semibold text-[15px]">
                                    <AlignLeft size={18} className="text-slate-400" />
                                    Description
                                </div>
                                <Textarea
                                    className="bg-slate-50/80 border-transparent min-h-[120px] resize-none text-slate-700 placeholder:text-slate-400 focus:bg-slate-100 focus:border-transparent transition-colors rounded-2xl p-4 leading-relaxed text-[15px]"
                                    placeholder="Ajouter une description plus détaillée..."
                                    value={card.description || ''}
                                    onChange={(e) => handleUpdate({ description: e.target.value })}
                                />
                            </div>

                            {/* Checklist */}
                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-semibold text-sm">
                                    <CheckSquare size={18} className="text-indigo-500" />
                                    Liste de tâches
                                </div>

                                {/* Progress Bar */}
                                {(card.checklist || []).length > 0 && (
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium min-w-[3ch]">
                                            {Math.round(((card.checklist?.filter(i => i.checked).length || 0) / (card.checklist?.length || 1)) * 100)}%
                                        </span>
                                        <div className="h-2 flex-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                            <motion.div
                                                className="h-full bg-indigo-500"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${((card.checklist?.filter(i => i.checked).length || 0) / (card.checklist?.length || 1)) * 100}%` }}
                                                transition={{ duration: 0.5, ease: "easeOut" }}
                                            />
                                        </div>
                                    </div>
                                )}

                                <div className="flex flex-col gap-2">
                                    {(card.checklist || []).map((item) => (
                                        <div key={item.id} className="group flex items-start gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                            <input
                                                type="checkbox"
                                                checked={item.checked}
                                                onChange={() => toggleChecklistItem(item.id)}
                                                className="mt-1 rounded-md border-slate-300 dark:border-slate-600 dark:bg-slate-800 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                                            />
                                            <span className={clsx("flex-1 text-sm transition-all leading-relaxed", item.checked ? "text-slate-400 dark:text-slate-500 line-through decoration-slate-300 dark:decoration-slate-600" : "text-slate-700 dark:text-slate-300")}>
                                                {item.text}
                                            </span>
                                            <button onClick={() => deleteChecklistItem(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1">
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    <form onSubmit={addChecklistItem} className="mt-2 pl-2">
                                        <Input
                                            className="bg-transparent border-none shadow-none px-2 placeholder:text-slate-400 focus-visible:ring-0 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                            placeholder="+ Ajouter un élément"
                                            value={checklistInput}
                                            onChange={(e) => setChecklistInput(e.target.value)}
                                        />
                                    </form>
                                </div>
                            </div>

                        </div>

                        {/* Right Column (Actions) */}
                        <div className="flex flex-col gap-6">

                            {/* Priority */}
                            <div className="flex flex-col gap-3">
                                <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                    Priorité
                                </div>
                                <div className="flex gap-2">
                                    {['low', 'medium', 'high'].map(p => (
                                        <button
                                            key={p}
                                            onClick={() => handleUpdate({ priority: p })}
                                            className={clsx(
                                                "h-8 flex-1 rounded-lg border transition-all flex items-center justify-center font-medium",
                                                p === 'low' ? "bg-[#34c759]/10 border-[#34c759]/20 text-[#34c759] hover:bg-[#34c759]/20" :
                                                    p === 'medium' ? "bg-[#ffcc00]/10 border-[#ffcc00]/20 text-[#d4aa00] hover:bg-[#ffcc00]/20" : "bg-[#ff3b30]/10 border-[#ff3b30]/20 text-[#ff3b30] hover:bg-[#ff3b30]/20",
                                                card.priority === p ? "ring-2 ring-offset-1 ring-slate-400 shadow-sm" : "opacity-60 hover:opacity-100 grayscale-[0.5] hover:grayscale-0"
                                            )}
                                        >
                                            <span className="text-xs capitalize">{p === 'low' ? 'Basse' : p === 'medium' ? 'Moyenne' : 'Haute'}</span>
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => handleUpdate({ priority: null })}
                                    className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 place-self-end mt-1"
                                >
                                    <X size={10} /> Effacer
                                </button>
                            </div>

                            {/* Due Date */}
                            <div className="flex flex-col gap-3">
                                <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                    <Calendar size={12} /> Date d'échéance
                                </div>
                                <Input
                                    type="date"
                                    className="h-10 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200"
                                    value={card.dueDate || ''}
                                    onChange={(e) => handleUpdate({ dueDate: e.target.value })}
                                />
                            </div>

                            {/* Tags */}
                            <div className="flex flex-col gap-3">
                                <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
                                    <Tag size={12} /> Étiquettes
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {(card.tags || []).map(tag => (
                                        <span key={tag} className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs px-2.5 py-1 rounded-md flex items-center gap-1.5 border border-indigo-100 dark:border-indigo-800">
                                            {tag}
                                            <button className="hover:text-indigo-900 dark:hover:text-indigo-100" onClick={() => handleUpdate({ tags: card.tags.filter(t => t !== tag) })}>
                                                <X size={12} />
                                            </button>
                                        </span>
                                    ))}
                                    <Input
                                        placeholder="+ Étiquette"
                                        className="h-7 min-w-[60px] max-w-[100px] py-0 px-2 text-xs bg-transparent border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-slate-400"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                const val = e.currentTarget.value.trim();
                                                if (val && !card.tags?.includes(val)) {
                                                    handleUpdate({ tags: [...(card.tags || []), val] });
                                                    e.currentTarget.value = '';
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-2"></div>

                            <Button
                                variant="destructive"
                                className="justify-start bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 border-none shadow-none"
                                onClick={() => {
                                    if (confirm("Êtes-vous sûr de vouloir supprimer cette carte ?")) {
                                        deleteCard(card.id);
                                        onClose();
                                    }
                                }}
                            >
                                <Trash2 size={16} className="mr-2" /> Supprimer la carte
                            </Button>
                        </div>

                    </div>
                </div>
            </motion.div>
        </div>
    );
}
