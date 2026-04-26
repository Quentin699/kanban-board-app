import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { database } from '../firebase';
import { ref, set, onValue, get } from 'firebase/database';

// Données par défaut pour un board vide
const defaultColumns = [
    { id: 'todo', title: 'À faire' },
    { id: 'in-progress', title: 'En cours' },
    { id: 'done', title: 'Terminé' },
];

const defaultCards = [
    { id: '1', columnId: 'todo', title: 'Bienvenue sur votre nouveau tableau', description: 'Cliquez-moi pour modifier les détails !' },
    { id: '2', columnId: 'in-progress', title: 'Déplacez-moi', description: 'Essayez de déplacer cette carte vers une autre colonne.' },
    { id: '3', columnId: 'done', title: 'Tâche terminée', description: 'Celle-ci est déjà terminée.' },
];

// Référence vers les données du board dans Firebase
const boardRef = ref(database, 'board');

// Helper: écrire les données dans Firebase
const saveToFirebase = (columns, cards) => {
    set(boardRef, { columns, cards }).catch((err) => {
        console.error('Erreur Firebase:', err);
    });
};

export const useBoardStore = create((setState, getState) => {
    // Écouter les changements Firebase en temps réel
    // Dès qu'un autre appareil modifie les données, ce callback est appelé
    onValue(boardRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            setState({
                columns: data.columns || defaultColumns,
                cards: data.cards || defaultCards,
                isLoaded: true,
            });
        } else {
            // Première utilisation : initialiser Firebase avec les données par défaut
            saveToFirebase(defaultColumns, defaultCards);
            setState({
                columns: defaultColumns,
                cards: defaultCards,
                isLoaded: true,
            });
        }
    });

    return {
        columns: [],
        cards: [],
        isLoaded: false,

        addColumn: (title) => {
            const state = getState();
            const newColumns = [...state.columns, { id: uuidv4(), title }];
            saveToFirebase(newColumns, state.cards);
        },

        deleteColumn: (id) => {
            const state = getState();
            const newColumns = state.columns.filter((col) => col.id !== id);
            const newCards = state.cards.filter((card) => card.columnId !== id);
            saveToFirebase(newColumns, newCards);
        },

        updateColumnTitle: (id, title) => {
            const state = getState();
            const newColumns = state.columns.map((col) =>
                col.id === id ? { ...col, title } : col
            );
            saveToFirebase(newColumns, state.cards);
        },

        addCard: (columnId, title) => {
            const state = getState();
            const newCards = [
                ...state.cards,
                { id: uuidv4(), columnId, title, description: '' },
            ];
            saveToFirebase(state.columns, newCards);
        },

        deleteCard: (id) => {
            const state = getState();
            const newCards = state.cards.filter((card) => card.id !== id);
            saveToFirebase(state.columns, newCards);
        },

        updateCard: (id, updates) => {
            const state = getState();
            const newCards = state.cards.map((card) =>
                card.id === id ? { ...card, ...updates } : card
            );
            saveToFirebase(state.columns, newCards);
        },

        moveCard: (cardId, newColumnId) => {
            const state = getState();
            const newCards = state.cards.map((card) =>
                card.id === cardId ? { ...card, columnId: newColumnId } : card
            );
            saveToFirebase(state.columns, newCards);
        },

        setCards: (newCards) => {
            const state = getState();
            saveToFirebase(state.columns, newCards);
        },

        setColumns: (newColumns) => {
            const state = getState();
            saveToFirebase(newColumns, state.cards);
        },
    };
});
