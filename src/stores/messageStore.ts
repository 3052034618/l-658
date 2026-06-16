import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '@/types';
import { mockNotifications } from '@/data/mockData';

interface MessageState {
  notifications: Notification[];
  getNotifications: (userId: string) => Notification[];
  getUnreadCount: (userId: string) => number;
  markAsRead: (id: string) => void;
  markAllAsRead: (userId: string) => void;
  pushNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  reset: () => void;
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set, get) => ({
      notifications: mockNotifications,
      getNotifications: (userId) =>
        get()
          .notifications.filter((n) => n.userId === userId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      getUnreadCount: (userId) =>
        get().notifications.filter((n) => n.userId === userId && !n.readAt).length,
      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, readAt: new Date().toISOString() } : n
          ),
        })),
      markAllAsRead: (userId) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.userId === userId && !n.readAt ? { ...n, readAt: new Date().toISOString() } : n
          ),
        })),
      pushNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: `n_${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.notifications,
          ],
        })),
      reset: () => set({ notifications: mockNotifications }),
    }),
    {
      name: 'petcare-message-store',
      version: 1,
    }
  )
);
