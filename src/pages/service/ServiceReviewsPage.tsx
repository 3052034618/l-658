import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Timer,
  User,
  Calendar,
  FileText,
  DollarSign,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Send,
  Hash,
} from 'lucide-react';
import { useRefundStore } from '@/stores/refundStore';
import { useOrderStore } from '@/stores/orderStore';
import { useMessageStore } from '@/stores/messageStore';
import { useAuthStore } from '@/stores/authStore';
import type { RefundRequest } from '@/types';
import { cn } from '@/lib/utils';
import { format, differenceInMinutes } from 'date-fns';
import { zhCN } from 'date-fns/locale';

type TabKey = 'pending' | 'approved' | 'rejected' | 'paid';

const TABS: { key: TabKey; label: string; icon: typeof Clock }[] = [
  { key: 'pending', label: '待处理', icon: Clock },
  { key: 'approved', label: '已通过', icon: CheckCircle2 },
  { key: 'rejected', label: '已驳回', icon: XCircle },
  { key: 'paid', label: '已打款', icon: DollarSign },
];

const REFUND_TYPE_CONFIG = {
  full: { label: '全额退款', color: 'bg-rose-500', lightBg: 'bg-rose-50', text: 'text-rose-600' },
  partial: { label: '部分退款', color: 'bg-amber-500', lightBg: 'bg-amber-50', text: 'text-amber-600' },
  change: { label: '变更服务', color: 'bg-blue-500', lightBg: 'bg-blue-50', text: 'text-blue-600' },
};

function getRefundType(request: RefundRequest): keyof typeof REFUND_TYPE_CONFIG {
  if (request.type === 'change') return 'change';
  if (request.consumedRatio === 0) return 'full';
  return 'partial';
}

interface ServiceConsumptionItem {
  name: string;
  unitPrice: number;
  consumedDays: number;
  totalDays: number;
  amount: number;
}

function generateServiceDetails(request: RefundRequest): ServiceConsumptionItem[] {
  const orderTotal = request.requestedAmount > 0 ? request.requestedAmount / (1 - request.consumedRatio + 0.0001) : 0;
  if (request.type === 'change' || request.consumedRatio === 0) {
    return [
      { name: '服务预约费', unitPrice: Math.round(orderTotal), consumedDays: 0, totalDays: 1, amount: 0 },
    ];
  }
  const totalDays = Math.max(1, Math.round(3));
  const consumedDays = Math.max(1, Math.round(totalDays * request.consumedRatio));
  const dailyRate = Math.round(orderTotal / totalDays);
  return [
    { name: '标准间寄养', unitPrice: dailyRate, consumedDays, totalDays, amount: dailyRate * consumedDays },
    { name: '每日遛弯服务', unitPrice: 20, consumedDays, totalDays, amount: 20 * consumedDays },
    { name: '基础护理套餐', unitPrice: 30, consumedDays: Math.ceil(consumedDays / 2), totalDays: Math.ceil(totalDays / 2), amount: 30 * Math.ceil(consumedDays / 2) },
  ];
}

export default function ServiceReviewsPage() {
  const requests = useRefundStore((s) => s.requests);
  const reviewRequest = useRefundStore((s) => s.reviewRequest);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const pushNotification = useMessageStore((s) => s.pushNotification);
  const user = useAuthStore((s) => s.currentUser);
  const [activeTab, setActiveTab] = useState<TabKey>('pending');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    const today = new Date('2026-06-16');
    const todayStr = today.toISOString().split('T')[0];
    const pending = requests.filter((r) => r.status === 'pending');
    const approvedToday = requests.filter(
      (r) => r.status === 'approved' && r.reviewedAt?.startsWith(todayStr),
    );
    const rejectedToday = requests.filter(
      (r) => r.status === 'rejected' && r.reviewedAt?.startsWith(todayStr),
    );
    const paid = requests.filter((r) => r.status === 'paid');
    const allReviewed = requests.filter((r) => r.status !== 'pending' && r.reviewedAt);
    const avgDuration = allReviewed.length > 0
      ? Math.round(
          allReviewed.reduce((sum, r) => {
            const created = new Date(r.createdAt);
            const reviewed = new Date(r.reviewedAt!);
            return sum + differenceInMinutes(reviewed, created);
          }, 0) / allReviewed.length,
        )
      : 0;

    return {
      pending: pending.length,
      approvedToday: approvedToday.length,
      rejectedToday: rejectedToday.length,
      paid: paid.length,
      avgDuration,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests
      .filter((r) => r.status === activeTab)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [requests, activeTab]);

  const statCards = [
    {
      label: '待审核',
      value: stats.pending,
      icon: Clock,
      gradient: 'from-primary-500 to-primary-400',
      lightBg: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: '今日通过',
      value: stats.approvedToday,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-400',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      label: '今日驳回',
      value: stats.rejectedToday,
      icon: XCircle,
      gradient: 'from-rose-500 to-orange-400',
      lightBg: 'bg-rose-50',
      textColor: 'text-rose-600',
    },
    {
      label: '已打款',
      value: stats.paid,
      icon: DollarSign,
      gradient: 'from-accent-mint to-teal-400',
      lightBg: 'bg-teal-50',
      textColor: 'text-teal-600',
    },
  ];

  const handleApprove = (id: string) => {
    if (!user) return;
    const request = requests.find((r) => r.id === id);
    if (!request) return;
    reviewRequest(id, 'approved', user.id, user.name);

    pushNotification({
      userId: request.applicantId,
      type: 'refund',
      title: '退款申请已通过',
      content: `订单 ${request.orderNo} 的退款申请已审核通过，退款金额 ¥${request.calculatedAmount}，将在1-3个工作日内到账。`,
      relatedId: request.orderId,
      relatedType: 'order',
    });
    pushNotification({
      userId: 'u_006',
      type: 'refund',
      title: '新退款待打款',
      content: `订单 ${request.orderNo} 退款审核通过，金额 ¥${request.calculatedAmount}，请安排打款。`,
      relatedId: id,
      relatedType: 'refund',
    });
  };

  const handleReject = (id: string) => {
    if (!user) return;
    const reason = rejectReasons[id]?.trim();
    if (!reason) return;
    const request = requests.find((r) => r.id === id);
    if (!request) return;
    reviewRequest(id, 'rejected', user.id, user.name, reason);
    updateOrderStatus(request.orderId, 'confirmed');

    pushNotification({
      userId: request.applicantId,
      type: 'refund',
      title: '退款申请已驳回',
      content: `订单 ${request.orderNo} 的退款申请已被驳回，原因：${reason}。如有疑问请联系客服。`,
      relatedId: request.orderId,
      relatedType: 'order',
    });
    setRejectReasons((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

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
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="bg-white rounded-2xl shadow-card border border-secondary-100/50 overflow-hidden"
      >
        <div className="flex items-center gap-1 p-2 border-b border-secondary-100">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            const count = requests.filter((r) => r.status === tab.key).length;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg shadow-primary-500/30'
                    : 'text-secondary-500 hover:bg-secondary-50 hover:text-secondary-700',
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                <span
                  className={cn(
                    'px-2 py-0.5 rounded-full text-xs font-bold',
                    isActive ? 'bg-white/20 text-white' : 'bg-secondary-100 text-secondary-500',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-5 space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredRequests.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-16 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-secondary-50 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-10 h-10 text-secondary-300" />
                </div>
                <div className="text-secondary-500">暂无{activeTab === 'pending' ? '待处理' : activeTab === 'approved' ? '已通过' : activeTab === 'rejected' ? '已驳回' : '已打款'}的申请</div>
              </motion.div>
            ) : (
              filteredRequests.map((request, idx) => {
                const type = getRefundType(request);
                const typeConfig = REFUND_TYPE_CONFIG[type];
                const isExpanded = expandedId === request.id;
                const serviceDetails = generateServiceDetails(request);
                const totalConsumed = serviceDetails.reduce((s, i) => s + i.amount, 0);

                return (
                  <motion.div
                    key={request.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className="bg-secondary-50/50 rounded-2xl overflow-hidden border border-secondary-100 hover:border-secondary-200 transition-colors"
                  >
                    <div className="flex">
                      <div className={cn('w-1.5 flex-shrink-0', typeConfig.color)} />
                      <div className="flex-1 p-5">
                        <div className="flex flex-col lg:flex-row lg:items-start gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 flex-wrap mb-3">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold',
                                  typeConfig.lightBg,
                                  typeConfig.text,
                                )}
                              >
                                {typeConfig.label}
                              </span>
                              <div className="flex items-center gap-1.5 text-sm text-secondary-500">
                                <Hash className="w-3.5 h-3.5" />
                                <span className="font-mono">{request.orderNo}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4 text-sm">
                              <div className="flex items-center gap-2">
                                <User className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                <span className="text-secondary-500">申请人</span>
                                <span className="text-secondary-800 font-medium ml-auto">{request.applicantName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                                <span className="text-secondary-500">申请时间</span>
                                <span className="text-secondary-800 font-medium ml-auto">
                                  {format(new Date(request.createdAt), 'MM-dd HH:mm', { locale: zhCN })}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-start gap-2 p-3 bg-white rounded-xl border border-secondary-100">
                              <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0 mt-0.5" />
                              <span className="text-sm text-secondary-700 leading-relaxed">{request.reason}</span>
                            </div>

                            {request.type !== 'change' && (
                              <div className="mt-4">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs font-semibold text-secondary-500">服务消耗进度</span>
                                  <span className="text-xs font-bold text-primary-600">
                                    {Math.round(request.consumedRatio * 100)}%
                                  </span>
                                </div>
                                <div className="relative h-3 bg-white rounded-full border border-secondary-200 overflow-hidden">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${request.consumedRatio * 100}%` }}
                                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 + idx * 0.05 }}
                                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="lg:w-72 flex-shrink-0 space-y-3">
                            {request.type !== 'change' && (
                              <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white rounded-xl p-3 border border-secondary-100">
                                  <div className="text-xs text-secondary-400 mb-1">申请金额</div>
                                  <div className="text-lg font-bold font-display text-secondary-800">
                                    ¥{request.requestedAmount}
                                  </div>
                                </div>
                                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-100">
                                  <div className="text-xs text-emerald-600 mb-1">系统计算</div>
                                  <div className="text-lg font-bold font-display text-emerald-700">
                                    ¥{request.calculatedAmount}
                                  </div>
                                </div>
                              </div>
                            )}

                            {request.status === 'pending' && (
                              <div className="space-y-2">
                                <button
                                  onClick={() => handleApprove(request.id)}
                                  className="w-full py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  通过审核
                                </button>
                                <button
                                  onClick={() => setExpandedId(isExpanded ? null : request.id)}
                                  className={cn(
                                    'w-full py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 border-2',
                                    isExpanded
                                      ? 'bg-rose-50 text-rose-600 border-rose-200'
                                      : 'bg-white text-rose-500 border-rose-200 hover:bg-rose-50',
                                  )}
                                >
                                  <XCircle className="w-4 h-4" />
                                  驳回申请
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            )}

                            {request.status !== 'pending' && request.reviewerName && (
                              <div className="bg-white rounded-xl p-3 border border-secondary-100">
                                <div className="text-xs text-secondary-400 mb-2">审核信息</div>
                                <div className="flex items-center gap-2 mb-1.5">
                                  <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center text-xs font-bold text-primary-600">
                                    {request.reviewerName.charAt(0)}
                                  </div>
                                  <span className="text-sm font-medium text-secondary-700">{request.reviewerName}</span>
                                  <span
                                    className={cn(
                                      'ml-auto px-2 py-0.5 rounded-full text-xs font-bold',
                                      request.status === 'approved'
                                        ? 'bg-emerald-100 text-emerald-600'
                                        : request.status === 'paid'
                                        ? 'bg-teal-100 text-teal-600'
                                        : 'bg-rose-100 text-rose-600',
                                    )}
                                  >
                                    {request.status === 'approved' ? '已通过' : request.status === 'paid' ? '已打款' : '已驳回'}
                                  </span>
                                </div>
                                {request.reviewComment && (
                                  <div className="text-xs text-secondary-500 mt-2 p-2 bg-secondary-50 rounded-lg">
                                    {request.reviewComment}
                                  </div>
                                )}
                                {request.reviewedAt && (
                                  <div className="text-xs text-secondary-400 mt-2">
                                    审核时间：{format(new Date(request.reviewedAt), 'MM-dd HH:mm', { locale: zhCN })}
                                  </div>
                                )}
                                {request.status === 'paid' && request.paidAt && (
                                  <div className="text-xs text-teal-600 mt-1 flex items-center gap-1">
                                    <DollarSign className="w-3 h-3" />
                                    打款时间：{format(new Date(request.paidAt), 'MM-dd HH:mm', { locale: zhCN })}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && request.status === 'pending' && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t border-secondary-200/60">
                                <div className="flex items-start gap-2 mb-3">
                                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-1" />
                                  <label className="text-sm font-semibold text-rose-600">
                                    请填写驳回原因
                                  </label>
                                </div>
                                <div className="flex gap-3">
                                  <input
                                    type="text"
                                    value={rejectReasons[request.id] || ''}
                                    onChange={(e) =>
                                      setRejectReasons((prev) => ({
                                        ...prev,
                                        [request.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="例如：不符合退款政策，请联系客服协商..."
                                    className="flex-1 px-4 py-3 rounded-xl bg-white border border-rose-200 text-sm text-secondary-700 placeholder-secondary-300 focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400 transition-all"
                                  />
                                  <button
                                    onClick={() => handleReject(request.id)}
                                    disabled={!rejectReasons[request.id]?.trim()}
                                    className={cn(
                                      'px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2',
                                      rejectReasons[request.id]?.trim()
                                        ? 'text-white bg-gradient-to-r from-rose-500 to-orange-500 hover:shadow-lg hover:shadow-rose-500/30'
                                        : 'bg-secondary-100 text-secondary-400 cursor-not-allowed',
                                    )}
                                  >
                                    <Send className="w-4 h-4" />
                                    确认驳回
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {(request.type !== 'change' || isExpanded) && (
                          <button
                            onClick={() => setExpandedId(isExpanded && request.status === 'pending' ? null : isExpanded ? null : request.id)}
                            className="w-full mt-4 pt-3 border-t border-secondary-200/60 flex items-center justify-center gap-1.5 text-xs font-semibold text-secondary-500 hover:text-primary-600 transition-colors"
                          >
                            {expandedId === request.id ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                收起服务明细
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                展开服务明细
                              </>
                            )}
                          </button>
                        )}

                        <AnimatePresence>
                          {expandedId === request.id && (request.status !== 'pending' || request.type !== 'change') && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-4 mt-1">
                                <div className="flex items-center gap-2 mb-3">
                                  <DollarSign className="w-4 h-4 text-secondary-400" />
                                  <span className="text-sm font-semibold text-secondary-700">服务消耗明细</span>
                                </div>
                                <div className="bg-white rounded-xl border border-secondary-100 overflow-hidden">
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="bg-secondary-50 border-b border-secondary-100">
                                        <th className="px-4 py-2.5 text-left text-xs font-semibold text-secondary-500">服务项目</th>
                                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-secondary-500">单价</th>
                                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-secondary-500">消耗</th>
                                        <th className="px-4 py-2.5 text-right text-xs font-semibold text-secondary-500">小计</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {serviceDetails.map((item, i) => (
                                        <tr key={i} className="border-b border-secondary-50 last:border-0">
                                          <td className="px-4 py-3 text-secondary-700 font-medium">{item.name}</td>
                                          <td className="px-4 py-3 text-right text-secondary-600">¥{item.unitPrice}</td>
                                          <td className="px-4 py-3 text-right text-secondary-600">
                                            <span className={item.consumedDays > 0 ? 'text-orange-600 font-medium' : ''}>
                                              {item.consumedDays}
                                            </span>
                                            <span className="text-secondary-400">/{item.totalDays}</span>
                                          </td>
                                          <td className="px-4 py-3 text-right font-semibold text-secondary-800">¥{item.amount}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                    <tfoot>
                                      <tr className="bg-emerald-50/50">
                                        <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-emerald-700 text-right">
                                          已消耗合计 / 可退款
                                        </td>
                                        <td className="px-4 py-3 text-right text-lg font-bold font-display text-emerald-600">
                                          ¥{totalConsumed} / ¥{request.calculatedAmount}
                                        </td>
                                      </tr>
                                    </tfoot>
                                  </table>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
