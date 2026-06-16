import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  Star,
  Zap,
  Heart,
  Sparkles,
  Check,
  ArrowRightLeft,
  Scissors,
  Home,
  Clock,
  PawPrint,
  Gauge,
  Award,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { useMessageStore } from '@/stores/messageStore';
import { mockStaff } from '@/data/mockData';
import type { BookingOrder, Staff } from '@/types';
import { cn } from '@/lib/utils';

interface StaffMatch {
  staff: Staff;
  score: number;
  matchReasons: string[];
}

function calculateMatchScore(order: BookingOrder, staff: Staff): StaffMatch {
  const reasons: string[] = [];
  let score = 0;

  const roleMatch =
    (order.serviceType === 'grooming' && staff.role === 'stylist') ||
    (order.serviceType === 'boarding' && staff.role === 'boarder');
  if (roleMatch) {
    score += 30;
    reasons.push('岗位匹配');
  }

  const skillKeywords = order.services.join(' ');
  const matchedSkills = staff.skills.filter((s) =>
    skillKeywords.includes(s.slice(0, 2)) || s.includes(order.petBreed.slice(0, 2)),
  );
  if (matchedSkills.length > 0) {
    score += matchedSkills.length * 8;
    reasons.push(`技能匹配: ${matchedSkills[0]}`);
  }

  const loadRatio = staff.currentLoad / staff.maxLoad;
  if (loadRatio < 0.5) {
    score += 25;
    reasons.push('负载充裕');
  } else if (loadRatio < 0.75) {
    score += 15;
    reasons.push('负载适中');
  } else if (loadRatio >= 1) {
    score -= 20;
    reasons.push('已满负荷');
  }

  score += Math.round(staff.efficiency * 0.2);
  score += Math.round(staff.satisfaction * 4);
  if (staff.satisfaction >= 4.8) reasons.push('高满意度');

  score = Math.max(0, Math.min(100, score));

  return { staff, score, matchReasons: reasons.slice(0, 3) };
}

export default function ManagerDispatchPage() {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const orders = useOrderStore((s) => s.orders);
  const assignStaff = useOrderStore((s) => s.assignStaff);
  const pushNotification = useMessageStore((s) => s.pushNotification);

  const pendingOrders = useMemo(() => {
    return orders.filter(
      (o) => (o.status === 'confirmed' || o.status === 'pending') && !o.assignedStaffId,
    );
  }, [orders]);

  const selectedOrder = useMemo(
    () => pendingOrders.find((o) => o.id === selectedOrderId) || pendingOrders[0] || null,
    [pendingOrders, selectedOrderId],
  );

  const staffRecommendations = useMemo<StaffMatch[]>(() => {
    if (!selectedOrder) return [];
    return mockStaff
      .map((s) => calculateMatchScore(selectedOrder, s))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [selectedOrder, orders]);

  const handleAssign = (orderId: string, staffId: string) => {
    const staff = mockStaff.find((s) => s.id === staffId);
    if (!staff) return;
    const order = orders.find((o) => o.id === orderId);
    assignStaff(orderId, staffId, staff.name);
    pushNotification({
      userId: staffId,
      type: 'task',
      title: '您有新的任务分配',
      content: `订单号 ${order?.orderNo}：${order?.petBreed} ${order?.petName}，${order?.services.join('、')}，请及时查看。`,
      relatedId: orderId,
      relatedType: 'order',
    });
    pushNotification({
      userId: order?.ownerId || '',
      type: 'booking',
      title: '服务人员已分配',
      content: `您的订单 ${order?.orderNo} 已分配给${staff.role === 'stylist' ? '美容师' : '寄养师'}${staff.name}，届时将为您的宠物提供服务。`,
      relatedId: orderId,
      relatedType: 'order',
    });
    setSelectedOrderId(null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 60) return 'text-primary-600 bg-primary-50 border-primary-200';
    if (score >= 40) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-gray-600 bg-gray-50 border-gray-200';
  };

  const getLoadColor = (ratio: number) => {
    if (ratio >= 1) return 'bg-accent-coral';
    if (ratio >= 0.75) return 'bg-accent-gold';
    return 'bg-accent-mint';
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
        className="xl:col-span-2 space-y-6"
      >
        <div className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-secondary-800">待分配任务</h2>
                <p className="text-sm text-secondary-400">共 {pendingOrders.length} 个订单等待分配</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-200">
              <Clock className="w-4 h-4 text-amber-600" />
              <span className="text-sm font-semibold text-amber-700">{pendingOrders.length} 待处理</span>
            </div>
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-2">
            {pendingOrders.length === 0 ? (
              <div className="py-16 text-center text-secondary-400">
                <Check className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
                <p className="font-medium">所有订单已分配完成 🎉</p>
              </div>
            ) : (
              pendingOrders.map((order, i) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.06 }}
                  whileHover={{ scale: 1.005, transition: { duration: 0.15 } }}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={cn(
                    'p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200',
                    selectedOrder?.id === order.id
                      ? 'border-primary-400 bg-primary-50/50 shadow-glow'
                      : 'border-secondary-100 bg-white hover:border-primary-200 hover:bg-primary-50/30',
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={cn(
                        'w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0',
                        order.serviceType === 'grooming'
                          ? 'bg-gradient-to-br from-primary-400 to-primary-600'
                          : 'bg-gradient-to-br from-secondary-400 to-secondary-600',
                      )}
                    >
                      {order.serviceType === 'grooming' ? (
                        <Scissors className="w-6 h-6 text-white" />
                      ) : (
                        <Home className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-secondary-800">{order.orderNo}</span>
                        <span className="text-xs font-medium text-secondary-400">
                          {new Date(order.startTime).toLocaleString('zh-CN', {
                            month: 'numeric',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-secondary-700">
                          <PawPrint className="w-3.5 h-3.5 text-primary-500" />
                          {order.petName}
                        </span>
                        <span className="text-xs text-secondary-400">· {order.petBreed}</span>
                        <span className="text-xs text-secondary-400">· {order.petWeight}kg</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {order.services.map((svc) => (
                          <span
                            key={svc}
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-secondary-50 text-xs font-medium text-secondary-600"
                          >
                            {svc}
                          </span>
                        ))}
                      </div>
                    </div>
                    <ChevronRight
                      className={cn(
                        'w-5 h-5 flex-shrink-0 transition-colors',
                        selectedOrder?.id === order.id ? 'text-primary-500' : 'text-secondary-300',
                      )}
                    />
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="space-y-6"
      >
        <div className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-secondary-50 flex items-center justify-center">
              <Gauge className="w-5 h-5 text-secondary-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-secondary-800">员工负载</h2>
              <p className="text-sm text-secondary-400">实时工作状态</p>
            </div>
          </div>

          <div className="space-y-4">
            {mockStaff.map((staff, i) => {
              const ratio = staff.currentLoad / staff.maxLoad;
              return (
                <motion.div
                  key={staff.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + i * 0.05 }}
                  className="p-3 rounded-xl bg-secondary-50/60"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={staff.avatar}
                      alt={staff.name}
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-white shadow-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm text-secondary-800">{staff.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white text-secondary-500 border border-secondary-200">
                          {staff.role === 'stylist' ? '美容师' : '寄养师'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star className="w-3 h-3 text-accent-gold fill-accent-gold" />
                        <span className="text-[11px] font-medium text-secondary-600">
                          {staff.satisfaction.toFixed(1)}
                        </span>
                        <span className="text-[10px] text-secondary-400">({staff.ratingCount})</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold font-display text-secondary-800">
                        {staff.currentLoad}
                        <span className="text-xs text-secondary-400 font-normal">/{staff.maxLoad}</span>
                      </div>
                      <div className="text-[10px] text-secondary-400">任务</div>
                    </div>
                  </div>
                  <div className="h-2 bg-white rounded-full overflow-hidden border border-secondary-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(ratio * 100, 100)}%` }}
                      transition={{ duration: 0.6, delay: 0.3 + i * 0.05, ease: 'easeOut' }}
                      className={cn('h-full rounded-full', getLoadColor(ratio))}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {staff.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-white text-secondary-500 border border-secondary-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {selectedOrder && staffRecommendations.length > 0 && (
            <motion.div
              key={selectedOrder.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="bg-gradient-to-br from-primary-50 via-white to-white rounded-2xl p-5 shadow-card border-2 border-primary-100"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-secondary-800">智能推荐</h2>
                  <p className="text-sm text-secondary-400">
                    {selectedOrder.petName} · {selectedOrder.services[0]}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {staffRecommendations.map((rec, i) => (
                  <motion.div
                    key={rec.staff.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.1 }}
                    className={cn(
                      'p-4 rounded-xl border-2 relative overflow-hidden',
                      i === 0
                        ? 'border-primary-300 bg-primary-50/40'
                        : 'border-secondary-100 bg-white',
                    )}
                  >
                    {i === 0 && (
                      <div className="absolute top-0 right-0 bg-gradient-to-l from-primary-500 to-primary-400 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        最佳匹配
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <img
                          src={rec.staff.avatar}
                          alt={rec.staff.name}
                          className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-sm"
                        />
                        <div
                          className={cn(
                            'absolute -bottom-1 -right-1 w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold',
                            getScoreColor(rec.score),
                          )}
                        >
                          {rec.score}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-secondary-800">{rec.staff.name}</span>
                          <span className="flex items-center gap-0.5 text-xs">
                            <Star className="w-3 h-3 text-accent-gold fill-accent-gold" />
                            <span className="font-semibold text-secondary-700">
                              {rec.staff.satisfaction.toFixed(1)}
                            </span>
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-secondary-500 mb-2">
                          <span className="inline-flex items-center gap-1">
                            <Zap className="w-3 h-3 text-accent-gold" />
                            {rec.staff.efficiency}% 效率
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <TrendingUp className="w-3 h-3 text-accent-mint" />
                            {rec.staff.ratingCount}单
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {rec.matchReasons.map((reason) => (
                            <span
                              key={reason}
                              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-white text-primary-600 border border-primary-200"
                            >
                              <Check className="w-2.5 h-2.5" />
                              {reason}
                            </span>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAssign(selectedOrder.id, rec.staff.id)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-400 text-white text-xs font-semibold shadow-soft hover:shadow-glow hover:from-primary-600 hover:to-primary-500 transition-all duration-200"
                          >
                            <Check className="w-3.5 h-3.5" />
                            一键分配
                          </button>
                          <button className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-white border-2 border-secondary-200 text-secondary-600 text-xs font-semibold hover:border-secondary-300 hover:bg-secondary-50 transition-all duration-200">
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent-mint/15 flex items-center justify-center">
              <Heart className="w-5 h-5 text-accent-mint" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-secondary-800">团队数据</h3>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 rounded-xl bg-primary-50">
              <div className="text-2xl font-bold font-display text-primary-600">
                {mockStaff.reduce((s, x) => s + x.currentLoad, 0)}
              </div>
              <div className="text-[10px] text-secondary-500 mt-1">当前在执</div>
            </div>
            <div className="text-center p-3 rounded-xl bg-emerald-50">
              <div className="text-2xl font-bold font-display text-emerald-600">
                {Math.round(mockStaff.reduce((s, x) => s + x.efficiency, 0) / mockStaff.length)}%
              </div>
              <div className="text-[10px] text-secondary-500 mt-1">平均效率</div>
            </div>
            <div className="text-center p-3 rounded-xl bg-amber-50">
              <div className="text-2xl font-bold font-display text-amber-600">
                {(mockStaff.reduce((s, x) => s + x.satisfaction, 0) / mockStaff.length).toFixed(1)}
              </div>
              <div className="text-[10px] text-secondary-500 mt-1">平均星级</div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
