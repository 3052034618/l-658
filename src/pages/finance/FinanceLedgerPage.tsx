import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ShoppingBag,
  DollarSign,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  FileText,
  Hash,
  User,
  Clock,
  Eye,
} from 'lucide-react';
import { useRefundStore } from '@/stores/refundStore';
import { useOrderStore } from '@/stores/orderStore';
import type { RefundRequest } from '@/types';
import type { BookingOrder } from '@/types';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from 'date-fns';
import { zhCN } from 'date-fns/locale';

type LedgerEntryType = 'income' | 'refund';

interface LedgerEntry {
  id: string;
  date: string;
  orderNo: string;
  type: LedgerEntryType;
  amount: number;
  status: string;
  relatedPerson: string;
  relatedId: string;
  refundType?: string;
}

const PRESET_RANGES = [
  { key: 'today', label: '今日', days: 0 },
  { key: '7days', label: '近7天', days: 6 },
  { key: '30days', label: '近30天', days: 29 },
  { key: 'month', label: '本月', days: -1 },
];

const REFUND_STATUS_LABEL: Record<RefundRequest['status'], { label: string; color: string; bg: string }> = {
  pending: { label: '待审核', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
  approved: { label: '审核通过', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
  rejected: { label: '已驳回', color: 'text-rose-600', bg: 'bg-rose-50 border-rose-100' },
  paid: { label: '已打款', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
};

const ORDER_STATUS_FILTER: Record<BookingOrder['status'], boolean> = {
  pending: false,
  confirmed: false,
  assigned: false,
  in_service: false,
  completed: true,
  cancelled: false,
  refunding: true,
  refunded: true,
};

export default function FinanceLedgerPage() {
  const orders = useOrderStore((s) => s.orders);
  const refundRequests = useRefundStore((s) => s.requests);

  const today = useMemo(() => new Date('2026-06-16'), []);
  const [rangeKey, setRangeKey] = useState<string>('30days');
  const [startDate, setStartDate] = useState<string>(format(subDays(today, 29), 'yyyy-MM-dd'));
  const [endDate, setEndDate] = useState<string>(format(today, 'yyyy-MM-dd'));
  const [typeFilter, setTypeFilter] = useState<LedgerEntryType | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [showDetails, setShowDetails] = useState<string | null>(null);

  const dateRange = useMemo(() => {
    let start: Date;
    let end: Date = endOfDay(today);
    const preset = PRESET_RANGES.find((p) => p.key === rangeKey);
    if (preset) {
      if (preset.key === 'month') {
        start = startOfDay(new Date(today.getFullYear(), today.getMonth(), 1));
      } else {
        start = startOfDay(subDays(today, preset.days));
      }
      setStartDate(format(start, 'yyyy-MM-dd'));
      setEndDate(format(today, 'yyyy-MM-dd'));
    } else {
      start = startOfDay(new Date(startDate));
      end = endOfDay(new Date(endDate));
    }
    return { start, end };
  }, [rangeKey, startDate, endDate, today]);

  const ledgerEntries = useMemo<LedgerEntry[]>(() => {
    const entries: LedgerEntry[] = [];

    orders
      .filter((o) => ORDER_STATUS_FILTER[o.status])
      .forEach((order) => {
        const orderDate = new Date(order.createdAt);
        if (isWithinInterval(orderDate, dateRange)) {
          entries.push({
            id: `order_${order.id}`,
            date: order.createdAt,
            orderNo: order.orderNo,
            type: 'income',
            amount: order.totalAmount,
            status: order.status === 'refunding' || order.status === 'refunded' ? '已完成' : '已完成',
            relatedPerson: order.ownerName,
            relatedId: order.ownerId,
          });
        }
      });

    refundRequests.forEach((refund) => {
      const refundDate = new Date(refund.createdAt);
      if (isWithinInterval(refundDate, dateRange)) {
        const refundTypeLabel =
          refund.type === 'change'
            ? '服务变更'
            : refund.consumedRatio === 0
              ? '全额退款'
              : '部分退款';
        entries.push({
          id: `refund_${refund.id}`,
          date: refund.createdAt,
          orderNo: refund.orderNo,
          type: 'refund',
          amount: refund.calculatedAmount,
          status: REFUND_STATUS_LABEL[refund.status].label,
          relatedPerson: refund.applicantName,
          relatedId: refund.applicantId,
          refundType: refundTypeLabel,
        });
      }
    });

    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [orders, refundRequests, dateRange]);

  const filteredEntries = useMemo(() => {
    return ledgerEntries.filter((e) => {
      const typeMatch = typeFilter === 'all' || e.type === typeFilter;
      const searchMatch =
        !searchText.trim() ||
        e.orderNo.toLowerCase().includes(searchText.toLowerCase()) ||
        e.relatedPerson.toLowerCase().includes(searchText.toLowerCase());
      return typeMatch && searchMatch;
    });
  }, [ledgerEntries, typeFilter, searchText]);

  const summary = useMemo(() => {
    const incomeEntries = ledgerEntries.filter((e) => e.type === 'income');
    const refundEntries = ledgerEntries.filter((e) => e.type === 'refund');
    const totalIncome = incomeEntries.reduce((s, e) => s + e.amount, 0);
    const totalRefund = refundEntries.reduce((s, e) => s + e.amount, 0);
    const netIncome = totalIncome - totalRefund;
    const orderCount = incomeEntries.length;
    const avgOrderValue = orderCount > 0 ? Math.round(totalIncome / orderCount) : 0;
    return { totalIncome, totalRefund, netIncome, orderCount, avgOrderValue };
  }, [ledgerEntries]);

  const statCards = [
    {
      label: '总收入',
      value: `¥${summary.totalIncome.toLocaleString()}`,
      icon: TrendingUp,
      gradient: 'from-emerald-500 to-teal-400',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
      iconWrapper: 'text-emerald-600',
    },
    {
      label: '总退款',
      value: `¥${summary.totalRefund.toLocaleString()}`,
      icon: TrendingDown,
      gradient: 'from-rose-500 to-orange-400',
      lightBg: 'bg-rose-50',
      textColor: 'text-rose-600',
      iconWrapper: 'text-rose-600',
    },
    {
      label: '净收入',
      value: `¥${summary.netIncome.toLocaleString()}`,
      icon: Wallet,
      gradient: 'from-primary-500 to-secondary-400',
      lightBg: 'bg-primary-50',
      textColor: 'text-primary-600',
      iconWrapper: 'text-primary-600',
    },
    {
      label: '订单数',
      value: summary.orderCount,
      icon: ShoppingBag,
      gradient: 'from-indigo-500 to-violet-400',
      lightBg: 'bg-indigo-50',
      textColor: 'text-indigo-600',
      iconWrapper: 'text-indigo-600',
      suffix: (
        <span className="text-xs text-secondary-400 ml-auto mt-auto">
          客单价 <span className="font-bold text-indigo-600">¥{summary.avgOrderValue}</span>
        </span>
      ),
    },
  ];

  const handlePresetClick = (key: string) => {
    setRangeKey(key);
  };

  const handleExport = () => {
    const header = ['日期', '订单号', '类型', '金额', '状态', '关联人', '备注'];
    const rows = filteredEntries.map((e) => [
      format(new Date(e.date), 'yyyy-MM-dd HH:mm:ss', { locale: zhCN }),
      e.orderNo,
      e.type === 'income' ? '收入' : `退款(${e.refundType || ''})`,
      e.type === 'income' ? `+${e.amount}` : `-${e.amount}`,
      e.status,
      e.relatedPerson,
      '',
    ]);
    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((row) => row.map((cell) => `"${cell}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `对账明细_${startDate}_${endDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getEntryDetail = (entry: LedgerEntry) => {
    if (entry.type === 'income') {
      const order = orders.find((o) => o.orderNo === entry.orderNo);
      return {
        title: '订单收入',
        items: order
          ? [
              { label: '门店', value: order.storeName },
              { label: '服务类型', value: order.serviceType === 'grooming' ? '美容服务' : '寄养服务' },
              { label: '服务项目', value: order.services.join('、') },
              { label: '宠物', value: `${order.petName} (${order.petBreed})` },
              { label: '支付方式', value: '在线支付' },
              { label: '订单状态', value: entry.status },
            ]
          : [],
      };
    } else {
      const refund = refundRequests.find((r) => r.id === entry.id.replace('refund_', ''));
      return {
        title: '退款支出',
        items: refund
          ? [
              { label: '退款类型', value: entry.refundType || '-' },
              { label: '申请金额', value: `¥${refund.requestedAmount}` },
              { label: '计算金额', value: `¥${refund.calculatedAmount}` },
              { label: '已消耗比例', value: `${Math.round(refund.consumedRatio * 100)}%` },
              { label: '审核人', value: refund.reviewerName || '-' },
              { label: '退款原因', value: refund.reason },
            ]
          : [],
      };
    }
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
                <span className={cn('text-3xl font-bold font-display', card.textColor)}>
                  {card.value}
                </span>
              </div>
              {card.suffix}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white rounded-2xl shadow-card border border-secondary-100/50 overflow-hidden"
      >
        <div className="p-5 border-b border-secondary-100">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-3 flex-1">
              <div className="flex items-center gap-3 p-1 bg-secondary-50 rounded-xl flex-shrink-0 w-fit">
                {PRESET_RANGES.map((preset) => (
                  <button
                    key={preset.key}
                    onClick={() => handlePresetClick(preset.key)}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-semibold transition-all',
                      rangeKey === preset.key
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-secondary-500 hover:text-secondary-700',
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setRangeKey('custom');
                    }}
                    className="px-3 py-2 rounded-xl border border-secondary-200 bg-white text-sm text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
                  />
                  <span className="text-secondary-400">至</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setRangeKey('custom');
                    }}
                    className="px-3 py-2 rounded-xl border border-secondary-200 bg-white text-sm text-secondary-700 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 lg:ml-auto flex-wrap">
              <div className="relative flex-1 sm:flex-none">
                <Search className="w-4 h-4 text-secondary-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索订单号/客户名..."
                  className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-xl border border-secondary-200 bg-white text-sm text-secondary-700 placeholder-secondary-300 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
                />
              </div>

              <div className="flex items-center gap-1.5 p-1 bg-secondary-50 rounded-xl">
                <Filter className="w-4 h-4 text-secondary-400 ml-2" />
                {[
                  { key: 'all', label: '全部' },
                  { key: 'income', label: '收入' },
                  { key: 'refund', label: '退款' },
                ].map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setTypeFilter(f.key as typeof typeFilter)}
                    className={cn(
                      'px-4 py-1.5 rounded-lg text-sm font-semibold transition-all',
                      typeFilter === f.key
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-secondary-500 hover:text-secondary-700',
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                onClick={handleExport}
                disabled={filteredEntries.length === 0}
                className={cn(
                  'px-5 py-2 rounded-xl font-semibold transition-all flex items-center gap-2',
                  filteredEntries.length > 0
                    ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white hover:shadow-lg hover:shadow-primary-500/30'
                    : 'bg-secondary-100 text-secondary-400 cursor-not-allowed',
                )}
              >
                <Download className="w-4 h-4" />
                导出CSV
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary-50/80 border-b border-secondary-100">
                <th className="px-5 py-3.5 text-left text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  日期
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  订单号
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  金额
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  关联人
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-bold text-secondary-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan={7}>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-16 text-center"
                      >
                        <div className="w-20 h-20 rounded-full bg-secondary-50 flex items-center justify-center mx-auto mb-4">
                          <FileText className="w-10 h-10 text-secondary-200" />
                        </div>
                        <div className="font-semibold text-secondary-600 mb-1">暂无对账数据</div>
                        <div className="text-sm text-secondary-400">
                          请尝试调整日期范围或筛选条件
                        </div>
                      </motion.div>
                    </td>
                  </tr>
                ) : (
                  filteredEntries.map((entry, idx) => {
                    const isExpanded = showDetails === entry.id;
                    const detail = getEntryDetail(entry);
                    return (
                      <>
                        <motion.tr
                          key={entry.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.2, delay: idx * 0.01 }}
                          className={cn(
                            'border-b border-secondary-50 last:border-0 hover:bg-secondary-50/40 transition-colors cursor-pointer',
                            isExpanded && 'bg-primary-50/30',
                          )}
                          onClick={() => setShowDetails(isExpanded ? null : entry.id)}
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-secondary-300 flex-shrink-0" />
                              <span className="text-sm text-secondary-600 font-medium whitespace-nowrap">
                                {format(new Date(entry.date), 'MM-dd HH:mm', { locale: zhCN })}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <Hash className="w-3.5 h-3.5 text-secondary-300 flex-shrink-0" />
                              <span className="text-sm font-mono font-semibold text-secondary-800">
                                {entry.orderNo}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              {entry.type === 'income' ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                  <ArrowUpRight className="w-3 h-3" />
                                  收入
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-100">
                                  <ArrowDownRight className="w-3 h-3" />
                                  {entry.refundType}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <span
                              className={cn(
                                'text-lg font-bold font-display',
                                entry.type === 'income' ? 'text-emerald-600' : 'text-rose-500',
                              )}
                            >
                              {entry.type === 'income' ? '+' : '-'}¥{entry.amount}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            {entry.type === 'income' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                                {entry.status}
                              </span>
                            ) : (
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border',
                                  Object.values(REFUND_STATUS_LABEL).find(
                                    (c) => c.label === entry.status,
                                  )?.bg,
                                  Object.values(REFUND_STATUS_LABEL).find(
                                    (c) => c.label === entry.status,
                                  )?.color,
                                )}
                              >
                                {entry.status}
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <User className="w-3.5 h-3.5 text-secondary-300 flex-shrink-0" />
                              <span className="text-sm text-secondary-700 font-medium">
                                {entry.relatedPerson}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={() => setShowDetails(isExpanded ? null : entry.id)}
                                className="p-2 rounded-lg hover:bg-white text-secondary-400 hover:text-primary-600 hover:shadow-sm transition-all flex items-center gap-1"
                              >
                                <Eye className="w-4 h-4" />
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.tr
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25 }}
                              className="bg-gradient-to-r from-secondary-50/50 to-white"
                            >
                              <td colSpan={7} className="px-5 py-0 overflow-hidden">
                                <motion.div
                                  initial={{ y: -10, opacity: 0 }}
                                  animate={{ y: 0, opacity: 1 }}
                                  exit={{ y: -10, opacity: 0 }}
                                  className="py-4"
                                >
                                  <div className="p-4 bg-white rounded-xl border border-secondary-100">
                                    <div className="flex items-center gap-2 mb-4">
                                      <DollarSign
                                        className={cn(
                                          'w-4 h-4',
                                          entry.type === 'income' ? 'text-emerald-500' : 'text-rose-500',
                                        )}
                                      />
                                      <span className="font-semibold text-secondary-800">
                                        {detail.title}详情
                                      </span>
                                      <span className="ml-auto text-xs text-secondary-400">
                                        ID: {entry.id}
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                      {detail.items.map((item, i) => (
                                        <div
                                          key={i}
                                          className="p-3 bg-secondary-50/60 rounded-lg"
                                        >
                                          <div className="text-xs text-secondary-400 mb-1">
                                            {item.label}
                                          </div>
                                          <div className="text-sm font-medium text-secondary-700 break-words">
                                            {item.value}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </motion.div>
                              </td>
                            </motion.tr>
                          )}
                        </AnimatePresence>
                      </>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-secondary-100 bg-gradient-to-r from-secondary-50/50 to-white flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-sm text-secondary-500">
            共 <span className="font-bold text-secondary-700">{filteredEntries.length}</span> 条记录
            {filteredEntries.length !== ledgerEntries.length && (
              <span className="text-secondary-400 ml-2">
                （总计 {ledgerEntries.length} 条）
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100">
                <ArrowUpRight className="w-3 h-3" />
                收入
              </span>
              <span className="font-bold text-emerald-600">
                ¥
                {filteredEntries
                  .filter((e) => e.type === 'income')
                  .reduce((s, e) => s + e.amount, 0)
                  .toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-100">
                <ArrowDownRight className="w-3 h-3" />
                退款
              </span>
              <span className="font-bold text-rose-600">
                ¥
                {filteredEntries
                  .filter((e) => e.type === 'refund')
                  .reduce((s, e) => s + e.amount, 0)
                  .toLocaleString()}
              </span>
            </div>
            <div className="h-4 w-px bg-secondary-200" />
            <div className="flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-primary-500" />
              <span className="text-xs text-secondary-500">净额</span>
              <span className="text-lg font-bold font-display text-primary-600">
                ¥
                {filteredEntries
                  .reduce((s, e) => s + (e.type === 'income' ? e.amount : -e.amount), 0)
                  .toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
