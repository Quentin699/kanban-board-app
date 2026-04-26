import React, { useState } from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { MoreHorizontal, Plus, Trash2, X } from 'lucide-react';
import { SortableCard } from './SortableCard';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { useBoardStore } from '../store/useBoardStore';
import { motion } from 'framer-motion';

export function Column({ column, cards, onCardClick }) {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [isAddingCard, setIsAddingCard] = useState(false);
    const [newCardTitle, setNewCardTitle] = useState('');
    const { updateColumnTitle, deleteColumn, addCard } = useBoardStore();
    const { setNodeRef } = useDroppable({
        id: column.id,
        data: {
            type: 'Column',
            column,
        }
    });

    const cardIds = cards.map((c) => c.id);

    const handleAddCard = (e) => {
        if (e) e.preventDefault();
        const title = newCardTitle.trim();
        if (!title) return;

        addCard(column.id, title);
        setNewCardTitle('');
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex h-full w-[320px] min-w-[320px] flex-col ml-6 first:ml-0 max-h-full"
        >
            {/* Header */}
            <div className="flex items-center justify-between py-3 px-1 mb-2">
                <div className="flex items-center gap-2 flex-1 font-semibold text-slate-900 text-[15px] tracking-tight">
                    <span className="bg-slate-200/60 text-slate-500 px-2 py-0.5 rounded-md text-[11px] font-bold">
                        {cards.length}
                    </span>
                    {isEditingTitle ? (
                        <input
                            autoFocus
                            className="bg-transparent border-b border-blue-500 focus:outline-none w-full text-slate-900 pb-1"
                            defaultValue={column.title}
                            onBlur={(e) => {
                                updateColumnTitle(column.id, e.target.value);
                                setIsEditingTitle(false);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    updateColumnTitle(column.id, e.currentTarget.value);
                                    setIsEditingTitle(false);
                                }
                            }}
                        />
                    ) : (
                        <span
                            onClick={() => setIsEditingTitle(true)}
                            className="cursor-pointer hover:text-blue-600 transition-colors ml-1"
                        >
                            {column.title}
                        </span>
                    )}
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7 p-0 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg" onClick={() => deleteColumn(column.id)}>
                        <Trash2 size={15} />
                    </Button>
                </div>
            </div>

            {/* Cards Area */}
            <div ref={setNodeRef} className="flex-1 overflow-y-auto px-2 pb-2 scrollbar-thin scrollbar-thumb-slate-300/50 scrollbar-track-transparent hover:scrollbar-thumb-slate-400/50">
                <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-3">
                        {cards.map((card) => (
                            <SortableCard key={card.id} card={card} onClick={() => onCardClick(card)} />
                        ))}
                    </div>
                </SortableContext>
            </div>

            {/* Footer / Add Area */}
            <div className="pt-2 px-1">
                {isAddingCard ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col gap-2 p-3 bg-white rounded-2xl border border-black/[0.04] shadow-sm"
                    >
                        <textarea
                            autoFocus
                            className="w-full bg-transparent border-none focus:ring-0 text-[14px] font-medium text-slate-700 placeholder:text-slate-400 resize-none p-0 leading-relaxed outline-none"
                            placeholder="Saisissez un titre pour cette carte..."
                            rows={3}
                            value={newCardTitle}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleAddCard();
                                }
                                if (e.key === 'Escape') {
                                    setIsAddingCard(false);
                                }
                            }}
                            onChange={(e) => setNewCardTitle(e.target.value)}
                        />
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100/50">
                            <Button size="sm" variant="ghost" onClick={() => setIsAddingCard(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg h-8 px-2">
                                <X size={16} />
                            </Button>
                            <Button size="sm" onClick={handleAddCard} className="bg-black hover:bg-slate-800 text-white rounded-lg h-8 px-4 font-medium shadow-sm">
                                Ajouter la carte
                            </Button>
                        </div>
                    </motion.div>
                ) : (
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 rounded-xl py-2 transition-all border border-transparent px-3"
                        onClick={() => setIsAddingCard(true)}
                    >
                        <Plus size={16} className="mr-2" />
                        <span className="font-medium text-sm">Ajouter une tâche</span>
                    </Button>
                )}
            </div>

        </motion.div>
    );
}
