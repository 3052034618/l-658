import { create } from 'zustand';
import type { User, UserRole } from '@/types';
import { mockUsers } from '@/data/mockData';

interface AuthState {
  currentUser: User | null;
  selectedRole: UserRole | null;
  login: (userId: string) => void;
  loginByRole: (role: UserRole) => void;
  logout: () => void;
  selectRole: (role: UserRole | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  currentUser: null,
  selectedRole: null,
  login: (userId) => {
    const user = mockUsers.find((u) => u.id === userId);
    if (user) {
      localStorage.setItem('petUser', JSON.stringify(user));
      set({ currentUser: user, selectedRole: user.role });
    }
  },
  loginByRole: (role) => {
    const user = mockUsers.find((u) => u.role === role);
    if (user) {
      localStorage.setItem('petUser', JSON.stringify(user));
      set({ currentUser: user, selectedRole: role });
    }
  },
  logout: () => {
    localStorage.removeItem('petUser');
    set({ currentUser: null, selectedRole: null });
  },
  selectRole: (role) => set({ selectedRole: role }),
}));
