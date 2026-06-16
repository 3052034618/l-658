import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Thermometer,
  Clock,
  AlertCircle,
  Phone,
  ArrowRightLeft,
  Check,
  ShieldAlert,
  HeartPulse,
  Timer,
  X,
  ChevronDown,
  ChevronUp,
  Activity,
  Stethoscope,
  AlertOctagon,
} from 'lucide-react';
import { mockOrders } from '@/data/mockData';
import { cn } from '@/lib/utils';

type AlertTab = 'health' | 'timeout' | 'other';

type RiskLevel = 'high' | 'medium' | 'low';

interface BaseAlert {
  id: string;
  type: AlertTab;
  orderId: string;
  orderNo: string;
  petName: string;
  petBreed: string;
  ownerName: string;
  ownerPhone: string;
  occurredAt: string;
  resolved: boolean;
  expanded?: boolean;
}

interface HealthAlert extends BaseAlert {
  type: 'health';
  temperature: number;
  symptoms: string[];
  riskLevel: RiskLevel;
  spirit: 'good' | 'normal' | 'poor';
  appetite: 'good' | 'normal' | 'poor';
  notes?: string;
}

interface TimeoutAlert extends BaseAlert {
  type: 'timeout';
  expectedTime: string;
  overdueMinutes: number;
  timeoutType: 'checkin' | 'service' | 'pickup';
}

interface OtherAlert extends BaseAlert {
  type: 'other';
  title: string;
  description: string;
  priority: RiskLevel;
}

type Alert = HealthAlert | TimeoutAlert | OtherAlert;

const MOCK_ALERTS: Alert[] = [
  {
    id: 'a_001',
    type: 'health',
    orderId: 'o_002',
    orderNo: 'PS202606160002',
    petName: '咪咪',
    petBreed: '英国短毛猫',
    ownerName: '王小雅',
    ownerPhone: '138****6688',
    occurredAt: '2026-06-16T11:20:00',
    resolved: false,
    expanded: false,
    temperature: 39.2,
    symptoms: ['体温偏高', '精神萎靡', '食欲不振', '打喷嚏'],
    riskLevel: 'high',
    spirit: 'poor',
    appetite: 'poor',
    notes: '上午例行检查时发现体温异常，已隔离观察，建议兽医复诊确认',
  },
  {
    id: 'a_002',
    type: 'health',
    orderId: 'o_001',
    orderNo: 'PS202606160001',
    petName: '豆豆',
    petBreed: '柯基犬',
    ownerName: '王小雅',
    ownerPhone: '138****6688',
    occurredAt: '2026-06-16T15:10:00',
    resolved: false,
    temperature: 38.7,
    symptoms: ['轻微发热', '活动量减少'],
    riskLevel: 'medium',
    spirit: 'normal',
    appetite: 'good',
    notes: '美容过程中检测，可能是运动后体温升高，持续观察中',
  },
  {
    id: 'a_003',
    type: 'timeout',
    orderId: 'o_006',
    orderNo: 'PS202606160006',
    petName: '豆豆',
    petBreed: '柯基犬',
    ownerName: '王小雅',
    ownerPhone: '138****6688',
    occurredAt: '2026-06-16T16:15:00',
    resolved: false,
    expectedTime: '2026-06-16T16:00:00',
    overdueMinutes: 45,
    timeoutType: 'checkin',
  },
  {
    id: 'a_004',
    type: 'timeout',
    orderId: 'o_005',
    orderNo: 'PS202606160005',
    petName: '豆豆',
    petBreed: '柯基犬',
    ownerName: '王小雅',
    ownerPhone: '138****6688',
    occurredAt: '2026-06-16T13:30:00',
    resolved: false,
    expectedTime: '2026-06-16T13:00:00',
    overdueMinutes: 20,
    timeoutType: 'service',
  },
  {
    id: 'a_005',
    type: 'other',
    orderId: 'o_003',
    orderNo: 'PS202606160003',
    petName: '豆豆',
    petBreed: '柯基犬',
    ownerName: '王小雅',
    ownerPhone: '138****6688',
    occurredAt: '2026-06-16T10:45:00',
    resolved: false,
    title: '设备异常告警',
    description: '美容区3号吹水机温度传感器异常，可能影响烘干效果，建议检修',
    priority: 'low',
  },
  {
    id: 'a_006',
    type: 'other',
    orderId: 'o_001',
    orderNo: 'PS202606160001',
    petName: '豆豆',
    petBreed: '柯基犬',
    ownerName: '王小雅',
    ownerPhone: '138****6688',
    occurredAt: '2026-06-16T14:50:00',
    resolved: false,
    title: '用品库存预警',
    description: '柯基专用美容剪刀库存仅剩1把，建议尽快补货',
    priority: 'medium',
  },
];

const TAB_CONFIG: { key: AlertTab; label: string; icon: typeof AlertTriangle; badge: string }[] = [
  { key: 'health', label: '健康异常', icon: HeartPulse, badge: '健康' },
  { key: 'timeout', label: '超时未接', icon: Timer, badge: '超时' },
  { key: 'other', label: '其他', icon: AlertOctagon, badge: '其他' },
];

export default function ManagerAlertsPage() {
  const [activeTab, setActiveTab] = useState<AlertTab>('health');
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const filteredAlerts = alerts.filter((a) => a.type === activeTab);
  const unresolvedCount = alerts.filter((a) => !a.resolved).length;

  const tabStats = {
    health: alerts.filter((a) => a.type === 'health' && !a.resolved).length,
    timeout: alerts.filter((a) => a.type === 'timeout' && !a.resolved).length,
    other: alerts.filter((a) => a.type === 'other' && !a.resolved).length,
  };

  const handleResolve = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
  };

  const toggleExpand = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, expanded: !a.expanded } : a)),
    );
  };

  const formatTimeAgo = (timeStr: string) => {
    const diff = now.getTime() - new Date(timeStr).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 60) return `${minutes}分钟前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}小时前`;
    return `${Math.floor(hours / 24)}天前`;
  };

  const formatOverdueTime = (minutes: number) => {
    if (minutes < 60) return `已超时 ${minutes} 分钟`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `已超时 ${h}小时${m}分`;
  };

  const getRiskStyles = (level: RiskLevel) => {
    switch (level) {
      case 'high':
        return {
          bg: 'bg-rose-50',
          border: 'border-rose-400',
          text: 'text-rose-700',
          badge: 'bg-rose-100 text-rose-700 border-rose-200',
          pulse: 'animate-pulse',
        };
      case 'medium':
        return {
          bg: 'bg-amber-50',
          border: 'border-amber-400',
          text: 'text-amber-700',
          badge: 'bg-amber-100 text-amber-700 border-amber-200',
          pulse: '',
        };
      case 'low':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-400',
          text: 'text-blue-700',
          badge: 'bg-blue-100 text-blue-700 border-blue-200',
          pulse: '',
        };
    }
  };

  const renderHealthCard = (alert: HealthAlert) => {
    const risk = getRiskStyles(alert.riskLevel);
    const tempAbnormal = alert.temperature > 39 || alert.temperature < 38;

    return (
      <div
        className={cn(
          'p-5 rounded-2xl border-l-4 bg-white shadow-card transition-all duration-200',
          risk.border,
          alert.resolved && 'opacity-60',
        )}
      >
        <div className="flex items-start gap-4">
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', risk.bg)}>
            <Stethoscope className={cn('w-6 h-6', risk.text, !alert.resolved && risk.pulse)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-secondary-800">{alert.petName}</h3>
                  <span className="text-xs text-secondary-400">{alert.petBreed}</span>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                      risk.badge,
                    )}
                  >
                    {alert.riskLevel === 'high' ? '高风险' : alert.riskLevel === 'medium' ? '中风险' : '低风险'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-secondary-500">
                  <span>订单 {alert.orderNo}</span>
                  <span>·</span>
                  <span>{formatTimeAgo(alert.occurredAt)}</span>
                </div>
              </div>
              <button
                onClick={() => toggleExpand(alert.id)}
                className="p-1.5 rounded-lg hover:bg-secondary-50 text-secondary-400 hover:text-secondary-600 transition-colors"
              >
                {alert.expanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              <div
                className={cn(
                  'p-3 rounded-xl flex items-center gap-3',
                  tempAbnormal ? 'bg-rose-50 border border-rose-200' : 'bg-secondary-50',
                )}
              >
                <Thermometer
                  className={cn(
                    'w-5 h-5 flex-shrink-0',
                    tempAbnormal ? 'text-rose-500' : 'text-secondary-500',
                  )}
                />
                <div>
                  <div
                    className={cn(
                      'text-lg font-bold font-display',
                      tempAbnormal ? 'text-rose-600' : 'text-secondary-700',
                    )}
                  >
                    {alert.temperature.toFixed(1)}°C
                  </div>
                  <div className="text-[10px] text-secondary-400">体温</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-secondary-50 flex items-center gap-3">
                <Activity className="w-5 h-5 text-secondary-500 flex-shrink-0" />
                <div>
                  <div className="text-sm font-bold text-secondary-700">
                    {alert.spirit === 'good' ? '良好' : alert.spirit === 'normal' ? '一般' : '萎靡'}
                  </div>
                  <div className="text-[10px] text-secondary-400">精神状态</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-secondary-50 flex items-center gap-3">
                <HeartPulse className="w-5 h-5 text-secondary-500 flex-shrink-0" />
                <div>
                  <div className="text-sm font-bold text-secondary-700">
                    {alert.appetite === 'good' ? '良好' : alert.appetite === 'normal' ? '一般' : '下降'}
                  </div>
                  <div className="text-[10px] text-secondary-400">食欲</div>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-secondary-50 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-secondary-500 flex-shrink-0" />
                <div>
                  <div className="text-sm font-bold text-secondary-700">{alert.symptoms.length}项</div>
                  <div className="text-[10px] text-secondary-400">异常症状</div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {alert.symptoms.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200"
                >
                  <X className="w-3 h-3" />
                  {s}
                </span>
              ))}
            </div>

            <AnimatePresence>
              {alert.expanded && alert.notes && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-3 rounded-xl bg-secondary-50 border border-secondary-100 mb-3">
                    <div className="text-xs text-secondary-500 mb-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      处理备注
                    </div>
                    <p className="text-sm text-secondary-700">{alert.notes}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-secondary-50">
              <button
                onClick={() => handleResolve(alert.id)}
                disabled={alert.resolved}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
                  alert.resolved
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default'
                    : 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-white hover:shadow-lg hover:from-emerald-600 hover:to-emerald-500',
                )}
              >
                <Check className="w-3.5 h-3.5" />
                {alert.resolved ? '已标记处理' : '标记处理'}
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-secondary-200 text-secondary-600 text-xs font-semibold hover:border-secondary-300 hover:bg-secondary-50 transition-all duration-200">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                转派兽医
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-primary-300 text-primary-600 text-xs font-semibold hover:border-primary-400 hover:bg-primary-50 transition-all duration-200">
                <Phone className="w-3.5 h-3.5" />
                联系主人
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTimeoutCard = (alert: TimeoutAlert) => {
    const overtimeLevel: RiskLevel = alert.overdueMinutes >= 30 ? 'high' : alert.overdueMinutes >= 15 ? 'medium' : 'low';
    const styles = getRiskStyles(overtimeLevel);
    const typeLabel = {
      checkin: '到店超时',
      service: '服务超时',
      pickup: '接回超时',
    }[alert.timeoutType];

    return (
      <div
        className={cn(
          'p-5 rounded-2xl border-l-4 bg-white shadow-card transition-all duration-200',
          styles.border,
          alert.resolved && 'opacity-60',
        )}
      >
        <div className="flex items-start gap-4">
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', styles.bg)}>
            <Clock className={cn('w-6 h-6', styles.text, !alert.resolved && styles.pulse)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-secondary-800">{typeLabel}</h3>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                      styles.badge,
                    )}
                  >
                    {formatOverdueTime(alert.overdueMinutes)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-secondary-500">
                  <span className="inline-flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" />
                    {alert.petName}
                  </span>
                  <span>·</span>
                  <span>订单 {alert.orderNo}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 my-4">
              <div className="p-3 rounded-xl bg-secondary-50 text-center">
                <div className="text-[10px] text-secondary-400 mb-1">预约时间</div>
                <div className="text-sm font-bold text-secondary-700">
                  {new Date(alert.expectedTime).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-secondary-50 text-center">
                <div className="text-[10px] text-secondary-400 mb-1">超时时长</div>
                <div className={cn('text-sm font-bold font-display', styles.text)}>
                  {alert.overdueMinutes >= 60
                    ? `${Math.floor(alert.overdueMinutes / 60)}h${alert.overdueMinutes % 60}m`
                    : `${alert.overdueMinutes}分`}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-secondary-50 text-center">
                <div className="text-[10px] text-secondary-400 mb-1">宠物主人</div>
                <div className="text-sm font-bold text-secondary-700 truncate">{alert.ownerName}</div>
              </div>
            </div>

            <div className="h-2 bg-secondary-100 rounded-full overflow-hidden mb-4">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min((alert.overdueMinutes / 60) * 100, 100)}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className={cn('h-full rounded-full', overtimeLevel === 'high' ? 'bg-rose-500' : overtimeLevel === 'medium' ? 'bg-amber-500' : 'bg-blue-500')}
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-secondary-50">
              <button
                onClick={() => handleResolve(alert.id)}
                disabled={alert.resolved}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
                  alert.resolved
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default'
                    : 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-white hover:shadow-lg hover:from-emerald-600 hover:to-emerald-500',
                )}
              >
                <Check className="w-3.5 h-3.5" />
                {alert.resolved ? '已标记处理' : '标记处理'}
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-secondary-200 text-secondary-600 text-xs font-semibold hover:border-secondary-300 hover:bg-secondary-50 transition-all duration-200">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                调整预约
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-primary-300 text-primary-600 text-xs font-semibold hover:border-primary-400 hover:bg-primary-50 transition-all duration-200">
                <Phone className="w-3.5 h-3.5" />
                {alert.ownerPhone}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderOtherCard = (alert: OtherAlert) => {
    const styles = getRiskStyles(alert.priority);

    return (
      <div
        className={cn(
          'p-5 rounded-2xl border-l-4 bg-white shadow-card transition-all duration-200',
          styles.border,
          alert.resolved && 'opacity-60',
        )}
      >
        <div className="flex items-start gap-4">
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', styles.bg)}>
            <AlertOctagon className={cn('w-6 h-6', styles.text)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-secondary-800">{alert.title}</h3>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                      styles.badge,
                    )}
                  >
                    {alert.priority === 'high' ? '紧急' : alert.priority === 'medium' ? '一般' : '提示'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-secondary-500">
                  <span>关联订单 {alert.orderNo}</span>
                  <span>·</span>
                  <span>{formatTimeAgo(alert.occurredAt)}</span>
                </div>
              </div>
            </div>

            <p className="text-sm text-secondary-600 bg-secondary-50 p-3 rounded-xl mb-4">
              {alert.description}
            </p>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-secondary-50">
              <button
                onClick={() => handleResolve(alert.id)}
                disabled={alert.resolved}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200',
                  alert.resolved
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default'
                    : 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-white hover:shadow-lg hover:from-emerald-600 hover:to-emerald-500',
                )}
              >
                <Check className="w-3.5 h-3.5" />
                {alert.resolved ? '已处理' : '标记处理'}
              </button>
              <button className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border-2 border-secondary-200 text-secondary-600 text-xs font-semibold hover:border-secondary-300 hover:bg-secondary-50 transition-all duration-200">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                转派处理
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-gradient-to-r from-rose-500 via-rose-400 to-primary-500 rounded-3xl p-6 text-white shadow-floating relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/10 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-12 w-32 h-32 rounded-full bg-white/5 translate-y-1/2" />
        <div className="relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-display mb-1">异常处理中心</h1>
              <p className="text-white/80 text-sm">
                实时监控门店运营异常，及时响应处理确保服务质量
              </p>
            </div>
            <div className="ml-auto text-right">
              <div className="text-4xl font-bold font-display mb-1">{unresolvedCount}</div>
              <div className="text-xs text-white/70 uppercase tracking-wider">待处理异常</div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white rounded-2xl p-2 shadow-card border border-secondary-100/50"
      >
        <div className="flex items-center gap-2">
          {TAB_CONFIG.map((tab) => {
            const count = tabStats[tab.key];
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-primary-500 to-primary-400 text-white shadow-soft'
                    : 'text-secondary-500 hover:text-secondary-700 hover:bg-secondary-50',
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <span
                  className={cn(
                    'text-xs px-2 py-0.5 rounded-full',
                    isActive ? 'bg-white/25 text-white' : 'bg-secondary-100 text-secondary-500',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="space-y-4"
      >
        <AnimatePresence mode="wait">
          {filteredAlerts.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-2xl p-16 text-center shadow-card border border-secondary-100/50"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                <Check className="w-10 h-10 text-emerald-500" />
              </div>
              <h3 className="text-lg font-bold text-secondary-800 mb-2">暂无异常</h3>
              <p className="text-sm text-secondary-400">当前分类下所有异常已处理完毕，保持关注</p>
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {filteredAlerts.map((alert, i) => (
                <motion.div
                  key={alert.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.06 }}
                >
                  {alert.type === 'health' && renderHealthCard(alert)}
                  {alert.type === 'timeout' && renderTimeoutCard(alert)}
                  {alert.type === 'other' && renderOtherCard(alert)}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
