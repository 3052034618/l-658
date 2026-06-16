import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Calendar,
  Clock,
  Scissors,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Trophy,
  TrendingUp,
  BarChart3,
  Heart,
  Star,
  ChevronRight,
} from 'lucide-react';
import { mockStaff, mockPets } from '@/data/mockData';
import { useOrderStore } from '@/stores/orderStore';
import type { BookingOrder, OrderStatus } from '@/types';
import { ORDER_STATUS_LABEL } from '@/types';
import { format, differenceInMinutes } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';

type TabKey = 'assigned' | 'in_service' | 'completed';

const TABS: { key: TabKey; label: string; icon: typeof Clock; statusFilter: OrderStatus[] }[] = [
  { key: 'assigned', label: '已分配', icon: Scissors, statusFilter: ['assigned', 'confirmed'] },
  { key: 'in_service', label: '服务中', icon: Sparkles, statusFilter: ['in_service'] },
  { key: 'completed', label: '已完成', icon: Trophy, statusFilter: ['completed'] },
];

const getPetPhoto = (petId: string) => {
  const pet = mockPets.find((p) => p.id === petId);
  return pet?.photos?.[0];
};

export default function ManagerStaffDetailPage() {
  const { staffId } = useParams<{ staffId: string }>();
  const navigate = useNavigate();
  const orders = useOrderStore((s) => s.orders);
  const [activeTab, setActiveTab] = useState<TabKey>('assigned');
  const [selectedDate, setSelectedDate] = useState('2026-06-16');

  const staff = mockStaff.find((s) => s.id === staffId);
  const todayStr = selectedDate;

  const staffOrders = useMemo(() => {
    return orders.filter((o) => o.assignedStaffId === staffId);
  }, [orders, staffId]);

  const todayOrders = useMemo(() => {
    return staffOrders.filter(
      (o) => new Date(o.startTime).toISOString().split('T')[0] === todayStr
    );
  }, [staffOrders, todayStr]);

  const activeTabConfig = TABS.find((t) => t.key === activeTab)!;
  const filteredOrders = todayOrders.filter((o) => activeTabConfig.statusFilter.includes(o.status));

  const stats = useMemo(() => {
    const today = todayOrders;
    const loadPercent = Math.round((staff?.currentLoad || 0) / (staff?.maxLoad || 10) * 100);
    return {
      total: today.length,
      assigned: today.filter((o) => ['assigned', 'confirmed'].includes(o.status)).length,
      inService: today.filter((o) => o.status === 'in_service').length,
      completed: today.filter((o) => o.status === 'completed').length,
      avgDuration: today.length > 0
        ? Math.round(
            today.reduce((sum, o) => sum + differenceInMinutes(new Date(o.endTime), new Date(o.startTime)), 0) / today.length
          )
        : 0,
      loadPercent,
      efficiency: staff?.efficiency || 0,
      satisfaction: staff?.satisfaction || 0,
    };
  }, [todayOrders, staff]);

  const loadHistory = useMemo(() => {
    const hours = [];
    for (let h = 9; h <= 18; h++) {
      const hourOrders = todayOrders.filter((o) => {
        const startH = new Date(o.startTime).getHours();
        const endH = new Date(o.endTime).getHours();
        return h >= startH && h <= endH;
      });
      hours.push({
        hour: `${h.toString().padStart(2, '0')}:00`,
        load: hourOrders.length,
        maxLoad: staff?.maxLoad || 10,
      });
    }
    return hours;
  }, [todayOrders, staff]);

  const statCards = [
    {
      label: '今日任务',
      value: stats.total,
      unit: '单',
      icon: Calendar,
      gradient: 'from-primary-500 to-primary-400',
      lightBg: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: '已分配',
      value: stats.assigned,
      unit: '单',
      icon: Scissors,
      gradient: 'from-amber-500 to-orange-400',
      lightBg: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      label: '服务中',
      value: stats.inService,
      unit: '单',
      icon: Sparkles,
      gradient: 'from-accent-mint to-teal-400',
      lightBg: 'bg-teal-50',
      textColor: 'text-teal-600',
    },
    {
      label: '已完成',
      value: stats.completed,
      unit: '单',
      icon: Trophy,
      gradient: 'from-emerald-500 to-green-400',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
  ];

  const metaCards = [
    {
      label: '平均服务时长',
      value: `${stats.avgDuration}`,
      unit: '分钟',
      icon: Clock,
      color: 'from-indigo-500 to-violet-400',
      lightBg: 'bg-indigo-50',
      textColor: 'text-indigo-600',
    },
    {
      label: '工作效率',
      value: `${stats.efficiency}`,
      unit: '%',
      icon: TrendingUp,
      color: 'from-blue-500 to-sky-400',
      lightBg: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: '客户满意度',
      value: `${stats.satisfaction}`,
      unit: '%',
      icon: Heart,
      color: 'from-rose-500 to-pink-400',
      lightBg: 'bg-rose-50',
      textColor: 'text-rose-600',
    },
  ];

  if (!staff) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-secondary-400 mb-4">员工不存在</div>
        <button
          onClick={() => navigate('/manager/board')}
          className="px-4 py-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors"
        >
          返回预约看板
        </button>
      </div>
    );
  }

  const renderOrderCard = (order: BookingOrder) => {
    const petPhoto = getPetPhoto(order.petId);
    const isAssigned = ['assigned', 'confirmed'].includes(order.status);
    const isInService = order.status === 'in_service';
    const isCompleted = order.status === 'completed';

    return (
      <motion.div
        key={order.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -2 }}
        className="bg-white rounded-2xl border border-secondary-100 p-5 hover:shadow-md transition-all cursor-pointer"
        onClick={() => navigate(`/stylist/tasks/${order.id}/${isInService ? 'progress' : 'checkin'}`)}
      >
        <div className="flex items-start gap-4">
          <div className="relative w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 ring-2 ring-white shadow-soft">
            {petPhoto ? (
              <img src={petPhoto} alt={order.petName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                <span className="text-xl font-bold text-primary-400">{order.petName.charAt(0)}</span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-secondary-800">{order.petName}</h4>
                  <span className="text-xs text-secondary-400">{order.petBreed}</span>
                </div>
                <div className="text-xs text-secondary-500 mt-0.5">{order.orderNo}</div>
              </div>
              <span
                className={cn(
                  'px-2.5 py-1 rounded-full text-[10px] font-bold flex-shrink-0',
                  isAssigned && 'bg-amber-100 text-amber-700',
                  isInService && 'bg-primary-100 text-primary-700',
                  isCompleted && 'bg-emerald-100 text-emerald-700',
                )}
              >
                {ORDER_STATUS_LABEL[order.status]}
              </span>
            </div>
            <div className="text-sm text-secondary-600 mb-2 truncate">{order.services.join('、')}</div>
            <div className="flex items-center gap-3 text-xs text-secondary-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(new Date(order.startTime), 'HH:mm')}-{format(new Date(order.endTime), 'HH:mm')}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {differenceInMinutes(new Date(order.endTime), new Date(order.startTime))}分钟
              </span>
              <span className="font-semibold text-primary-600">¥{order.paidAmount}</span>
            </div>
            {order.serviceLogs.length > 0 && isInService && (
              <div className="mt-3 pt-3 border-t border-secondary-50">
                <div className="text-[10px] text-secondary-400 mb-1">最新动态</div>
                <div className="text-xs text-secondary-600 truncate">
                  {order.serviceLogs[order.serviceLogs.length - 1].content}
                </div>
              </div>
            )}
            {order.rating && isCompleted && (
              <div className="mt-3 pt-3 border-t border-secondary-50 flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    className={cn(
                      'w-3.5 h-3.5',
                      i <= order.rating ? 'fill-accent-gold text-accent-gold' : 'fill-gray-100 text-gray-200',
                    )}
                  />
                ))}
              </div>
            )}
          </div>
          <ChevronRight className="w-5 h-5 text-secondary-300 flex-shrink-0 mt-1" />
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/manager/board')}
          className="w-10 h-10 rounded-xl bg-white border border-secondary-100 flex items-center justify-center text-secondary-500 hover:bg-secondary-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-display font-bold text-secondary-800">员工任务明细</h1>
          <p className="text-sm text-secondary-400 mt-0.5">
            {staff.name} · {staff.role === 'stylist' ? '美容师' : '寄养师'} · {todayStr}
          </p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl p-6 text-white relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/10 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white/10 translate-y-1/2 -translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center ring-4 ring-white/30 overflow-hidden flex-shrink-0">
              {staff.avatar ? (
                <img src={staff.avatar} alt={staff.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold">{staff.name.charAt(0)}</span>
              )}
            </div>
            <div className="flex-1">
              <div className="text-2xl font-bold mb-1">{staff.name}</div>
              <div className="text-white/80 text-sm mb-3">
                擅长：{staff.skills.join(' · ')}
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-white/70 text-[10px] mb-0.5">当前负载</div>
                  <div className="text-xl font-bold">{stats.loadPercent}%</div>
                </div>
                <div>
                  <div className="text-white/70 text-[10px] mb-0.5">效率评分</div>
                  <div className="text-xl font-bold">{stats.efficiency}%</div>
                </div>
                <div>
                  <div className="text-white/70 text-[10px] mb-0.5">客户满意</div>
                  <div className="text-xl font-bold">{stats.satisfaction}%</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between mb-2 text-sm">
              <span className="text-white/80">当前负载 {staff?.currentLoad}/{staff?.maxLoad}</span>
              <span className="font-semibold">{stats.loadPercent}%</span>
            </div>
            <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.loadPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={cn(
                  'h-full rounded-full bg-white',
                  stats.loadPercent > 80 ? 'bg-gradient-to-r from-rose-400 to-orange-400' :
                  stats.loadPercent > 60 ? 'bg-gradient-to-r from-amber-400 to-yellow-300' :
                  'bg-gradient-to-r from-emerald-400 to-teal-300'
                )}
              />
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 + i * 0.05 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50 relative overflow-hidden"
          >
            <div
              className={cn(
                'absolute top-0 right-0 w-28 h-28 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br',
                card.gradient,
              )}
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-secondary-500 font-medium">{card.label}</span>
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', card.lightBg)}>
                  <card.icon className={cn('w-4.5 h-4.5', card.textColor)} />
                </div>
              </div>
              <div className="flex items-end gap-1">
                <span className={cn('text-2xl font-bold font-display', card.textColor)}>{card.value}</span>
                <span className="text-xs text-secondary-400 mb-1">{card.unit}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-white rounded-2xl border border-secondary-100 p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-500" />
            <span className="text-lg font-semibold text-secondary-800">当日负载变化</span>
          </div>
        </div>
        <div className="flex items-end gap-2 h-40">
          {loadHistory.map((item, idx) => (
            <div key={item.hour} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex-1 flex items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(item.load / item.maxLoad) * 100}%` }}
                  transition={{ duration: 0.5, delay: idx * 0.05 }}
                  className={cn(
                    'w-full rounded-t-lg transition-colors',
                    item.load === 0 && 'bg-secondary-100',
                    item.load > 0 && item.load <= 3 && 'bg-gradient-to-t from-emerald-400 to-teal-300',
                    item.load > 3 && item.load <= 6 && 'bg-gradient-to-t from-amber-400 to-yellow-300',
                    item.load > 6 && 'bg-gradient-to-t from-rose-400 to-orange-300'
                  )}
                />
              </div>
              <span className="text-[10px] text-secondary-400">{item.hour.substring(0, 5)}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-secondary-50">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-emerald-400" />
            <span className="text-xs text-secondary-500">低负载 (≤3单)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-amber-400" />
            <span className="text-xs text-secondary-500">中负载 (4-6单)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-rose-400" />
            <span className="text-xs text-secondary-500">高负载 ({'>'}6单)</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {metaCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 + i * 0.05 }}
            className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50"
          >
            <div className="flex items-center gap-3">
              <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', card.lightBg)}>
                <card.icon className={cn('w-6 h-6', card.textColor)} />
              </div>
              <div>
                <div className="text-xs text-secondary-400 mb-0.5">{card.label}</div>
                <div className="flex items-baseline gap-1">
                  <span className={cn('text-xl font-bold font-display', card.textColor)}>{card.value}</span>
                  <span className="text-xs text-secondary-400">{card.unit}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
      >
        <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            const count = todayOrders.filter((o) => tab.statusFilter.includes(o.status)).length;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300',
                  isActive
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'bg-white text-secondary-500 hover:bg-secondary-50 border border-secondary-100',
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-semibold',
                      isActive ? 'bg-white/20 text-white' : 'bg-secondary-100 text-secondary-500',
                    )}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-secondary-100 p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-secondary-50 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-secondary-200" />
            </div>
            <div className="text-sm text-secondary-400">暂无{activeTabConfig.label}的任务</div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => renderOrderCard(order))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
