import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  CheckCircle2,
  DollarSign,
  Target,
  Hash,
  User,
  Banknote,
  CreditCard,
  Download,
  Send,
  ChevronDown,
  ChevronUp,
  Building2,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { useRefundStore } from '@/stores/refundStore';
import { useOrderStore } from '@/stores/orderStore';
import { useMessageStore } from '@/stores/messageStore';
import { useAuthStore } from '@/stores/authStore';
import type { RefundRequest } from '@/types';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface BankInfo {
  bankName: string;
  accountNo: string;
  accountHolder: string;
}

const MOCK_BANK_INFO: Record<string, BankInfo> = {
  u_001: { bankName: '中国工商银行', accountNo: '6222 **** **** 8888', accountHolder: '王小雅' },
  u_002: { bankName: '中国建设银行', accountNo: '6217 **** **** 1234', accountHolder: '李店长' },
};

function getBankInfo(applicantId: string): BankInfo {
  return (
    MOCK_BANK_INFO[applicantId] || {
      bankName: '招商银行',
      accountNo: '6214 **** **** 0000',
      accountHolder: '账户持有人',
    }
  );
}

const generateBatchNo = () => {
  const now = new Date();
  const dateStr = format(now, 'yyyyMMdd');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PAY-${dateStr}-${random}`;
};

export default function FinancePayoutsPage() {
  const requests = useRefundStore((s) => s.requests);
  const markAsPaid = useRefundStore((s) => s.markAsPaid);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const pushNotification = useMessageStore((s) => s.pushNotification);
  const currentUser = useAuthStore((s) => s.currentUser);
  const paidBy = currentUser?.id || 'u_006';
  const paidByName = currentUser?.name || '财务系统';
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const stats = useMemo(() => {
    const now = new Date('2026-06-16');
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const pending = requests.filter((r) => r.status === 'approved');
    const paid = requests.filter((r) => r.status === 'paid');
    const monthPaid = paid.filter((r) => r.paidAt && new Date(r.paidAt) >= startOfMonth);
    const monthTotal = monthPaid.reduce((s, r) => s + r.calculatedAmount, 0);
    const accuracy = paid.length > 0 ? Math.round(((paid.length - 0) / paid.length) * 100) : 100;

    return {
      pending: pending.length,
      paid: paid.length,
      monthTotal,
      accuracy,
    };
  }, [requests]);

  const pendingRequests = useMemo(() => {
    return requests
      .filter((r) => r.status === 'approved')
      .sort((a, b) => new Date(b.reviewedAt!).getTime() - new Date(a.reviewedAt!).getTime());
  }, [requests]);

  const paidRequests = useMemo(() => {
    return requests
      .filter((r) => r.status === 'paid')
      .sort((a, b) => new Date(b.paidAt!).getTime() - new Date(a.paidAt!).getTime());
  }, [requests]);

  const allPendingIds = useMemo(() => new Set(pendingRequests.map((r) => r.id)), [pendingRequests]);

  const allSelected =
    pendingRequests.length > 0 && selectedIds.size === pendingRequests.length;

  const selectedTotal = useMemo(() => {
    return pendingRequests
      .filter((r) => selectedIds.has(r.id))
      .reduce((s, r) => s + r.calculatedAmount, 0);
  }, [pendingRequests, selectedIds]);

  const statCards = [
    {
      label: '待打款',
      value: stats.pending,
      icon: Wallet,
      gradient: 'from-amber-500 to-orange-400',
      lightBg: 'bg-amber-50',
      textColor: 'text-amber-600',
      suffix: '笔',
    },
    {
      label: '已打款',
      value: stats.paid,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-400',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      suffix: '笔',
    },
    {
      label: '本月退款总额',
      value: `¥${stats.monthTotal.toLocaleString()}`,
      icon: DollarSign,
      gradient: 'from-primary-500 to-secondary-400',
      lightBg: 'bg-primary-50',
      textColor: 'text-primary-600',
    },
    {
      label: '打款准确率',
      value: `${stats.accuracy}%`,
      icon: Target,
      gradient: 'from-indigo-500 to-violet-400',
      lightBg: 'bg-indigo-50',
      textColor: 'text-indigo-600',
    },
  ];

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds(allSelected ? new Set() : allPendingIds);
  };

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleSinglePayout = async (request: RefundRequest) => {
    setProcessingId(request.id);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    const batchNo = generateBatchNo();
    markAsPaid(request.id, paidBy, paidByName, batchNo);
    updateOrderStatus(request.orderId, 'refunded');

    pushNotification({
      userId: request.applicantId,
      type: 'refund',
      title: '退款已到账',
      content: `订单 ${request.orderNo} 的退款 ¥${request.calculatedAmount} 已打款到您的账户，请查收。`,
      relatedId: request.orderId,
      relatedType: 'order',
    });
    pushNotification({
      userId: 'u_005',
      type: 'refund',
      title: '退款已打款完成',
      content: `订单 ${request.orderNo} 退款 ¥${request.calculatedAmount} 已完成打款，操作人 ${paidByName}，批次号 ${batchNo}。`,
      relatedId: request.id,
      relatedType: 'refund',
    });

    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(request.id);
      return next;
    });
    setProcessingId(null);
    showToast(`打款成功：${request.applicantName} ¥${request.calculatedAmount}，批次号 ${batchNo}`);
  };

  const handleBatchPayout = async () => {
    if (selectedIds.size === 0) return;
    setBatchProcessing(true);
    const ids = Array.from(selectedIds);
    const batchNo = generateBatchNo();
    for (let i = 0; i < ids.length; i++) {
      const request = requests.find((r) => r.id === ids[i]);
      markAsPaid(ids[i], paidBy, paidByName, batchNo);
      if (request) {
        updateOrderStatus(request.orderId, 'refunded');
        pushNotification({
          userId: request.applicantId,
          type: 'refund',
          title: '退款已到账',
          content: `订单 ${request.orderNo} 的退款 ¥${request.calculatedAmount} 已打款到您的账户，请查收。`,
          relatedId: request.orderId,
          relatedType: 'order',
        });
      }
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
    setSelectedIds(new Set());
    setBatchProcessing(false);
    showToast(`批量打款成功：${ids.length}笔，合计 ¥${selectedTotal.toLocaleString()}，批次号 ${batchNo}`);
  };

  const handleDownloadVoucher = (request: RefundRequest) => {
    const bankInfo = getBankInfo(request.applicantId);
    const content = `
退款打款凭证
=====================================
退款单号: ${request.id.toUpperCase()}
批次号: ${request.batchNo || '-'}
关联订单: ${request.orderNo}
退款类型: ${request.type === 'change' ? '服务变更' : request.consumedRatio === 0 ? '全额退款' : '部分退款'}
申请人: ${request.applicantName}
收款人: ${bankInfo.accountHolder}
银行: ${bankInfo.bankName}
账号: ${bankInfo.accountNo}
申请金额: ¥${request.requestedAmount}
系统计算金额: ¥${request.calculatedAmount}
消耗比例: ${Math.round(request.consumedRatio * 100)}%
审核人: ${request.reviewerName || '-'}
审核时间: ${request.reviewedAt ? format(new Date(request.reviewedAt), 'yyyy-MM-dd HH:mm:ss', { locale: zhCN }) : '-'}
打款操作人: ${request.paidByName || '-'}
打款时间: ${request.paidAt ? format(new Date(request.paidAt), 'yyyy-MM-dd HH:mm:ss', { locale: zhCN }) : format(new Date(), 'yyyy-MM-dd HH:mm:ss', { locale: zhCN })}
打款金额: ¥${request.calculatedAmount}
状态: ${request.status === 'paid' ? '已到账' : '待打款'}
=====================================
此凭证由系统自动生成
    `.trim();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `退款凭证_${request.id.toUpperCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const PayoutCard = ({ request, isPaid }: { request: RefundRequest; isPaid: boolean }) => {
    const bankInfo = getBankInfo(request.applicantId);
    const isExpanded = expandedId === request.id;
    const isSelected = selectedIds.has(request.id);
    const isProcessing = processingId === request.id;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, height: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl border border-secondary-100 overflow-hidden hover:border-secondary-200 hover:shadow-md transition-all"
      >
        <div className="p-5">
          <div className="flex items-start gap-4">
            {!isPaid && (
              <div className="pt-1">
                <button
                  onClick={() => toggleSelect(request.id)}
                  disabled={isProcessing}
                  className={cn(
                    'w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all',
                    isSelected
                      ? 'bg-primary-500 border-primary-500'
                      : 'bg-white border-secondary-300 hover:border-primary-400',
                    isProcessing && 'opacity-50 cursor-not-allowed',
                  )}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                </button>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-secondary-500 bg-secondary-50 px-2.5 py-1 rounded-lg">
                  <Hash className="w-3 h-3" />
                  {request.id.toUpperCase()}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-secondary-500">
                  <Hash className="w-3 h-3" />
                  {request.orderNo}
                </span>
                {isPaid && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="w-3 h-3" />
                    已打款
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                  <span className="text-secondary-500">收款人</span>
                  <span className="text-secondary-800 font-medium ml-auto">{request.applicantName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Banknote className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                  <span className="text-secondary-500">退款金额</span>
                  <span className="text-rose-600 font-bold font-display text-lg ml-auto">
                    ¥{request.calculatedAmount}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <FileCheck className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                  <span className="text-secondary-500">审核人</span>
                  <span className="text-secondary-800 font-medium ml-auto">
                    {request.reviewerName || '-'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CreditCard className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                  <span className="text-secondary-500">{isPaid ? '打款时间' : '审核时间'}</span>
                  <span className="text-secondary-800 font-medium ml-auto">
                    {isPaid && request.paidAt
                      ? format(new Date(request.paidAt), 'MM-dd HH:mm', { locale: zhCN })
                      : request.reviewedAt
                        ? format(new Date(request.reviewedAt), 'MM-dd HH:mm', { locale: zhCN })
                        : '-'}
                  </span>
                </div>
              </div>

              <div
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl border transition-colors',
                  isExpanded ? 'bg-secondary-50 border-secondary-200' : 'bg-secondary-50/50 border-secondary-100 hover:bg-secondary-50',
                )}
              >
                <div className={cn(
                  'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                  isPaid ? 'bg-emerald-100' : 'bg-amber-100',
                )}>
                  <Building2 className={cn('w-5 h-5', isPaid ? 'text-emerald-600' : 'text-amber-600')} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-secondary-800">{bankInfo.bankName}</div>
                  <div className="text-xs text-secondary-500 font-mono mt-0.5">
                    {bankInfo.accountNo} · {bankInfo.accountHolder}
                  </div>
                </div>
                <button
                  onClick={() => setExpandedId(isExpanded ? null : request.id)}
                  className="p-2 rounded-lg hover:bg-white transition-colors text-secondary-400 hover:text-secondary-600"
                >
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 md:ml-4 lg:w-48 flex-shrink-0">
              {!isPaid ? (
                <button
                  onClick={() => handleSinglePayout(request)}
                  disabled={isProcessing}
                  className={cn(
                    'px-5 py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2',
                    isProcessing
                      ? 'bg-secondary-100 text-secondary-400 cursor-wait'
                      : 'text-white bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg hover:shadow-emerald-500/30',
                  )}
                >
                  {isProcessing ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                        <Send className="w-4 h-4" />
                      </motion.div>
                      打款中...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      确认打款
                    </>
                  )}
                </button>
              ) : null}
              <button
                onClick={() => handleDownloadVoucher(request)}
                className={cn(
                  'px-5 py-2.5 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 border-2',
                  isPaid
                    ? 'bg-white text-secondary-600 border-secondary-200 hover:bg-secondary-50 hover:border-secondary-300'
                    : 'bg-white text-secondary-500 border-secondary-100 hover:bg-secondary-50 hover:border-secondary-200 hover:text-secondary-600',
                )}
              >
                <Download className="w-4 h-4" />
                {isPaid ? '下载凭证' : '导出凭证'}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-secondary-100"
            >
              <div className="px-5 py-4 bg-gradient-to-r from-secondary-50/50 to-white">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-sm">
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">退款类型</div>
                    <div className="font-semibold text-secondary-700">
                      {request.type === 'change' ? '服务变更' : request.consumedRatio === 0 ? '全额退款' : '部分退款'}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">申请金额</div>
                    <div className="font-semibold text-secondary-700">¥{request.requestedAmount}</div>
                  </div>
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">消耗比例</div>
                    <div className="font-semibold text-secondary-700">
                      {Math.round(request.consumedRatio * 100)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">申请时间</div>
                    <div className="font-semibold text-secondary-700">
                      {format(new Date(request.createdAt), 'yyyy-MM-dd', { locale: zhCN })}
                    </div>
                  </div>
                  {isPaid && request.batchNo && (
                    <div>
                      <div className="text-xs text-secondary-400 mb-1">打款批次号</div>
                      <div className="font-semibold text-secondary-700 font-mono text-xs">{request.batchNo}</div>
                    </div>
                  )}
                  {isPaid && request.paidByName && (
                    <div>
                      <div className="text-xs text-secondary-400 mb-1">打款操作人</div>
                      <div className="font-semibold text-secondary-700">{request.paidByName}</div>
                    </div>
                  )}
                </div>
                {request.reviewComment && (
                  <div className="mt-4 pt-4 border-t border-secondary-100">
                    <div className="text-xs text-secondary-400 mb-1.5">审核备注</div>
                    <div className="text-sm text-secondary-600 bg-white p-3 rounded-xl border border-secondary-100">
                      {request.reviewComment}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6 relative">
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-20 left-1/2 z-50 bg-white rounded-2xl shadow-2xl border border-emerald-100 px-6 py-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="font-semibold text-secondary-800">操作成功</div>
              <div className="text-sm text-secondary-500">{successToast}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                {card.suffix && <span className="text-xs text-secondary-400 mb-1">{card.suffix}</span>}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
      >
        <div className="bg-white rounded-2xl shadow-card border border-secondary-100/50 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 border-b border-secondary-100 bg-gradient-to-r from-white to-amber-50/30">
            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={toggleSelectAll}
                disabled={pendingRequests.length === 0 || batchProcessing}
                className={cn(
                  'w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all',
                  allSelected
                    ? 'bg-primary-500 border-primary-500'
                    : 'bg-white border-secondary-300 hover:border-primary-400',
                  pendingRequests.length === 0 && 'opacity-50 cursor-not-allowed',
                )}
              >
                {allSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
              </button>
              <div>
                <div className="text-sm font-semibold text-secondary-700">
                  已选择 {selectedIds.size} / {pendingRequests.length} 笔
                </div>
                {selectedIds.size > 0 && (
                  <div className="text-xs text-secondary-500 mt-0.5">
                    合计金额 <span className="text-rose-600 font-bold">¥{selectedTotal.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="sm:ml-auto flex items-center gap-3">
              {selectedIds.size > 0 && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200">
                  <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <span className="text-xs text-amber-700">
                    批量操作请确认收款账户信息无误
                  </span>
                </div>
              )}
              <button
                onClick={handleBatchPayout}
                disabled={selectedIds.size === 0 || batchProcessing}
                className={cn(
                  'px-6 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2 whitespace-nowrap',
                  selectedIds.size > 0 && !batchProcessing
                    ? 'text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30'
                    : 'bg-secondary-100 text-secondary-400 cursor-not-allowed',
                )}
              >
                {batchProcessing ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Send className="w-4 h-4" />
                    </motion.div>
                    批量打款中 ({pendingRequests.filter((r) => r.status !== 'paid' && !selectedIds.has(r.id)).length + selectedIds.size - (pendingRequests.length - selectedIds.size)}/{selectedIds.size})
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    批量打款 ({selectedIds.size})
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-secondary-800 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-amber-500" />
                待打款列表
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 text-xs font-bold">
                  {pendingRequests.length}
                </span>
              </h3>
            </div>

            <AnimatePresence mode="popLayout">
              {pendingRequests.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-16 text-center"
                >
                  <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-10 h-10 text-emerald-300" />
                  </div>
                  <div className="font-semibold text-secondary-600 mb-1">所有退款已完成打款</div>
                  <div className="text-sm text-secondary-400">
                    待审核通过后，新的退款申请会出现在这里
                  </div>
                </motion.div>
              ) : (
                pendingRequests.map((request) => (
                  <PayoutCard key={request.id} request={request} isPaid={false} />
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {paidRequests.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="bg-white rounded-2xl shadow-card border border-secondary-100/50 overflow-hidden"
        >
          <div className="p-5 border-b border-secondary-100">
            <h3 className="font-semibold text-secondary-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              已打款记录
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">
                {paidRequests.length}
              </span>
            </h3>
          </div>
          <div className="p-5 space-y-4">
            <AnimatePresence mode="popLayout">
              {paidRequests.map((request) => (
                <PayoutCard key={request.id} request={request} isPaid={true} />
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </div>
  );
}
