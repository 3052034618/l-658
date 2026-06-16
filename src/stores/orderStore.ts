import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { BookingOrder, OrderStatus, ServiceLog, LogEditRecord } from '@/types';
import { mockOrders } from '@/data/mockData';

interface OrderState {
  orders: BookingOrder[];
  loading: boolean;
  getOrdersByOwner: (ownerId: string) => BookingOrder[];
  getOrdersByStore: (storeId: string) => BookingOrder[];
  getOrdersByStaff: (staffId: string) => BookingOrder[];
  getOrderById: (id: string) => BookingOrder | undefined;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  assignStaff: (orderId: string, staffId: string, staffName: string) => void;
  addServiceLog: (orderId: string, log: ServiceLog) => void;
  updateServiceLog: (orderId: string, logId: string, updates: Partial<ServiceLog>, editRecord?: LogEditRecord) => void;
  addOrder: (order: BookingOrder) => void;
  reset: () => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: mockOrders,
      loading: false,
      getOrdersByOwner: (ownerId) =>
        get()
          .orders.filter((o) => o.ownerId === ownerId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      getOrdersByStore: (storeId) =>
        get()
          .orders.filter((o) => o.storeId === storeId)
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
      getOrdersByStaff: (staffId) =>
        get()
          .orders.filter((o) => o.assignedStaffId === staffId)
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
      getOrderById: (id) => get().orders.find((o) => o.id === id),
      updateOrderStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),
      assignStaff: (orderId, staffId, staffName) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, assignedStaffId: staffId, assignedStaffName: staffName, status: 'assigned' } : o
          ),
        })),
      addServiceLog: (orderId, log) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, serviceLogs: [...o.serviceLogs, log] } : o
          ),
        })),
      updateServiceLog: (orderId, logId, updates, editRecord) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  serviceLogs: o.serviceLogs.map((l) =>
                    l.id === logId
                      ? {
                          ...l,
                          ...updates,
                          photos: [...(l.photos || []), ...(updates.photos || [])],
                          editHistory: [
                            ...(l.editHistory || []),
                            editRecord || {
                              timestamp: new Date().toISOString(),
                              oldContent: l.content,
                              newContent: updates.content,
                              addedPhotos: updates.photos,
                            },
                          ],
                        }
                      : l
                  ),
                }
              : o
          ),
        })),
      addOrder: (order) => set((state) => ({ orders: [...state.orders, order] })),
      reset: () => set({ orders: mockOrders }),
    }),
    {
      name: 'petcare-order-store',
      version: 1,
    }
  )
);
