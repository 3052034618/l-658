import { create } from 'zustand';
import type { RefundRequest } from '@/types';
import { mockRefundRequests } from '@/data/mockData';

interface RefundState {
  requests: RefundRequest[];
  getPendingRequests: () => RefundRequest[];
  getApprovedRequests: () => RefundRequest[];
  getByOrderId: (orderId: string) => RefundRequest | undefined;
  addRequest: (request: Omit<RefundRequest, 'id' | 'createdAt'>) => void;
  reviewRequest: (id: string, status: 'approved' | 'rejected', reviewerId: string, reviewerName: string, comment?: string) => void;
  markAsPaid: (id: string) => void;
}

export const useRefundStore = create<RefundState>((set, get) => ({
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
  markAsPaid: (id) =>
    set((state) => ({
      requests: state.requests.map((r) =>
        r.id === id ? { ...r, status: 'paid', paidAt: new Date().toISOString() } : r
      ),
    })),
}));
