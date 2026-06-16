import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  UserCheck,
  Sparkles,
  Trophy,
  Calendar,
  MapPin,
  ChevronRight,
  MessageSquare,
  RefreshCcw,
  PackageSearch,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { StatusBadge } from '@/components/ui/Badges';
import { EmptyState } from '@/components/ui/Badges';
import type { BookingOrder, OrderStatus } from '@/types';
import { format } from 'date-fns';
import { clsx } from 'clsx';

type TabKey = 'all' | 'pending' | 'in_progress' | 'review' | 'completed';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: typeof Clock;
  filter: (o: BookingOrder) => boolean;
}

const TABS: TabConfig[] = [
  {
    key: 'all',
    label: '全部',
    icon: PackageSearch,
    filter: () => true,
  },
  {
    key: 'pending',
    label: '待确认',
    icon: Clock,
    filter: (o) => o.status === 'pending' || o.status === 'confirmed',
  },
  {
    key: 'in_progress',
    label: '进行中',
    icon: Sparkles,
    filter: (o) => o.status === 'assigned' || o.status === 'in_service',
  },
  {
    key: 'review',
    label: '待评价',
    icon: MessageSquare,
    filter: (o) => o.status === 'completed' && !o.rating,
  },
  {
    key: 'completed',
    label: '已完成',
    icon: Trophy,
    filter: (o) => o.status === 'completed' && !!o.rating,
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
};

export default function OwnerOrdersPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const getOrdersByOwner = useOrderStore((s) => s.getOrdersByOwner);
  const orders = getOrdersByOwner('u_001');

  const activeTabConfig = TABS.find((t) => t.key === activeTab)!;
  const filteredOrders = orders.filter(activeTabConfig.filter);

  const counts: Record<TabKey, number> = {
    all: orders.length,
    pending: orders.filter(TABS[1].filter).length,
    in_progress: orders.filter(TABS[2].filter).length,
    review: orders.filter(TABS[3].filter).length,
    completed: orders.filter(TABS[4].filter).length,
  };

  const canRefund = (order: BookingOrder) => {
    return ['confirmed', 'assigned', 'in_service'].includes(order.status);
  };

  const canReview = (order: BookingOrder) => {
    return order.status === 'completed' && !order.rating;
  };

  const formatDateRange = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    const sameDay = s.toDateString() === e.toDateString();
    if (sameDay) {
      return `${format(s, 'MM月dd日')} ${format(s, 'HH:mm')}-${format(e, 'HH:mm')}`;
    }
    return `${format(s, 'MM月dd日 HH:mm')} - ${format(e, 'MM月dd日 HH:mm')}`;
  };

  return (
    <div className="min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800">我的订单</h1>
          <p className="text-sm text-secondary-400 mt-1">共 {orders.length} 个订单</p>
        </div>
      </div>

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
                  : 'bg-white text-secondary-500 hover:bg-secondary-50 border border-secondary-100'
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {counts[tab.key] > 0 && (
                <span
                  className={clsx(
                    'px-2 py-0.5 rounded-full text-xs font-semibold',
                    isActive ? 'bg-white/20 text-white' : 'bg-secondary-100 text-secondary-500'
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
        {filteredOrders.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <EmptyState
              icon={PackageSearch}
              title="暂无订单"
              description={`当前分类下还没有订单哦，快去预约心仪的服务吧~`}
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            variants={container}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {filteredOrders.map((order) => (
              <motion.div
                key={order.id}
                variants={item}
                layout
                className="bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:shadow-floating hover:border-primary-200 transition-all duration-300 cursor-pointer group"
                onClick={() => navigate(`/owner/orders/${order.id}`)}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                        <span className="text-2xl font-display font-bold text-primary-600">
                          {order.petName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg text-secondary-800">
                            {order.petName}
                          </h3>
                          <span className="text-xs text-secondary-400">
                            {order.petBreed} · {order.petWeight}kg
                          </span>
                        </div>
                        <div className="text-sm text-secondary-500 mt-0.5">
                          订单号 {order.orderNo}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center gap-2.5 text-sm">
                      <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-primary-500" />
                      </div>
                      <div>
                        <div className="text-secondary-400 text-xs">服务项目</div>
                        <div className="text-secondary-700 font-medium">
                          {order.services.join('、')}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm">
                      <div className="w-8 h-8 rounded-lg bg-secondary-50 flex items-center justify-center flex-shrink-0">
                        <Calendar className="w-4 h-4 text-secondary-500" />
                      </div>
                      <div>
                        <div className="text-secondary-400 text-xs">服务时间</div>
                        <div className="text-secondary-700 font-medium">
                          {formatDateRange(order.startTime, order.endTime)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-sm">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
                        <MapPin className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div>
                        <div className="text-secondary-400 text-xs">服务门店</div>
                        <div className="text-secondary-700 font-medium">{order.storeName}</div>
                      </div>
                    </div>
                    {order.assignedStaffName && (
                      <div className="flex items-center gap-2.5 text-sm">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
                          <UserCheck className="w-4 h-4 text-indigo-500" />
                        </div>
                        <div>
                          <div className="text-secondary-400 text-xs">服务人员</div>
                          <div className="text-secondary-700 font-medium">
                            {order.assignedStaffName}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-secondary-50">
                    <div className="flex items-baseline gap-1">
                      <span className="text-secondary-400 text-sm">实付</span>
                      <span className="text-2xl font-display font-bold text-primary-600">
                        ¥{order.paidAmount}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {canRefund(order) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/owner/refund/${order.id}`);
                          }}
                          className="px-4 py-2 rounded-xl text-sm font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors flex items-center gap-1.5"
                        >
                          <RefreshCcw className="w-4 h-4" />
                          申请退款
                        </button>
                      )}
                      {canReview(order) && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/owner/orders/${order.id}?action=review`);
                          }}
                          className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-accent-gold to-amber-500 hover:shadow-lg hover:shadow-accent-gold/30 transition-all flex items-center gap-1.5"
                        >
                          <MessageSquare className="w-4 h-4" />
                          去评价
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/owner/orders/${order.id}`);
                        }}
                        className="px-4 py-2 rounded-xl text-sm font-medium text-primary-600 bg-primary-50 hover:bg-primary-100 transition-colors flex items-center gap-1 group-hover:gap-2"
                      >
                        查看详情
                        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
