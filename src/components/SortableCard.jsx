import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, AlignLeft, CheckSquare, Calendar, Tag } from 'lucide-react';
import { clsx } from 'clsx';
import { motion } from 'framer-motion';

export function SortableCard({ card, onClick }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id: card.id,
        data: {
            type: 'Card',
            card,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    if (isDragging) {
        return (
            <div
                ref={setNodeRef}
                style={style}
                className="relative flex h-[100px] cursor-grabbing flex-col gap-2 rounded-xl border border-indigo-500/50 bg-white/80 backdrop-blur-sm p-4 shadow-xl opacity-80 ring-2 ring-indigo-500 ring-offset-2 rotate-2"
            />
        );
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={onClick}
            className={clsx(
                "group relative flex cursor-grab flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05),0_10px_15px_-5px_rgba(0,0,0,0.02)] transition-all hover:shadow-[0_4px_6px_rgba(0,0,0,0.05),0_10px_15px_-5px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 active:cursor-grabbing border border-black/[0.04]",
            )}
        >
            <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                    <span className="text-[15px] font-medium text-slate-900 leading-snug tracking-tight">
                        {card.title}
                    </span>
                    {card.priority && (
                        <div className={clsx(
                            "h-2.5 w-2.5 rounded-full shrink-0 mt-1.5 ring-2 ring-white",
                            card.priority === 'high' ? "bg-[#ff3b30]" :
                                card.priority === 'medium' ? "bg-[#ffcc00]" : "bg-[#34c759]"
                        )} title={`Priorité : ${card.priority === 'high' ? 'haute' : card.priority === 'medium' ? 'moyenne' : 'basse'}`} />
                    )}
                </div>

                {/* Tags */}
                {card.tags && card.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {card.tags.map((tag, i) => (
                            <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 font-medium border border-slate-100 dark:border-slate-700">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {(card.description || (card.checklist && card.checklist.length > 0) || card.dueDate) && (
                <div className="flex items-center gap-3 text-slate-400 mt-1 pt-3">
                    {card.description && <AlignLeft size={14} className="hover:text-slate-600 transition-colors" />}
                    {card.checklist && card.checklist.length > 0 && (
                        <div className="flex items-center gap-1.5 text-[13px] font-medium">
                            <CheckSquare size={14} />
                            <span>
                                {card.checklist.filter(i => i.checked).length}/{card.checklist.length}
                            </span>
                        </div>
                    )}
                    {card.dueDate && (
                        <div className="flex items-center gap-1.5 text-[13px] ml-auto font-medium">
                            <Calendar size={13} />
                            <span className={clsx(
                                new Date(card.dueDate) < new Date() ? "text-[#ff3b30]" : "text-slate-500"
                            )}>
                                {new Date(card.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
