import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUserStore = create(
    persist(
        (set) => ({
            user: {
                name: 'Guest User',
                avatar: '', // URL or base64
                theme: 'light', // 'light' | 'dark' | 'system'
            },
            updateUser: (updates) =>
                set((state) => ({
                    user: { ...state.user, ...updates },
                })),
        }),
        {
            name: 'user-storage',
        }
    )
);
