import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RefundRequest } from '@/types';
import { mockRefundRequests } from '@/data/mockData';

interface RefundState {
  requests: RefundRequest[];
  getPendingRequests: () => RefundRequest[];
  getApprovedRequests: () => RefundRequest[];
  getByOrderId: (orderId: string) => RefundRequest | undefined;
  getPendingByOrderId: (orderId: string) => RefundRequest | undefined;
  addRequest: (request: Omit<RefundRequest, 'id' | 'createdAt'>) => void;
  updateRequest: (id: string, updates: Partial<Omit<RefundRequest, 'id' | 'createdAt'>>) => void;
  reviewRequest: (id: string, status: 'approved' | 'rejected', reviewerId: string, reviewerName: string, comment?: string) => void;
  markAsPaid: (id: string, paidBy?: string, paidByName?: string, batchNo?: string) => void;
  reset: () => void;
}

export const useRefundStore = create<RefundState>()(
  persist(
    (set, get) => ({
      requests: mockRefundRequests,
      getPendingRequests: () =>
        get()
          .requests.filter((r) => r.status === 'pending')
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      getApprovedRequests: () =>
        get()
          .requests.filter((r) => r.status === 'approved')
          .sort((a, b) => new Date(b.reviewedAt!).getTime() - new Date(a.reviewedAt!).getTime()),
      getByOrderId: (orderId) => get().requests.find((r) => r.orderId === orderId),
      getPendingByOrderId: (orderId) => get().requests.find((r) => r.orderId === orderId && r.status === 'pending'),
      addRequest: (request) =>
        set((state) => ({
          requests: [
            {
              ...request,
              id: `rf_${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.requests,
          ],
        })),
      updateRequest: (id, updates) =>
        set((state) => ({
          requests: state.requests.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        })),
      reviewRequest: (id, status, reviewerId, reviewerName, comment) =>
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status,
                  reviewerId,
                  reviewerName,
                  reviewComment: comment,
                  reviewedAt: new Date().toISOString(),
                }
              : r
          ),
        })),
      markAsPaid: (id, paidBy, paidByName, batchNo) =>
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: 'paid',
                  paidAt: new Date().toISOString(),
                  paidBy,
                  paidByName,
                  batchNo,
                }
              : r
          ),
        })),
      reset: () => set({ requests: mockRefundRequests }),
    }),
    {
      name: 'petcare-refund-store',
      version: 1,
    }
  )
);
