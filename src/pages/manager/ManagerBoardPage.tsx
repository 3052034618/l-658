import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarDays,
  Scissors,
  Home,
  AlertTriangle,
  Clock,
  CheckCircle2,
  UserCircle2,
  PawPrint,
} from 'lucide-react';
import { mockStaff } from '@/data/mockData';
import { useOrderStore } from '@/stores/orderStore';
import type { BookingOrder, OrderStatus } from '@/types';
import { ORDER_STATUS_LABEL } from '@/types';
import { cn } from '@/lib/utils';

const TIMELINE_START = 9;
const TIMELINE_END = 18;
const TIME_SLOT_MINUTES = 30;
const SLOT_WIDTH = 80;

const STATUS_COLOR_MAP: Record<OrderStatus, { bg: string; border: string; text: string; dot: string }> = {
  pending: { bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-700', dot: 'bg-amber-500' },
  confirmed: { bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-700', dot: 'bg-blue-500' },
  assigned: { bg: 'bg-indigo-50', border: 'border-indigo-300', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  in_service: { bg: 'bg-primary-50', border: 'border-primary-400', text: 'text-primary-700', dot: 'bg-primary-500' },
  completed: { bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  cancelled: { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-600', dot: 'bg-gray-400' },
  refunding: { bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-700', dot: 'bg-orange-500' },
  refunded: { bg: 'bg-purple-50', border: 'border-purple-300', text: 'text-purple-700', dot: 'bg-purple-500' },
};

type ServiceFilter = 'all' | 'boarding' | 'grooming';

export default function ManagerBoardPage() {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState('2026-06-16');
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('all');
  const orders = useOrderStore((s) => s.orders);

  const timeSlots = useMemo(() => {
    const slots: { label: string; value: number }[] = [];
    for (let h = TIMELINE_START; h <= TIMELINE_END; h++) {
      slots.push({ label: `${h.toString().padStart(2, '0')}:00`, value: h * 60 });
      if (h < TIMELINE_END) {
        slots.push({ label: `${h.toString().padStart(2, '0')}:30`, value: h * 60 + 30 });
      }
    }
    return slots;
  }, []);

  const todayOrders = useMemo(() => {
    return orders.filter((o) => {
      const orderDate = new Date(o.startTime).toISOString().split('T')[0];
      const dateMatch = orderDate === selectedDate;
      const serviceMatch = serviceFilter === 'all' || o.serviceType === serviceFilter;
      return dateMatch && serviceMatch;
    });
  }, [orders, selectedDate, serviceFilter]);

  const stats = useMemo(() => {
    const today = orders.filter(
      (o) => new Date(o.startTime).toISOString().split('T')[0] === selectedDate,
    );
    return {
      total: today.length,
      inService: today.filter((o) => o.status === 'in_service').length,
      pending: today.filter((o) => o.status === 'confirmed' && !o.assignedStaffId).length,
      alerts: 2,
    };
  }, [orders, selectedDate]);

  const getOrderPosition = (order: BookingOrder) => {
    const start = new Date(order.startTime);
    const end = new Date(order.endTime);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    const timelineStartMinutes = TIMELINE_START * 60;
    const totalTimelineMinutes = (TIMELINE_END - TIMELINE_START) * 60;

    const left = Math.max(0, ((startMinutes - timelineStartMinutes) / totalTimelineMinutes) * 100);
    const right = Math.min(100, ((endMinutes - timelineStartMinutes) / totalTimelineMinutes) * 100);

    return { left: `${left}%`, width: `${Math.max(right - left, 8)}%` };
  };

  const statCards = [
    {
      label: '今日预约',
      value: stats.total,
      icon: CalendarDays,
      gradient: 'from-primary-500 to-primary-400',
      lightBg: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: '进行中',
      value: stats.inService,
      icon: CheckCircle2,
      gradient: 'from-accent-mint to-teal-400',
      lightBg: 'bg-teal-50',
      textColor: 'text-teal-600',
    },
    {
      label: '待分配',
      value: stats.pending,
      icon: Clock,
      gradient: 'from-accent-gold to-amber-400',
      lightBg: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      label: '异常告警',
      value: stats.alerts,
      icon: AlertTriangle,
      gradient: 'from-accent-coral to-rose-400',
      lightBg: 'bg-rose-50',
      textColor: 'text-rose-600',
    },
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50 relative overflow-hidden"
          >
            <div
              className={cn(
                'absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br',
                card.gradient,
              )}
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-secondary-500 font-medium">{card.label}</span>
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', card.lightBg)}>
                  <card.icon className={cn('w-5 h-5', card.textColor)} />
                </div>
              </div>
              <div className="flex items-end gap-2">
                <span className={cn('text-3xl font-bold font-display', card.textColor)}>{card.value}</span>
                <span className="text-xs text-secondary-400 mb-1">单</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-secondary-200 bg-secondary-50 text-secondary-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex items-center gap-2 p-1.5 bg-secondary-50 rounded-xl">
            {[
              { key: 'all', label: '全部', icon: null },
              { key: 'boarding', label: '寄养', icon: Home },
              { key: 'grooming', label: '美容', icon: Scissors },
            ].map((f) => (
              <button
                key={f.key}
                onClick={() => setServiceFilter(f.key as ServiceFilter)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  serviceFilter === f.key
                    ? 'bg-white text-primary-600 shadow-soft'
                    : 'text-secondary-500 hover:text-secondary-700 hover:bg-white/60',
                )}
              >
                {f.icon && <f.icon className="w-4 h-4" />}
                {f.label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-4 text-xs text-secondary-400">
            {(Object.entries(STATUS_COLOR_MAP) as [OrderStatus, typeof STATUS_COLOR_MAP[OrderStatus]][])
              .filter(([k]) => ['in_service', 'assigned', 'confirmed', 'completed'].includes(k))
              .map(([status, colors]) => (
                <div key={status} className="flex items-center gap-1.5">
                  <span className={cn('w-2.5 h-2.5 rounded-full', colors.dot)} />
                  <span>{ORDER_STATUS_LABEL[status]}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="relative overflow-x-auto pb-2">
          <div
            className="relative min-w-[900px]"
            style={{ height: `${60 + todayOrders.length * 70}px` }}
          >
            <div className="flex border-b border-secondary-100 sticky top-0 bg-white z-10">
              <div className="w-40 flex-shrink-0 px-4 py-3 text-xs font-semibold text-secondary-400 uppercase tracking-wider">
                美容师
              </div>
              <div className="flex-1 relative">
                <div className="flex">
                  {timeSlots.map((slot, idx) => (
                    <div
                      key={slot.label}
                      className={cn(
                        'flex-shrink-0 py-3 text-center text-xs font-medium border-l border-secondary-100/60',
                        idx % 2 === 0 ? 'text-secondary-600' : 'text-secondary-400',
                      )}
                      style={{ width: `${100 / timeSlots.length}%` }}
                    >
                      {idx % 2 === 0 ? slot.label : ''}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {mockStaff
              .filter((s) => s.role === 'stylist')
              .map((staff, rowIdx) => (
                <div key={staff.id} className="flex border-b border-secondary-50">
                  <div
                    onClick={() => navigate(`/manager/staff/${staff.id}`)}
                    className="w-40 flex-shrink-0 px-4 py-4 flex items-center gap-3 border-r border-secondary-50 cursor-pointer hover:bg-primary-50/50 transition-colors group"
                  >
                    <img
                      src={staff.avatar}
                      alt={staff.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-primary-100 group-hover:ring-primary-300 transition-all"
                    />
                    <div>
                      <div className="text-sm font-semibold text-secondary-700 group-hover:text-primary-600 transition-colors">{staff.name}</div>
                      <div className="text-xs text-secondary-400">
                        {staff.currentLoad}/{staff.maxLoad} 任务
                      </div>
                    </div>
                  </div>
                  <div className="flex-1 relative py-4" style={{ minHeight: '60px' }}>
                    <div className="absolute inset-y-0 left-0 right-0 flex">
                      {timeSlots.map((slot, idx) => (
                        <div
                          key={slot.label}
                          className={cn(
                            'flex-shrink-0 border-l h-full',
                            idx % 2 === 0 ? 'border-secondary-100/60' : 'border-secondary-50',
                          )}
                          style={{ width: `${100 / timeSlots.length}%` }}
                        />
                      ))}
                    </div>
                    {todayOrders
                      .filter((o) => o.assignedStaffId === staff.id)
                      .map((order, i) => {
                        const pos = getOrderPosition(order);
                        const colors = STATUS_COLOR_MAP[order.status];
                        return (
                          <motion.div
                            key={order.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3, delay: rowIdx * 0.05 + i * 0.05 }}
                            whileHover={{
                              scale: 1.03,
                              y: -2,
                              boxShadow: '0 12px 32px rgba(26, 58, 74, 0.18)',
                              zIndex: 20,
                              transition: { duration: 0.2 },
                            }}
                            className={cn(
                              'absolute top-4 h-12 rounded-xl border-2 px-3 py-1.5 cursor-pointer overflow-hidden shadow-soft backdrop-blur-sm',
                              colors.bg,
                              colors.border,
                            )}
                            style={{ ...pos, zIndex: 10 }}
                          >
                            <div className="flex items-center gap-2 h-full">
                              <div className={cn('w-1.5 h-6 rounded-full', colors.dot)} />
                              <div className="min-w-0 flex-1">
                                <div className={cn('text-xs font-bold truncate', colors.text)}>
                                  {order.orderNo.slice(-6)} · {order.petName}
                                </div>
                                <div className="flex items-center gap-1 text-[10px] text-secondary-500 truncate">
                                  {order.serviceType === 'grooming' ? (
                                    <Scissors className="w-2.5 h-2.5" />
                                  ) : (
                                    <Home className="w-2.5 h-2.5" />
                                  )}
                                  <span className="truncate">{order.services[0]}</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                  </div>
                </div>
              ))}

            <div className="flex border-b border-secondary-50">
              <div className="w-40 flex-shrink-0 px-4 py-4 flex items-center gap-3 border-r border-secondary-50 bg-secondary-50/50">
                <div className="w-9 h-9 rounded-full bg-secondary-100 flex items-center justify-center">
                  <PawPrint className="w-5 h-5 text-secondary-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-secondary-500">待分配</div>
                  <div className="text-xs text-secondary-400">未指派员工</div>
                </div>
              </div>
              <div className="flex-1 relative py-4" style={{ minHeight: '60px' }}>
                <div className="absolute inset-y-0 left-0 right-0 flex">
                  {timeSlots.map((slot, idx) => (
                    <div
                      key={slot.label}
                      className={cn(
                        'flex-shrink-0 border-l h-full',
                        idx % 2 === 0 ? 'border-secondary-100/60' : 'border-secondary-50',
                      )}
                      style={{ width: `${100 / timeSlots.length}%` }}
                    />
                  ))}
                </div>
                {todayOrders
                  .filter((o) => !o.assignedStaffId)
                  .map((order, i) => {
                    const pos = getOrderPosition(order);
                    const colors = STATUS_COLOR_MAP.confirmed;
                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: i * 0.05 }}
                        whileHover={{
                          scale: 1.03,
                          y: -2,
                          boxShadow: '0 12px 32px rgba(255, 122, 69, 0.2)',
                          zIndex: 20,
                          transition: { duration: 0.2 },
                        }}
                        className={cn(
                          'absolute top-4 h-12 rounded-xl border-2 border-dashed px-3 py-1.5 cursor-pointer overflow-hidden',
                          colors.bg,
                          colors.border,
                        )}
                        style={{ ...pos, zIndex: 10 }}
                      >
                        <div className="flex items-center gap-2 h-full">
                          <div className="w-1.5 h-6 rounded-full bg-blue-400" />
                          <div className="min-w-0 flex-1">
                            <div className={cn('text-xs font-bold truncate flex items-center gap-1', colors.text)}>
                              <UserCircle2 className="w-3 h-3" />
                              {order.orderNo.slice(-6)} · {order.petName}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-secondary-500 truncate">
                              {order.serviceType === 'grooming' ? (
                                <Scissors className="w-2.5 h-2.5" />
                              ) : (
                                <Home className="w-2.5 h-2.5" />
                              )}
                              <span className="truncate">待分配 · {order.services[0]}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
