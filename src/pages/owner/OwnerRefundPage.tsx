import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  RefreshCcw,
  Calendar,
  Sparkles,
  DollarSign,
  Percent,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { useRefundStore } from '@/stores/refundStore';
import { useMessageStore } from '@/stores/messageStore';
import { StatusBadge } from '@/components/ui/Badges';
import { clsx } from 'clsx';
import { format } from 'date-fns';

type RefundType = 'full' | 'partial' | 'change';

interface RefundOption {
  key: RefundType;
  label: string;
  description: string;
  icon: typeof RefreshCcw;
}

const REFUND_OPTIONS: RefundOption[] = [
  {
    key: 'full',
    label: '全额退款',
    description: '未消费的订单，申请全额退款',
    icon: DollarSign,
  },
  {
    key: 'partial',
    label: '部分退款',
    description: '已部分消费，按比例计算退款',
    icon: Percent,
  },
  {
    key: 'change',
    label: '变更服务',
    description: '调整预约时间或服务内容',
    icon: RefreshCcw,
  },
];

const REFUND_REASONS = [
  '行程临时变更',
  '宠物身体不适',
  '对服务不满意',
  '找到了更合适的门店',
  '价格原因',
  '其他原因',
];

export default function OwnerRefundPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getOrderById = useOrderStore((s) => s.getOrderById);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const addRequest = useRefundStore((s) => s.addRequest);
  const updateRequest = useRefundStore((s) => s.updateRequest);
  const getPendingByOrderId = useRefundStore((s) => s.getPendingByOrderId);
  const pushNotification = useMessageStore((s) => s.pushNotification);
  const order = id ? getOrderById(id) : undefined;
  const existingPending = order ? getPendingByOrderId(order.id) : undefined;
  const [operationType] = useState<'new' | 'update'>(existingPending ? 'update' : 'new');

  const [refundType, setRefundType] = useState<RefundType>(() => {
    if (!existingPending) return 'partial';
    return existingPending.type === 'change' ? 'change' : existingPending.consumedRatio === 0 ? 'full' : 'partial';
  });
  const [reason, setReason] = useState(existingPending?.reason || '');
  const [consumedRatio, setConsumedRatio] = useState(existingPending ? Math.round(existingPending.consumedRatio * 100) : 30);
  const [description, setDescription] = useState('');
  const [showReasons, setShowReasons] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const calculation = useMemo(() => {
    if (!order) return { total: 0, consumed: 0, refund: 0 };
    const total = order.totalAmount;
    const consumed = Math.round(total * (consumedRatio / 100));
    const refund =
      refundType === 'full'
        ? total
        : refundType === 'partial'
        ? total - consumed
        : 0;
    return { total, consumed, refund };
  }, [order, consumedRatio, refundType]);

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-secondary-400 mb-4">订单不存在</div>
        <button
          onClick={() => navigate('/owner/orders')}
          className="px-4 py-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors"
        >
          返回订单列表
        </button>
      </div>
    );
  }

  const handleSubmit = () => {
    if (!order || (!reason && refundType !== 'change')) return;
    updateOrderStatus(order.id, 'refunding');

    const requestData = {
      orderId: order.id,
      orderNo: order.orderNo,
      applicantId: order.ownerId,
      applicantName: order.ownerName,
      type: (refundType === 'change' ? 'change' : 'refund') as 'refund' | 'change',
      reason: reason || '服务变更申请',
      consumedRatio: refundType === 'full' ? 0 : consumedRatio / 100,
      requestedAmount: calculation.refund,
      calculatedAmount: calculation.refund,
      status: 'pending' as const,
    };

    if (existingPending) {
      updateRequest(existingPending.id, requestData);
      pushNotification({
        userId: 'u_005',
        type: 'refund',
        title: '退款申请已更新',
        content: `订单 ${order.orderNo} 的退款申请已更新，${refundType === 'full' ? '全额' : refundType === 'partial' ? '部分' : '变更'}退款 ¥${calculation.refund}，请尽快处理。`,
        relatedId: order.id,
        relatedType: 'refund',
      });
      pushNotification({
        userId: order.ownerId,
        type: 'refund',
        title: '退款申请已更新',
        content: `订单 ${order.orderNo} 的退款申请已更新，客服将在1-2个工作日内审核。`,
        relatedId: order.id,
        relatedType: 'order',
      });
    } else {
      addRequest(requestData);
      pushNotification({
        userId: 'u_005',
        type: 'refund',
        title: '新退款申请待审核',
        content: `订单 ${order.orderNo} 申请${refundType === 'full' ? '全额' : refundType === 'partial' ? '部分' : '变更'}退款 ¥${calculation.refund}，请尽快处理。`,
        relatedId: order.id,
        relatedType: 'refund',
      });
      pushNotification({
        userId: order.ownerId,
        type: 'refund',
        title: '退款申请已提交',
        content: `订单 ${order.orderNo} 的退款申请已提交，客服将在1-2个工作日内审核。`,
        relatedId: order.id,
        relatedType: 'order',
      });
    }
    setSubmitted(true);
  };

  const handleBack = () => {
    if (submitted) {
      navigate('/owner/orders');
    } else {
      navigate(`/owner/orders/${order.id}`);
    }
  };

  return (
    <div className="min-h-full">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={handleBack}
          className="w-10 h-10 rounded-xl bg-white border border-secondary-100 flex items-center justify-center text-secondary-500 hover:bg-secondary-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800">
            {operationType === 'update' ? '修改退款申请' : '申请退款'}
          </h1>
          <p className="text-sm text-secondary-400 mt-0.5">订单号 {order.orderNo}</p>
        </div>
      </div>

      {submitted ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg mx-auto"
        >
          <div className="bg-white rounded-3xl border border-secondary-100 p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
            <h2 className="text-2xl font-display font-bold text-secondary-800 mb-2">
              {operationType === 'update' ? '申请已更新' : '申请已提交'}
            </h2>
            <p className="text-secondary-500 mb-6">
              {operationType === 'update'
                ? '您的退款申请内容已更新，客服会在1-2个工作日内审核，请留意消息通知'
                : '我们的客服会在1-2个工作日内审核您的申请，请留意消息通知'}
            </p>

            {refundType !== 'change' && (
              <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl p-5 mb-6 text-left">
                <div className="text-sm text-secondary-500 mb-3">预计退款金额</div>
                <div className="text-4xl font-display font-bold text-primary-600 mb-2">
                  ¥{calculation.refund}
                </div>
                <div className="text-xs text-secondary-400">
                  原订单金额 ¥{calculation.total}
                  {refundType === 'partial' &&
                    ` · 已消费 ¥${calculation.consumed}（${consumedRatio}%）`}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => navigate('/owner/orders')}
                className="w-full py-3 rounded-xl font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30 transition-all"
              >
                查看订单列表
              </button>
              <button
                onClick={() => setSubmitted(false)}
                className="w-full py-3 rounded-xl font-medium text-secondary-600 bg-secondary-50 hover:bg-secondary-100 transition-colors"
              >
                继续修改申请
              </button>
            </div>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl border border-secondary-100 p-6 sticky top-6">
              <div className="text-sm text-secondary-400 mb-4">订单信息</div>

              <div className="flex items-center gap-3 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  <span className="text-2xl font-display font-bold text-primary-600">
                    {order.petName.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-secondary-800">{order.petName}</div>
                  <div className="text-sm text-secondary-500">
                    {order.petBreed} · {order.petWeight}kg
                  </div>
                </div>
                <div className="ml-auto">
                  <StatusBadge status={order.status} />
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-secondary-50">
                <div className="flex items-center gap-2.5 text-sm">
                  <Sparkles className="w-4 h-4 text-primary-500 flex-shrink-0" />
                  <span className="text-secondary-500">服务项目</span>
                  <span className="text-secondary-700 font-medium ml-auto">
                    {order.services.join('、')}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <Calendar className="w-4 h-4 text-secondary-500 flex-shrink-0" />
                  <span className="text-secondary-500">服务时间</span>
                  <span className="text-secondary-700 font-medium ml-auto text-right">
                    {format(new Date(order.startTime), 'MM月dd日 HH:mm')}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-sm pt-3 border-t border-secondary-50">
                  <DollarSign className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="text-secondary-500">订单金额</span>
                  <span className="text-lg font-display font-bold text-primary-600 ml-auto">
                    ¥{order.totalAmount}
                  </span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-100">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-700 space-y-1">
                    <div className="font-medium">退款规则</div>
                    <div className="text-amber-600/80 text-xs leading-relaxed">
                      · 提前24小时取消可全额退款<br />
                      · 已消费部分按比例扣除<br />
                      · 退款将在审核后1-3个工作日原路返回
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
            className="lg:col-span-3 space-y-5"
          >
            <div className="bg-white rounded-2xl border border-secondary-100 p-6">
              <div className="text-lg font-semibold text-secondary-800 mb-4">退款类型</div>
              <div className="space-y-3">
                {REFUND_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = refundType === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => setRefundType(opt.key)}
                      className={clsx(
                        'w-full p-4 rounded-xl border-2 text-left transition-all duration-300',
                        isSelected
                          ? 'border-primary-500 bg-primary-50/50 shadow-lg shadow-primary-500/10'
                          : 'border-secondary-100 bg-white hover:border-secondary-200 hover:bg-secondary-50'
                      )}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className={clsx(
                            'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors',
                            isSelected
                              ? 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white'
                              : 'bg-secondary-100 text-secondary-500'
                          )}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <div
                              className={clsx(
                                'font-semibold',
                                isSelected ? 'text-primary-700' : 'text-secondary-800'
                              )}
                            >
                              {opt.label}
                            </div>
                            <div
                              className={clsx(
                                'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                                isSelected
                                  ? 'border-primary-500 bg-primary-500'
                                  : 'border-secondary-300'
                              )}
                            >
                              {isSelected && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                              )}
                            </div>
                          </div>
                          <div className="text-sm text-secondary-500 mt-1">{opt.description}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-secondary-100 p-6">
              <div className="text-lg font-semibold text-secondary-800 mb-4">退款原因</div>

              <div className="relative mb-4">
                <button
                  onClick={() => setShowReasons(!showReasons)}
                  className={clsx(
                    'w-full p-4 rounded-xl border text-left flex items-center justify-between transition-all',
                    reason
                      ? 'border-primary-200 bg-primary-50/30'
                      : 'border-secondary-100 bg-secondary-50 hover:border-secondary-200'
                  )}
                >
                  <span className={clsx(reason ? 'text-secondary-800' : 'text-secondary-400')}>
                    {reason || '请选择退款原因'}
                  </span>
                  {showReasons ? (
                    <ChevronUp className="w-5 h-5 text-secondary-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-secondary-400" />
                  )}
                </button>

                {showReasons && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute z-10 top-full left-0 right-0 mt-2 bg-white rounded-xl border border-secondary-100 shadow-lg overflow-hidden"
                  >
                    {REFUND_REASONS.map((r) => (
                      <button
                        key={r}
                        onClick={() => {
                          setReason(r);
                          setShowReasons(false);
                        }}
                        className={clsx(
                          'w-full px-4 py-3 text-left text-sm transition-colors',
                          reason === r
                            ? 'bg-primary-50 text-primary-700 font-medium'
                            : 'text-secondary-700 hover:bg-secondary-50'
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>

              <div>
                <div className="text-sm font-medium text-secondary-600 mb-2">补充说明（选填）</div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="请详细描述您的退款原因，有助于更快通过审核~"
                  rows={3}
                  className="w-full p-4 rounded-xl bg-secondary-50 border border-secondary-100 text-sm text-secondary-700 placeholder-secondary-300 resize-none focus:outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                />
              </div>
            </div>

            {refundType === 'partial' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-white rounded-2xl border border-secondary-100 p-6 overflow-hidden"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="text-lg font-semibold text-secondary-800">已消耗比例</div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-display font-bold text-primary-600">
                      {consumedRatio}
                    </span>
                    <span className="text-secondary-400">%</span>
                  </div>
                </div>

                <div className="relative mb-6">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={consumedRatio}
                    onChange={(e) => setConsumedRatio(Number(e.target.value))}
                    className="w-full h-3 rounded-full appearance-none bg-secondary-100 cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gradient-to-br [&::-webkit-slider-thumb]:from-primary-500 [&::-webkit-slider-thumb]:to-secondary-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-primary-500/30 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-white"
                    style={{
                      background: `linear-gradient(to right, #6366f1 0%, #6366f1 ${consumedRatio}%, #f1f5f9 ${consumedRatio}%, #f1f5f9 100%)`,
                    }}
                  />
                  <div className="flex justify-between mt-2 text-xs text-secondary-400">
                    <span>0% 未消费</span>
                    <span>50% 半程</span>
                    <span>100% 已完成</span>
                  </div>
                </div>

                <div className="p-4 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-xl">
                  <div className="flex items-center gap-2 text-sm font-medium text-secondary-600 mb-3">
                    <FileText className="w-4 h-4" />
                    <span>费用计算明细</span>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-secondary-500">订单总额</span>
                      <span className="text-secondary-700 font-medium">¥{calculation.total}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-secondary-500">
                        已消耗（{consumedRatio}%）
                      </span>
                      <span className="text-orange-600 font-medium">-¥{calculation.consumed}</span>
                    </div>
                    <div className="h-px bg-white/60 my-2" />
                    <div className="flex justify-between items-center">
                      <span className="text-secondary-700 font-semibold">可退款金额</span>
                      <span className="text-2xl font-display font-bold text-emerald-600">
                        ¥{calculation.refund}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {refundType === 'full' && (
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-100">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  <span className="font-semibold text-emerald-700">全额退款</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-secondary-500 text-sm">预计退款</span>
                  <span className="text-4xl font-display font-bold text-emerald-600 ml-2">
                    ¥{calculation.refund}
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => navigate(`/owner/orders/${order.id}`)}
                className="flex-1 py-3.5 rounded-xl font-medium text-secondary-600 bg-white border border-secondary-200 hover:bg-secondary-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!reason && refundType !== 'change'}
                className={clsx(
                  'flex-1 py-3.5 rounded-xl font-medium transition-all flex items-center justify-center gap-2',
                  !reason && refundType !== 'change'
                    ? 'bg-secondary-100 text-secondary-400 cursor-not-allowed'
                    : 'text-white bg-gradient-to-r from-orange-500 to-rose-500 hover:shadow-lg hover:shadow-orange-500/30'
                )}
              >
                <RefreshCcw className="w-4 h-4" />
                提交申请
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
