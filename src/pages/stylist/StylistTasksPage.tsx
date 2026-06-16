import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Timer,
  UserCheck,
  Sparkles,
  Calendar,
  Scan,
  Camera,
  Star,
  ChevronRight,
  Repeat,
  HandCoins,
  PawPrint,
  AlertTriangle,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { useAuthStore } from '@/stores/authStore';
import { mockPets, mockStaff } from '@/data/mockData';
import type { BookingOrder } from '@/types';
import { ORDER_STATUS_LABEL } from '@/types';
import { StarRating, EmptyState } from '@/components/ui/Badges';
import { format, differenceInMinutes } from 'date-fns';
import { clsx } from 'clsx';

type TabKey = 'pending' | 'in_service' | 'completed' | 'cancelled';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: typeof Clock;
  filter: (o: BookingOrder) => boolean;
}

const TABS_BASE: { key: TabKey; label: string; icon: typeof Clock; baseFilter: (o: BookingOrder) => boolean }[] = [
  {
    key: 'pending',
    label: '待接单',
    icon: Timer,
    baseFilter: (o) => o.status === 'assigned' || o.status === 'confirmed',
  },
  {
    key: 'in_service',
    label: '进行中',
    icon: Sparkles,
    baseFilter: (o) => o.status === 'in_service',
  },
  {
    key: 'completed',
    label: '已完成',
    icon: CheckCircle2,
    baseFilter: (o) => o.status === 'completed',
  },
  {
    key: 'cancelled',
    label: '已取消',
    icon: XCircle,
    baseFilter: (o) => o.status === 'cancelled' || o.status === 'refunded',
  },
];

const getPetPhotos = (petId: string) => {
  const pet = mockPets.find((p) => p.id === petId);
  return pet?.photos || [];
};

const getCountdown = (startTime: string) => {
  const now = new Date();
  const start = new Date(startTime);
  const diff = differenceInMinutes(start, now);
  if (diff <= 0) return { text: '已超时', urgent: true, expired: true };
  if (diff <= 30) return { text: `${diff}分钟后到店`, urgent: true, expired: false };
  if (diff <= 60) return { text: `${diff}分钟后到店`, urgent: false, expired: false };
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return { text: `${hours}小时${mins}分`, urgent: false, expired: false };
};

const groomingSteps = ['接宠', '洗澡', '修剪', '吹干', '造型', '完成'];

export default function StylistTasksPage() {
  const navigate = useNavigate();
  const orders = useOrderStore((s) => s.orders);
  const currentUser = useAuthStore((s) => s.currentUser);
  const STYLIST_ID = currentUser?.id || 'u_003';
  const staffInfo = mockStaff.find((s) => s.id === STYLIST_ID);
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const TABS = useMemo<TabConfig[]>(() => {
    return TABS_BASE.map((t) => ({
      key: t.key,
      label: t.label,
      icon: t.icon,
      filter: (o) => t.baseFilter(o) && o.assignedStaffId === STYLIST_ID,
    }));
  }, [STYLIST_ID]);

  const myOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.assignedStaffId === STYLIST_ID) return true;
      return false;
    });
  }, [orders, STYLIST_ID]);

  const todayStr = '2026-06-16';
  const todayOrders = useMemo(
    () => myOrders.filter((o) => new Date(o.startTime).toISOString().split('T')[0] === todayStr),
    [myOrders],
  );

  const stats = useMemo(() => {
    return {
      today: todayOrders.length,
      inService: todayOrders.filter((o) => o.status === 'in_service').length,
      completed: myOrders.filter((o) => o.status === 'completed').length,
    };
  }, [todayOrders, myOrders]);

  const activeTabConfig = TABS.find((t) => t.key === activeTab)!;
  const filteredOrders = myOrders.filter(activeTabConfig.filter);

  const counts: Record<TabKey, number> = {
    pending: myOrders.filter(TABS[0].filter).length,
    in_service: myOrders.filter(TABS[1].filter).length,
    completed: myOrders.filter(TABS[2].filter).length,
    cancelled: myOrders.filter(TABS[3].filter).length,
  };

  const statCards = [
    {
      label: '今日任务',
      value: stats.today,
      icon: ClipboardList,
      gradient: 'from-primary-500 to-primary-400',
      lightBg: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: '进行中',
      value: stats.inService,
      icon: Sparkles,
      gradient: 'from-accent-mint to-teal-400',
      lightBg: 'bg-teal-50',
      textColor: 'text-teal-600',
    },
    {
      label: '已完成',
      value: stats.completed,
      icon: CheckCircle2,
      gradient: 'from-amber-500 to-yellow-400',
      lightBg: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
  ];

  const renderPendingCard = (order: BookingOrder, index: number) => {
    const countdown = getCountdown(order.startTime);
    const photos = getPetPhotos(order.petId);
    const offset = index * 12;

    return (
      <motion.div
        key={order.id}
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{
          opacity: 1,
          y: -offset,
          scale: 1 - index * 0.02,
          zIndex: 100 - index,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 24, delay: index * 0.05 }}
        whileHover={{ y: -offset - 8, scale: 1.01 }}
        className={clsx(
          'relative bg-white rounded-3xl border shadow-card cursor-pointer',
          index === 0
            ? 'border-primary-200 shadow-floating'
            : 'border-secondary-100',
        )}
        style={{ marginTop: index === 0 ? 0 : -60 }}
        onClick={() => navigate(`/stylist/tasks/${order.id}/checkin`)}
      >
        {index === 0 && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
            <span className="px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-primary-400 shadow-glow">
              待接单 · 置顶
            </span>
          </div>
        )}
        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 ring-2 ring-white shadow-soft">
                {photos[0] ? (
                  <img src={photos[0]} alt={order.petName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                    <PawPrint className="w-8 h-8 text-primary-400" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg text-secondary-800">{order.petName}</h3>
                  <span className="text-xs text-secondary-400">
                    {order.petBreed} · {order.petWeight}kg
                  </span>
                </div>
                <div className="text-sm text-secondary-500 mt-0.5">{order.orderNo}</div>
                <div className="flex items-center gap-1.5 mt-1 text-xs text-secondary-400">
                  <UserCheck className="w-3 h-3" />
                  {order.ownerName} · {order.ownerPhone}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div
                className={clsx(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-bold',
                  countdown.urgent
                    ? 'bg-accent-coral/10 text-accent-coral animate-pulse'
                    : 'bg-primary-50 text-primary-600',
                )}
              >
                <Timer className="w-4 h-4" />
                {countdown.text}
              </div>
              <div className="text-xs text-secondary-400 mt-2">
                {format(new Date(order.startTime), 'HH:mm')} 到店
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4 p-3 bg-secondary-50 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
              {order.serviceType === 'grooming' ? (
                <Sparkles className="w-5 h-5 text-primary-500" />
              ) : (
                <HandCoins className="w-5 h-5 text-primary-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-secondary-400">
                {order.serviceType === 'grooming' ? '美容服务' : '寄养服务'}
              </div>
              <div className="font-semibold text-secondary-700 truncate">
                {order.services.join('、')}
              </div>
            </div>
          </div>

          {index === 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex gap-3 pt-2"
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/stylist/tasks/${order.id}/checkin`);
                }}
                className="flex-1 py-3 rounded-2xl font-bold text-white bg-gradient-to-r from-primary-500 to-primary-400 shadow-glow hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                立即接单
              </button>
              <button
                onClick={(e) => e.stopPropagation()}
                className="px-5 py-3 rounded-2xl font-bold text-secondary-600 bg-secondary-50 hover:bg-secondary-100 transition-all flex items-center justify-center gap-2 border border-secondary-100"
              >
                <Repeat className="w-5 h-5" />
                转派
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  };

  const renderInServiceCard = (order: BookingOrder) => {
    const photos = getPetPhotos(order.petId);
    const progress = Math.min(50, (order.serviceLogs.filter((l) => l.type === 'progress' || l.type === 'photo').length + 1) * 25);
    const currentStep = Math.floor(progress / 20);

    return (
      <motion.div
        key={order.id}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        whileHover={{ y: -4 }}
        className="bg-white rounded-3xl border border-primary-200 shadow-floating overflow-hidden cursor-pointer"
        onClick={() => navigate(`/stylist/tasks/${order.id}/progress`)}
      >
        <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary-50 to-secondary-50">
          {photos[0] && (
            <img src={photos[0]} alt={order.petName} className="w-full h-full object-cover" />
          )}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="px-3 py-1.5 rounded-full text-xs font-bold text-white bg-primary-500/90 backdrop-blur-sm flex items-center gap-1.5 shadow-glow">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              服务中
            </span>
            <span className="px-3 py-1.5 rounded-full text-xs font-bold text-secondary-700 bg-white/90 backdrop-blur-sm">
              {order.serviceType === 'grooming' ? '美容' : '寄养'}
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
            <div className="flex items-end justify-between text-white">
              <div>
                <div className="text-2xl font-bold">{order.petName}</div>
                <div className="text-sm opacity-90">{order.petBreed}</div>
              </div>
              <div className="text-right">
                <div className="text-xs opacity-80">预计完成</div>
                <div className="font-bold">{format(new Date(order.endTime), 'HH:mm')}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-secondary-700">服务进度</span>
              <span className="text-sm font-bold text-primary-600">{progress}%</span>
            </div>
            <div className="h-2.5 bg-secondary-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-primary-500 to-accent-mint rounded-full"
              />
            </div>
            <div className="flex justify-between mt-2">
              {groomingSteps.map((step, i) => (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div
                    className={clsx(
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                      i < currentStep
                        ? 'bg-emerald-500 text-white'
                        : i === currentStep
                        ? 'bg-primary-500 text-white ring-4 ring-primary-100'
                        : 'bg-secondary-100 text-secondary-400',
                    )}
                  >
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  <span
                    className={clsx(
                      'text-[10px] mt-1 font-medium',
                      i <= currentStep ? 'text-secondary-600' : 'text-secondary-400',
                    )}
                  >
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/stylist/tasks/${order.id}/checkin`);
              }}
              className="flex-1 py-3 rounded-2xl font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-all flex items-center justify-center gap-2"
            >
              <Scan className="w-4 h-4" />
              扫码录入
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/stylist/tasks/${order.id}/progress`);
              }}
              className="flex-1 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-400 hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              上传进度
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderCompletedCard = (order: BookingOrder) => {
    const photos = getPetPhotos(order.petId);

    return (
      <motion.div
        key={order.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        whileHover={{ x: 4, backgroundColor: '#FFF8F3' }}
        className="bg-white rounded-2xl border border-secondary-100 p-4 flex items-center gap-4 cursor-pointer hover:shadow-soft transition-all"
        onClick={() => navigate(`/stylist/tasks/${order.id}/progress`)}
      >
        <div className="w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 ring-2 ring-white shadow-soft">
          {photos[0] ? (
            <img src={photos[0]} alt={order.petName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
              <PawPrint className="w-8 h-8 text-primary-400" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-secondary-800">{order.petName}</h4>
            <span className="text-xs text-secondary-400">{order.petBreed}</span>
          </div>
          <div className="text-sm text-secondary-500 truncate mb-2">
            {order.services.join('、')}
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-secondary-400">
              <Calendar className="w-3 h-3" />
              {format(new Date(order.endTime), 'MM-dd HH:mm')} 完成
            </span>
            {order.rating && (
              <span className="flex items-center gap-1">
                <StarRating value={order.rating} />
                <span className="text-secondary-500 font-medium">{order.rating.toFixed(1)}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-secondary-400">
          <span className="font-bold text-secondary-600">¥{order.paidAmount}</span>
          <ChevronRight className="w-5 h-5" />
        </div>
      </motion.div>
    );
  };

  const renderCancelledCard = (order: BookingOrder) => {
    const photos = getPetPhotos(order.petId);

    return (
      <motion.div
        key={order.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="bg-secondary-50/50 rounded-2xl border border-secondary-100 p-4 flex items-center gap-4 opacity-75"
      >
        <div className="w-14 h-14 rounded-2xl overflow-hidden flex-shrink-0 grayscale">
          {photos[0] ? (
            <img src={photos[0]} alt={order.petName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-secondary-100 flex items-center justify-center">
              <PawPrint className="w-7 h-7 text-secondary-300" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-secondary-500">{order.petName}</h4>
            <span className="text-xs text-secondary-400">{order.orderNo}</span>
          </div>
          <div className="text-sm text-secondary-400 truncate">{order.services.join('、')}</div>
        </div>
        <span className="px-3 py-1.5 rounded-full text-xs font-semibold text-secondary-500 bg-secondary-100 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3" />
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </motion.div>
    );
  };

  const renderTabContent = () => {
    if (filteredOrders.length === 0) {
      return (
        <EmptyState
          icon={activeTabConfig.icon}
          title={`暂无${activeTabConfig.label}任务`}
          description="休息一下，或者看看其他分类的任务吧~"
        />
      );
    }

    if (activeTab === 'pending') {
      return (
        <div className="pb-8">
          {filteredOrders.slice(0, 3).map((order, i) => renderPendingCard(order, i))}
          {filteredOrders.length > 3 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-6 text-center"
            >
              <p className="text-sm text-secondary-400 mb-3">
                还有 {filteredOrders.length - 3} 个待处理任务
              </p>
              <button className="px-6 py-2.5 rounded-xl text-sm font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-all">
                展开全部
              </button>
            </motion.div>
          )}
        </div>
      );
    }

    if (activeTab === 'in_service') {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredOrders.map((order) => renderInServiceCard(order))}
        </div>
      );
    }

    if (activeTab === 'completed') {
      return <div className="space-y-3">{filteredOrders.map((order) => renderCompletedCard(order))}</div>;
    }

    return <div className="space-y-3">{filteredOrders.map((order) => renderCancelledCard(order))}</div>;
  };

  return (
    <div className="min-h-full pb-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-display font-bold text-secondary-800">任务工作台</h1>
        <p className="text-sm text-secondary-400 mt-1">{staffInfo?.name || currentUser?.name || '美容师'} · {format(now, 'yyyy年MM月dd日 EEEE')}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-3 gap-4 mb-6"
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
              className={clsx(
                'absolute top-0 right-0 w-28 h-28 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br',
                card.gradient,
              )}
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-secondary-500 font-medium">{card.label}</span>
                <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', card.lightBg)}>
                  <card.icon className={clsx('w-5 h-5', card.textColor)} />
                </div>
              </div>
              <div className="flex items-end gap-2">
                <span className={clsx('text-3xl font-bold font-display', card.textColor)}>{card.value}</span>
                <span className="text-xs text-secondary-400 mb-1">单</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all duration-300',
                isActive
                  ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                  : 'bg-white text-secondary-500 hover:bg-secondary-50 border border-secondary-100',
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {counts[tab.key] > 0 && (
                <span
                  className={clsx(
                    'px-2 py-0.5 rounded-full text-xs font-semibold',
                    isActive ? 'bg-white/20 text-white' : 'bg-secondary-100 text-secondary-500',
                  )}
                >
                  {counts[tab.key]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
        >
          {renderTabContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
