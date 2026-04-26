import React, { useState, useMemo } from 'react';
import {
    DndContext,
    DragOverlay,
    useSensor,
    useSensors,
    PointerSensor,
    closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { createPortal } from 'react-dom';
import { useBoardStore } from '../store/useBoardStore';
import { Column } from './Column';
import { SortableCard } from './SortableCard';
import { CardModal } from './CardModal';
import { Button } from './ui/Button';
import { Plus } from 'lucide-react';

export function KanbanBoard({ searchQuery }) {
    const { columns, cards, addColumn, moveCard, setColumns } = useBoardStore();
    const [activeCardId, setActiveCardId] = useState(null);
    const [editingCardId, setEditingCardId] = useState(null);

    // Memoize columns with their cards to avoid expensive filtering every render
    const columnsWithCards = useMemo(() => {
        const lowerQuery = searchQuery ? searchQuery.toLowerCase() : '';
        return columns.map(col => ({
            ...col,
            cards: cards.filter(c =>
                c.columnId === col.id &&
                (c.title.toLowerCase().includes(lowerQuery) ||
                    c.description?.toLowerCase().includes(lowerQuery) ||
                    c.tags?.some(tag => tag.toLowerCase().includes(lowerQuery)))
            )
        }));
    }, [columns, cards, searchQuery]);

    const activeCard = activeCardId ? cards.find((c) => c.id === activeCardId) : null;

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 3, // Prevent accidental drags when clicking
            },
        })
    );

    const onDragStart = (event) => {
        const { active } = event;
        if (active.data.current?.type === 'Card') {
            setActiveCardId(active.id);
        }
    };

    const onDragOver = (event) => {
        const { active, over } = event;
        if (!over) return;

        // Simplification: We only care about dragEnd for reordering in this simple store
        // But for smooth UI, dnd-kit handles visuals.
        // If we want to support reordering *within* columns, we need a 'order' field or array in store.
        // Our store currently filters by columnId. It doesn't persist order *within* column unless we add an index.
        // Simpler approach: Just change columnId on drop. 
        // To support reordering: Store needs 'order' or we use array of cardIds in Column (which is cleaner for dnd).
        // Let's assume for now just simple moving between columns. Reordering within column won't persist without 'order' field.
        // To fix reordering: Update store to handle indices.

        // For this MVP, let's focus on moving between columns first.
    };

    const onDragEnd = (event) => {
        setActiveCardId(null);
        const { active, over } = event;
        if (!over) return;

        const activeId = active.id;
        const overId = over.id;

        // Find card and its column
        const activeCardData = cards.find(c => c.id === activeId);

        // Dropped over a column?
        if (over.data.current?.type === 'Column') {
            if (activeCardData && activeCardData.columnId !== overId) {
                moveCard(activeId, overId);
            }
            return;
        }

        // Dropped over another card?
        if (over.data.current?.type === 'Card') {
            const overCardData = cards.find(c => c.id === overId);
            if (activeCardData && overCardData && activeCardData.columnId !== overCardData.columnId) {
                moveCard(activeId, overCardData.columnId);
            }
            // If same column, we would reorder here.
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={onDragStart}
            onDragOver={onDragOver}
            onDragEnd={onDragEnd}
        >
            <div className="flex h-full overflow-x-auto pb-4 pt-2">
                {columnsWithCards.map((col) => (
                    <Column
                        key={col.id}
                        column={col}
                        cards={col.cards}
                        onCardClick={(card) => setEditingCardId(card.id)}
                    />
                ))}

                {/* Add Column Button */}
                <div className="ml-6 min-w-[320px] h-full rounded-2xl flex items-start justify-center pt-3 text-slate-400 hover:text-slate-700 transition-all cursor-pointer group"
                    onClick={() => {
                        const title = prompt("Titre de la nouvelle colonne :");
                        if (title) addColumn(title);
                    }}
                >
                    <span className="flex items-center gap-2 font-medium text-[15px] bg-slate-200/60 px-4 py-2 rounded-xl group-hover:bg-slate-300/50 transition-colors">
                        <Plus size={18} /> Ajouter une colonne
                    </span>
                </div>

            </div>

            {createPortal(
                <DragOverlay>
                    {activeCard && (
                        <SortableCard card={activeCard} />
                    )}
                </DragOverlay>,
                document.body
            )}

            {editingCardId && (
                <CardModal
                    cardId={editingCardId}
                    onClose={() => setEditingCardId(null)}
                />
            )}

        </DndContext>
    );
}
