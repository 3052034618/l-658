import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  UserCheck,
  Sparkles,
  Trophy,
  Calendar,
  MapPin,
  Phone,
  RefreshCcw,
  MessageSquare,
  Star,
  Image,
  Car,
  Dog,
  Thermometer,
  Heart,
  Utensils,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { useRefundStore } from '@/stores/refundStore';
import { StatusBadge, StarRating } from '@/components/ui/Badges';
import { SERVICE_STEP_LABELS } from '@/constants/labels';
import type { ServiceLog, ServiceLogType, RefundRequest } from '@/types';
import { format } from 'date-fns';
import { clsx } from 'clsx';

const iconMap: Record<string, typeof Clock> = {
  clock: Clock,
  check: CheckCircle2,
  user: UserCheck,
  sparkles: Sparkles,
  trophy: Trophy,
};

const logTypeConfig: Record<ServiceLogType, { label: string; icon: typeof Clock; color: string }> = {
  checkin: { label: '到店登记', icon: Dog, color: 'bg-blue-100 text-blue-600' },
  progress: { label: '服务进展', icon: Sparkles, color: 'bg-primary-100 text-primary-600' },
  photo: { label: '照片更新', icon: Image, color: 'bg-purple-100 text-purple-600' },
  alert: { label: '异常提醒', icon: AlertCircle, color: 'bg-red-100 text-red-600' },
  complete: { label: '服务完成', icon: Trophy, color: 'bg-emerald-100 text-emerald-600' },
};

export default function OwnerOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const getOrderById = useOrderStore((s) => s.getOrderById);
  const getByOrderId = useRefundStore((s) => s.getByOrderId);
  const order = id ? getOrderById(id) : undefined;
  const refundRequest = order ? getByOrderId(order.id) : undefined;

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('action') === 'review') {
      setShowReviewModal(true);
    }
  }, [searchParams]);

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

  const currentStepIndex = SERVICE_STEP_LABELS.findIndex((s) => s.key === order.status);
  const photosByStep = useMemo(() => {
    const result: Record<number, { stepName: string; photos: string[]; logId: string }> = {};
    const stepNames = order.serviceType === 'grooming'
      ? ['接宠', '洗澡', '修剪', '吹干', '造型', '完成']
      : ['入住', '首日', '每日', '离店'];
    order.serviceLogs.forEach((log) => {
      if (log.photos && log.photos.length > 0) {
        const key = log.stepIndex ?? -1;
        const stepName = key >= 0 ? stepNames[key] || '服务中' : log.type === 'checkin' ? '到店登记' : '服务中';
        if (!result[key]) {
          result[key] = { stepName, photos: [], logId: log.id };
        }
        log.photos.forEach((p) => {
          if (!result[key].photos.includes(p)) {
            result[key].photos.push(p);
          }
        });
      }
    });
    return result;
  }, [order.serviceLogs, order.serviceType]);

  const allPhotos = order.serviceLogs.reduce<string[]>((acc, log) => {
    log.photos?.forEach((p) => acc.push(p));
    return acc;
  }, []);

  const canRefund = ['confirmed', 'assigned', 'in_service'].includes(order.status);
  const canReview = order.status === 'completed' && !order.rating;
  const hasPickup = !!order.pickupAddress;

  return (
    <div className="min-h-full">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/owner/orders')}
          className="w-10 h-10 rounded-xl bg-white border border-secondary-100 flex items-center justify-center text-secondary-500 hover:bg-secondary-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800">订单详情</h1>
          <p className="text-sm text-secondary-400 mt-0.5">订单号 {order.orderNo}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          className="lg:col-span-2 space-y-5"
        >
          <div className="bg-white rounded-2xl border border-secondary-100 p-6">
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="text-sm text-secondary-400 mb-1">订单状态</div>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-gradient-to-br from-primary-50 to-secondary-50 rounded-2xl">
                  <QRCodeSVG value={order.qrCode} size={88} level="M" />
                </div>
                <span className="text-xs text-secondary-400">扫码核销</span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-secondary-50">
              <div>
                <div className="text-sm text-secondary-400 mb-2">宠物信息</div>
                <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary-50 to-0 rounded-xl">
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
                </div>
              </div>

              <div>
                <div className="text-sm text-secondary-400 mb-2">服务明细</div>
                <div className="space-y-2">
                  {order.services.map((svc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-secondary-50 rounded-xl"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-primary-600" />
                        </div>
                        <span className="text-sm font-medium text-secondary-700">{svc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-secondary-50 rounded-xl">
                  <div className="flex items-center gap-1.5 text-secondary-400 text-xs mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>服务时间</span>
                  </div>
                  <div className="text-sm font-medium text-secondary-700">
                    {format(new Date(order.startTime), 'MM月dd日 HH:mm')}
                  </div>
                </div>
                <div className="p-3 bg-secondary-50 rounded-xl">
                  <div className="flex items-center gap-1.5 text-secondary-400 text-xs mb-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>服务门店</span>
                  </div>
                  <div className="text-sm font-medium text-secondary-700 truncate">
                    {order.storeName}
                  </div>
                </div>
              </div>

              {order.assignedStaffName && (
                <div className="p-3 bg-indigo-50 rounded-xl">
                  <div className="flex items-center gap-1.5 text-secondary-400 text-xs mb-1">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>服务人员</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center overflow-hidden">
                      <span className="text-sm font-bold text-indigo-600">
                        {order.assignedStaffName.charAt(0)}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-secondary-700">
                      {order.assignedStaffName}
                    </span>
                    <span className="text-xs text-secondary-400">美容师</span>
                  </div>
                </div>
              )}

              {hasPickup && (
                <div className="p-3 bg-emerald-50 rounded-xl">
                  <div className="flex items-center gap-1.5 text-secondary-400 text-xs mb-1">
                    <Car className="w-3.5 h-3.5" />
                    <span>接送地址</span>
                  </div>
                  <div className="text-sm font-medium text-secondary-700 mt-1">
                    {order.pickupAddress}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-secondary-100 p-6">
            <div className="text-sm text-secondary-400 mb-4">费用明细</div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-secondary-600">订单总额</span>
                <span className="text-sm text-secondary-700">¥{order.totalAmount}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-secondary-600">优惠减免</span>
                <span className="text-sm text-emerald-600">-¥0</span>
              </div>
              <div className="h-px bg-secondary-100 my-2" />
              <div className="flex justify-between items-center">
                <span className="font-semibold text-secondary-800">实付金额</span>
                <span className="text-2xl font-display font-bold text-primary-600">
                  ¥{order.paidAmount}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl p-5 text-white">
            <div className="flex items-center gap-2 mb-3">
              <Phone className="w-5 h-5" />
              <span className="font-semibold">联系门店</span>
            </div>
            <p className="text-sm text-white/80 mb-4">有任何问题随时联系我们的客服</p>
            <button className="w-full py-2.5 rounded-xl bg-white/20 hover:bg-white/30 transition-colors font-medium text-sm">
              拨打门店电话
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24, delay: 0.1 }}
          className="lg:col-span-3 space-y-5"
        >
          <div className="bg-white rounded-2xl border border-secondary-100 p-6">
          <div className="text-lg font-semibold text-secondary-800 mb-6">服务进度</div>
            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary-200 via-secondary-200 to-secondary-100" />
              <div className="space-y-6">
                {SERVICE_STEP_LABELS.map((step, idx) => {
                  const Icon = iconMap[step.icon];
                  const isCompleted = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;
                  return (
                    <motion.div
                      key={step.key}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-4 relative"
                    >
                      <div
                      className={clsx(
                        'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 relative z-10 transition-all duration-300',
                        isCompleted
                          ? 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-lg shadow-primary-500/30'
                          : 'bg-white border-2 border-secondary-200 text-secondary-300'
                      )}
                    >
                      <Icon className={clsx('w-5 h-5', isCurrent && 'animate-pulse')} />
                    </div>
                    <div className="flex-1 pt-1">
                      <div
                        className={clsx(
                          'font-semibold',
                          isCompleted ? 'text-secondary-800' : 'text-secondary-400'
                        )}
                      >
                        {step.label}
                      </div>
                      <div className="text-xs text-secondary-400 mt-0.5">
                        {idx <= currentStepIndex ? '已完成' : '等待中'}
                      </div>
                    </div>
                  </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {refundRequest && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-2xl border border-orange-100 p-6 shadow-card"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                    <RefreshCcw className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-secondary-800">退款进度</div>
                    <div className="text-xs text-secondary-400">
                      {refundRequest.type === 'change' ? '服务变更' : refundRequest.consumedRatio === 0 ? '全额退款' : '部分退款'} · 申请单号 {refundRequest.id}
                    </div>
                  </div>
                </div>
                <span className={clsx(
                  'px-3 py-1.5 rounded-full text-xs font-bold',
                  refundRequest.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                  refundRequest.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                  refundRequest.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                  'bg-purple-100 text-purple-700'
                )}>
                  {refundRequest.status === 'pending' ? '待审核' :
                   refundRequest.status === 'approved' ? '已通过待打款' :
                   refundRequest.status === 'rejected' ? '已驳回' : '已退款到账'}
                </span>
              </div>

              <div className="mb-6 p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                <div className="text-xs text-secondary-400 mb-2">退款原因</div>
                <div className="text-sm text-secondary-700">{refundRequest.reason}</div>
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">申请金额</div>
                    <div className="text-lg font-bold text-secondary-800">¥{refundRequest.requestedAmount}</div>
                  </div>
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">系统计算</div>
                    <div className="text-lg font-bold text-emerald-600">¥{refundRequest.calculatedAmount}</div>
                  </div>
                  <div>
                    <div className="text-xs text-secondary-400 mb-1">消耗比例</div>
                    <div className="text-lg font-bold text-orange-600">{Math.round(refundRequest.consumedRatio * 100)}%</div>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute left-[18px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-orange-200 via-primary-200 to-emerald-200" />
                <div className="space-y-5">
                  <RefundStepItem
                    icon={RefreshCcw}
                    color="bg-orange-500"
                    label="申请提交"
                    done={true}
                    time={format(new Date(refundRequest.createdAt), 'yyyy-MM-dd HH:mm')}
                    staff={`申请人：${refundRequest.applicantName}`}
                    amount={`申请 ¥${refundRequest.requestedAmount}`}
                  />
                  <RefundStepItem
                    icon={UserCheck}
                    color={refundRequest.status !== 'pending' ? 'bg-primary-500' : 'bg-gray-300'}
                    label="客服审核"
                    done={refundRequest.status !== 'pending'}
                    active={refundRequest.status === 'pending'}
                    time={refundRequest.reviewedAt ? format(new Date(refundRequest.reviewedAt), 'yyyy-MM-dd HH:mm') : '等待审核中...'}
                    staff={refundRequest.reviewerName ? `审核人：${refundRequest.reviewerName}` : undefined}
                    amount={refundRequest.reviewerName ? `核准 ¥${refundRequest.calculatedAmount}` : undefined}
                    comment={refundRequest.reviewComment}
                    status={refundRequest.status === 'approved' ? '通过' : refundRequest.status === 'rejected' ? '驳回' : undefined}
                  />
                  {(refundRequest.status === 'approved' || refundRequest.status === 'paid') && (
                    <RefundStepItem
                      icon={Sparkles}
                      color={refundRequest.status === 'paid' ? 'bg-emerald-500' : 'bg-gray-300'}
                      label="财务打款"
                      done={refundRequest.status === 'paid'}
                      active={refundRequest.status === 'approved'}
                      time={refundRequest.paidAt ? format(new Date(refundRequest.paidAt), 'yyyy-MM-dd HH:mm') : '待财务处理...'}
                      staff={refundRequest.paidAt ? '处理人：财务系统' : undefined}
                      amount={refundRequest.paidAt ? `到账 ¥${refundRequest.calculatedAmount}` : undefined}
                    />
                  )}
                </div>
              </div>

              {refundRequest.status === 'pending' && (
                <button
                  onClick={() => navigate(`/owner/orders/${order!.id}/refund`)}
                  className="w-full mt-6 py-3 rounded-xl font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCcw className="w-4 h-4" />
                  修改退款申请
                </button>
              )}
            </motion.div>
          )}

          <div className="bg-white rounded-2xl border border-secondary-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="text-lg font-semibold text-secondary-800">服务日志</div>
              <div className="text-sm text-secondary-400">{order.serviceLogs.length} 条记录</div>
            </div>

            {order.serviceLogs.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-16 h-16 rounded-full bg-secondary-50 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-secondary-200" />
                </div>
                <div className="text-sm text-secondary-400">服务暂未开始，开始后会在这里更新日志哦~</div>
              </div>
            ) : (
              <div className="space-y-4">
                {order.serviceLogs.map((log, idx) => (
                  <ServiceLogItem key={log.id} log={log} isLast={idx === order.serviceLogs.length - 1} />
                ))}
              </div>
            )}
          </div>

          {Object.keys(photosByStep).length > 0 && (
            <div className="bg-white rounded-2xl border border-secondary-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                  <Image className="w-5 h-5 text-purple-500" />
                  <span className="text-lg font-semibold text-secondary-800">照片记录</span>
                </div>
                <div className="text-sm text-secondary-400">{allPhotos.length} 张 · {Object.keys(photosByStep).length} 个步骤</div>
              </div>
              <div className="space-y-6">
                {(Object.entries(photosByStep) as [string, { stepName: string; photos: string[]; logId: string }][]).map(([stepKey, group], groupIdx) => (
                  <div key={stepKey}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700">
                        {group.stepName}
                      </span>
                      <span className="text-xs text-secondary-400">{group.photos.length} 张</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {group.photos.map((photo, idx) => (
                        <motion.div
                          key={`${stepKey}-${idx}`}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: (groupIdx * group.photos.length + idx) * 0.03 }}
                          className="relative aspect-square rounded-xl overflow-hidden cursor-pointer group shadow-soft hover:shadow-floating transition-all"
                          onClick={() => setExpandedPhoto(photo)}
                        >
                          <img
                            src={photo}
                            alt={`${group.stepName}-${idx + 1}`}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-secondary-100 p-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {canRefund && (
                <button
                  onClick={() => navigate(`/owner/orders/${order.id}/refund`)}
                  className="flex-1 py-3 px-5 rounded-xl font-medium text-orange-600 bg-orange-50 hover:bg-orange-100 transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCcw className="w-4 h-4" />
                  申请退款
                </button>
              )}
              {hasPickup && (
                <button className="flex-1 py-3 px-5 rounded-xl font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2">
                  <Car className="w-4 h-4" />
                  接送详情
                </button>
              )}
              {canReview && (
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="flex-1 py-3 px-5 rounded-xl font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30 transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  去评价
                </button>
              )}
              {order.rating && (
                <div className="flex-1 py-3 px-5 rounded-xl font-medium bg-secondary-50 text-secondary-500 flex items-center justify-center gap-2">
                  <StarRating value={order.rating} size="md" />
                  <span className="text-sm">已评价</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {expandedPhoto && (
          <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setExpandedPhoto(null)}
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={expandedPhoto}
              alt="放大照片"
              className="max-w-5xl max-h-[85vh] rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReviewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowReviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-6">
                <h3 className="text-xl font-display font-bold text-secondary-800 mb-1">服务评价</h3>
                <p className="text-sm text-secondary-400">您的评价对我们很重要</p>
              </div>

              <div className="mb-5">
                <div className="text-sm font-medium text-secondary-600 mb-3 text-center">服务评分</div>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      onClick={() => setRating(i)}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={clsx(
                          'w-9 h-9 transition-colors',
                          i <= rating
                            ? 'fill-accent-gold text-accent-gold'
                            : 'fill-gray-100 text-gray-200'
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <div className="text-sm font-medium text-secondary-600 mb-2">评价内容</div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="分享一下您的服务体验吧~"
                  rows={4}
                  className="w-full p-4 rounded-xl bg-secondary-50 border border-secondary-100 text-sm text-secondary-700 placeholder-secondary-300 resize-none focus:outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-3 rounded-xl font-medium text-secondary-600 bg-secondary-50 hover:bg-secondary-100 transition-colors"
                >
                  取消
                </button>
                <button className="flex-1 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30 transition-all">
                  提交评价
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ServiceLogItem({ log, isLast }: { log: ServiceLog; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const config = logTypeConfig[log.type];
  const Icon = config.icon;
  const hasHealthData = !!log.healthData;
  const hasPhotos = !!log.photos && log.photos.length > 0;
  const hasHistory = !!log.editHistory && log.editHistory.length > 0;
  const hasExtra = hasHealthData || hasPhotos || hasHistory;

  return (
    <div className={clsx(!isLast && 'pb-4 border-b border-secondary-50')}>
      <div className="flex items-start gap-3">
        <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0', config.color)}>
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-sm text-secondary-800">{config.label}</span>
            <span className="text-xs text-secondary-400">
              {format(new Date(log.timestamp), 'HH:mm')}
            </span>
          </div>
          <div className="text-sm text-secondary-600 mb-2">{log.content}</div>
          {log.staffName && (
            <div className="text-xs text-secondary-400">— {log.staffName}</div>
          )}

          {hasExtra && (
            <>
              <div className="flex items-center gap-3 mt-2">
                <button
                  onClick={() => setExpanded(!expanded)}
                  className="flex items-center gap-1 text-xs text-primary-500 hover:text-primary-600 transition-colors"
                >
                  {expanded ? '收起' : '展开详情'}
                  {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
                {hasHistory && (
                  <button
                    onClick={() => setShowHistory(!showHistory)}
                    className="flex items-center gap-1 text-xs text-secondary-400 hover:text-secondary-600 transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {showHistory ? '收起修改历史' : `查看修改历史(${log.editHistory!.length})`}
                  </button>
                )}
              </div>
              <AnimatePresence>
                {expanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    {hasHealthData && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-xl space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="flex items-center gap-1.5 text-xs">
                            <Thermometer className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-secondary-500">体温</span>
                            <span className="font-medium text-secondary-700 ml-auto">
                              {log.healthData!.temperature}℃
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs">
                            <Heart className="w-3.5 h-3.5 text-pink-500" />
                            <span className="text-secondary-500">精神</span>
                            <span className="font-medium text-secondary-700 ml-auto">
                              {log.healthData!.spirit === 'good' ? '良好' : log.healthData!.spirit === 'normal' ? '一般' : '较差'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs">
                            <Utensils className="w-3.5 h-3.5 text-amber-500" />
                            <span className="text-secondary-500">食欲</span>
                            <span className="font-medium text-secondary-700 ml-auto">
                              {log.healthData!.appetite === 'good' ? '良好' : log.healthData!.appetite === 'normal' ? '一般' : '较差'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                    {hasPhotos && (
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {log.photos!.map((photo, idx) => (
                          <img
                            key={idx}
                            src={photo}
                            alt={`日志照片${idx + 1}`}
                            className="aspect-square rounded-lg object-cover"
                          />
                        ))}
                      </div>
                    )}
                    {hasHistory && showHistory && (
                      <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
                        <div className="text-xs font-semibold text-amber-700 mb-3">修改历史</div>
                        <div className="space-y-3">
                          {log.editHistory!.map((record, idx) => (
                            <div key={idx} className="pb-3 border-b border-amber-100 last:border-b-0 last:pb-0">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold">
                                  第{idx + 1}次修改
                                </span>
                                <span className="text-[10px] text-secondary-400">
                                  {format(new Date(record.timestamp), 'MM-dd HH:mm')}
                                </span>
                                {record.staffName && (
                                  <span className="text-[10px] text-secondary-400">
                                    操作人：{record.staffName}
                                  </span>
                                )}
                              </div>
                              {record.oldContent !== record.newContent && (
                                <div className="text-[11px] space-y-1">
                                  <div className="text-secondary-500">
                                    原备注：<span className="line-through">{record.oldContent}</span>
                                  </div>
                                  <div className="text-emerald-700 font-medium">
                                    新备注：{record.newContent}
                                  </div>
                                </div>
                              )}
                              {record.addedPhotos && record.addedPhotos.length > 0 && (
                                <div className="mt-2">
                                  <div className="text-[10px] text-secondary-400 mb-1">新增照片 ({record.addedPhotos.length}张)</div>
                                  <div className="grid grid-cols-3 gap-1.5">
                                    {record.addedPhotos.map((photo, pIdx) => (
                                      <img
                                        key={pIdx}
                                        src={photo}
                                        alt={`历史照片${pIdx + 1}`}
                                        className="aspect-square rounded-md object-cover"
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface RefundStepItemProps {
  icon: typeof RefreshCcw;
  color: string;
  label: string;
  done: boolean;
  active?: boolean;
  time: string;
  staff?: string;
  amount?: string;
  comment?: string;
  status?: '通过' | '驳回';
}

function RefundStepItem({ icon: Icon, color, label, done, active, time, staff, amount, comment, status }: RefundStepItemProps) {
  return (
    <div className="flex items-start gap-4 relative z-10">
      <div className={clsx(
        'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ring-4 ring-white shadow-soft',
        color,
        active && 'animate-pulse',
      )}>
        <Icon className={clsx('w-4.5 h-4.5', done ? 'text-white' : 'text-white/70')} />
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className={clsx(
            'font-semibold text-sm',
            done ? 'text-secondary-800' : active ? 'text-primary-600' : 'text-secondary-400'
          )}>
            {label}
          </span>
          {status && (
            <span className={clsx(
              'px-2 py-0.5 rounded-full text-[10px] font-bold',
              status === '通过' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            )}>
              {status}
            </span>
          )}
          {amount && (
            <span className={clsx(
              'px-2 py-0.5 rounded-full text-[10px] font-bold',
              status === '驳回' ? 'bg-gray-100 text-gray-500' : 'bg-primary-50 text-primary-600'
            )}>
              {amount}
            </span>
          )}
        </div>
        <div className="text-xs text-secondary-500 mb-1">{time}</div>
        {staff && (
          <div className="text-xs text-secondary-400 mb-1">{staff}</div>
        )}
        {comment && (
          <div className="mt-2 p-2.5 bg-rose-50 rounded-lg text-xs text-rose-700 border border-rose-100">
            <div className="font-semibold mb-0.5">驳回原因：</div>
            {comment}
          </div>
        )}
      </div>
    </div>
  );
}
