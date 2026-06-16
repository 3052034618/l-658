import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Calendar,
  Store,
  BedDouble,
  Scissors,
  RefreshCcw,
  ShoppingBag,
  DollarSign,
  Users,
  Trophy,
  Medal,
  Award,
  Star,
  ChevronDown,
  AlertCircle,
  FileText,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { mockMonthlyReport, mockStores } from '@/data/mockData';
import { StarRating } from '@/components/ui/Badges';
import { cn } from '@/lib/utils';

const REFUND_PIE_DATA = [
  { name: '行程取消', value: 42, color: '#FF7A45' },
  { name: '服务不满意', value: 28, color: '#FFD166' },
  { name: '宠物不适', value: 18, color: '#4ECDC4' },
  { name: '价格争议', value: 8, color: '#B8A9C9' },
  { name: '其他原因', value: 4, color: '#7398A8' },
];

const STYLIST_EXTRA = [
  { staffId: 'st_005', name: '林美琪', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=linmeiqi', satisfaction: 4.7, orderCount: 76, rank: 5 },
  { staffId: 'st_006', name: '王狗狗', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangougou', satisfaction: 4.7, orderCount: 68, rank: 6 },
  { staffId: 'st_007', name: '陈猫咪', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chenmaomi', satisfaction: 4.6, orderCount: 62, rank: 7 },
  { staffId: 'st_008', name: '赵美容', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaomeirong', satisfaction: 4.6, orderCount: 55, rank: 8 },
  { staffId: 'st_009', name: '刘温柔', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liuwenrou', satisfaction: 4.5, orderCount: 48, rank: 9 },
  { staffId: 'st_010', name: '孙细心', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sunxixin', satisfaction: 4.5, orderCount: 42, rank: 10 },
];

const MONTHS = ['2026-05', '2026-04', '2026-03', '2026-02', '2026-01', '2025-12'];

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState('2026-05');
  const [selectedStore, setSelectedStore] = useState('s_001');
  const [showMonthDropdown, setShowMonthDropdown] = useState(false);
  const [showStoreDropdown, setShowStoreDropdown] = useState(false);
  const [hoveredKeyword, setHoveredKeyword] = useState<string | null>(null);

  const report = mockMonthlyReport;
  const allStylists = [...report.topStylists, ...STYLIST_EXTRA];

  const todayDay = new Date().getDate();
  const isFirstDay = todayDay === 1 || todayDay <= 3;

  const statCards = useMemo(
    () => [
      {
        label: '寄养入住率',
        value: `${report.boardingOccupancy}%`,
        icon: BedDouble,
        trend: { value: 5.2, label: '较上月' },
        trendUp: true,
        gradient: 'from-primary-500 to-primary-400',
        bgColor: 'bg-primary-50',
        textColor: 'text-primary-600',
      },
      {
        label: '美容订单均价',
        value: `¥${report.avgGroomingPrice}`,
        icon: Scissors,
        trend: { value: 8.7, label: '较上月' },
        trendUp: true,
        gradient: 'from-rose-500 to-pink-400',
        bgColor: 'bg-rose-50',
        textColor: 'text-rose-600',
      },
      {
        label: '退款率',
        value: `${report.refundRate}%`,
        icon: RefreshCcw,
        trend: { value: -0.5, label: '较上月' },
        trendUp: false,
        gradient: 'from-amber-500 to-yellow-400',
        bgColor: 'bg-amber-50',
        textColor: 'text-amber-600',
      },
      {
        label: '总订单数',
        value: report.totalOrders,
        icon: ShoppingBag,
        trend: { value: 12.3, label: '较上月' },
        trendUp: true,
        gradient: 'from-indigo-500 to-violet-400',
        bgColor: 'bg-indigo-50',
        textColor: 'text-indigo-600',
      },
      {
        label: '总收入',
        value: `¥${(report.totalRevenue / 10000).toFixed(1)}万`,
        icon: DollarSign,
        trend: { value: 15.8, label: '较上月' },
        trendUp: true,
        gradient: 'from-emerald-500 to-teal-400',
        bgColor: 'bg-emerald-50',
        textColor: 'text-emerald-600',
      },
      {
        label: '活跃会员数',
        value: 328,
        icon: Users,
        trend: { value: 6.4, label: '较上月' },
        trendUp: true,
        gradient: 'from-sky-500 to-blue-400',
        bgColor: 'bg-sky-50',
        textColor: 'text-sky-600',
      },
    ],
    [report],
  );

  const selectedStoreName = mockStores.find((s) => s.id === selectedStore)?.name || '全部门店';
  const selectedMonthLabel = selectedMonth.replace('-', '年') + '月';

  const getRankStyles = (rank: number) => {
    if (rank === 1) {
      return {
        bg: 'bg-gradient-to-br from-yellow-100 via-amber-50 to-orange-100',
        border: 'border-yellow-300/60',
        medal: <Trophy className="w-5 h-5 text-yellow-600" />,
        rankBadge: 'bg-gradient-to-br from-yellow-400 to-amber-500 text-white',
        avatarRing: 'ring-yellow-300',
      };
    }
    if (rank === 2) {
      return {
        bg: 'bg-gradient-to-br from-slate-100 via-gray-50 to-zinc-100',
        border: 'border-slate-300/60',
        medal: <Medal className="w-5 h-5 text-slate-500" />,
        rankBadge: 'bg-gradient-to-br from-slate-400 to-gray-500 text-white',
        avatarRing: 'ring-slate-300',
      };
    }
    if (rank === 3) {
      return {
        bg: 'bg-gradient-to-br from-orange-100 via-amber-50 to-yellow-100',
        border: 'border-orange-300/60',
        medal: <Award className="w-5 h-5 text-orange-600" />,
        rankBadge: 'bg-gradient-to-br from-orange-400 to-amber-600 text-white',
        avatarRing: 'ring-orange-300',
      };
    }
    return null;
  };

  const getKeywordStyles = (count: number, index: number) => {
    const maxCount = Math.max(...report.boardingKeywords.map((k) => k.count));
    const minCount = Math.min(...report.boardingKeywords.map((k) => k.count));
    const ratio = (count - minCount) / (maxCount - minCount);
    const sizes = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl', 'text-3xl'];
    const sizeIdx = Math.min(Math.floor(ratio * (sizes.length - 1)) + 1, sizes.length - 1);
    const colors = [
      'text-primary-400',
      'text-primary-500',
      'text-rose-400',
      'text-amber-500',
      'text-emerald-500',
      'text-indigo-500',
    ];
    return {
      size: sizes[sizeIdx],
      color: colors[index % colors.length],
    };
  };

  return (
    <div className="space-y-5">
      {isFirstDay && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl p-4 bg-gradient-to-r from-primary-500 via-primary-400 to-accent-gold text-white shadow-glow flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <div className="font-bold text-lg">月度报表提醒</div>
            <div className="text-sm text-white/80 mt-0.5">
              {selectedMonthLabel}的运营报表已生成，请查看关键指标和趋势分析
            </div>
          </div>
          <button className="px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-sm font-medium transition-colors flex items-center gap-2">
            <FileText className="w-4 h-4" />
            下载报表
          </button>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800 flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-primary-500" />
            运营数据报表
          </h1>
          <p className="text-sm text-secondary-400 mt-1">
            全方位掌握门店运营状况与趋势
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => {
                setShowMonthDropdown(!showMonthDropdown);
                setShowStoreDropdown(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-secondary-100 text-secondary-700 hover:border-primary-200 transition-colors font-medium text-sm"
            >
              <Calendar className="w-4 h-4 text-primary-500" />
              {selectedMonthLabel}
              <ChevronDown className={cn('w-4 h-4 transition-transform', showMonthDropdown && 'rotate-180')} />
            </button>
            {showMonthDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="absolute top-full left-0 mt-2 w-40 bg-white rounded-2xl shadow-floating border border-secondary-100 py-2 z-20"
              >
                {MONTHS.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setSelectedMonth(m);
                      setShowMonthDropdown(false);
                    }}
                    className={cn(
                      'w-full text-left px-4 py-2 text-sm transition-colors',
                      selectedMonth === m
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-secondary-600 hover:bg-secondary-50',
                    )}
                  >
                    {m.replace('-', '年')}月
                  </button>
                ))}
              </motion.div>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => {
                setShowStoreDropdown(!showStoreDropdown);
                setShowMonthDropdown(false);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-secondary-100 text-secondary-700 hover:border-primary-200 transition-colors font-medium text-sm"
            >
              <Store className="w-4 h-4 text-primary-500" />
              {selectedStoreName}
              <ChevronDown className={cn('w-4 h-4 transition-transform', showStoreDropdown && 'rotate-180')} />
            </button>
            {showStoreDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-floating border border-secondary-100 py-2 z-20"
              >
                {mockStores.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedStore(s.id);
                      setShowStoreDropdown(false);
                    }}
                    className={cn(
                      'w-full text-left px-4 py-2.5 text-sm transition-colors',
                      selectedStore === s.id
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-secondary-600 hover:bg-secondary-50',
                    )}
                  >
                    <div>{s.name}</div>
                    <div className="text-xs text-secondary-400 mt-0.5">{s.address}</div>
                  </button>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
      >
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50 relative overflow-hidden group"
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
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', card.bgColor)}>
                    <Icon className={cn('w-5 h-5', card.textColor)} />
                  </div>
                </div>
                <div className="flex items-end gap-2 mb-2">
                  <span className={cn('text-3xl font-bold font-display', card.textColor)}>{card.value}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs">
                  {card.trend ? (
                    <>
                      <span
                        className={cn(
                          'flex items-center gap-0.5 font-semibold px-2 py-0.5 rounded-full',
                          card.trendUp
                            ? 'text-emerald-700 bg-emerald-50'
                            : 'text-accent-coral bg-accent-coral/10',
                        )}
                      >
                        {card.trendUp ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {Math.abs(card.trend.value)}%
                      </span>
                      <span className="text-secondary-400">{card.trend.label}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-card border border-secondary-100/50"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-secondary-800 text-lg">入住率趋势</h3>
              <p className="text-sm text-secondary-400 mt-0.5">近一个月寄养入住率变化</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-secondary-400">
              <span className="w-3 h-3 rounded-full bg-primary-500" />
              入住率
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={report.occupancyTrend} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="occupancyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF7A45" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF7A45" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F5F7" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#7398A8' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 12, fill: '#7398A8' }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 12px 40px rgba(26, 58, 74, 0.12)',
                    padding: '12px 16px',
                  }}
                  labelStyle={{ color: '#1A3A4A', fontWeight: 600, marginBottom: 4 }}
                  formatter={(value: number) => [`${value}%`, '入住率']}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#FF7A45"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#FF7A45', stroke: '#FFF5EF', strokeWidth: 3 }}
                  activeDot={{ r: 7, strokeWidth: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-card border border-secondary-100/50"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-secondary-800 text-lg">退款类型分布</h3>
              <p className="text-sm text-secondary-400 mt-0.5">本月退款原因分析</p>
            </div>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={REFUND_PIE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {REFUND_PIE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="white" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 16,
                    border: 'none',
                    boxShadow: '0 12px 40px rgba(26, 58, 74, 0.12)',
                    padding: '12px 16px',
                  }}
                  formatter={(value: number) => [`${value}%`, '占比']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {REFUND_PIE_DATA.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-secondary-600 truncate">{item.name}</span>
                <span className="text-secondary-400 ml-auto">{item.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="bg-white rounded-2xl p-6 shadow-card border border-secondary-100/50"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-bold text-secondary-800 text-lg">美容订单均价</h3>
            <p className="text-sm text-secondary-400 mt-0.5">按周统计美容服务平均消费</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-secondary-400">
            <span className="w-3 h-3 rounded-full bg-accent-mint" />
            均价(元)
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report.priceTrend} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F5F7" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#7398A8' }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 12, fill: '#7398A8' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `¥${v}`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 16,
                  border: 'none',
                  boxShadow: '0 12px 40px rgba(26, 58, 74, 0.12)',
                  padding: '12px 16px',
                }}
                labelStyle={{ color: '#1A3A4A', fontWeight: 600, marginBottom: 4 }}
                formatter={(value: number) => [`¥${value}`, '均价']}
              />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="url(#priceGradient)" barSize={50}>
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4ECDC4" />
                    <stop offset="100%" stopColor="#2DD4BF" />
                  </linearGradient>
                </defs>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-card border border-secondary-100/50"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-secondary-800 text-lg flex items-center gap-2">
                <Trophy className="w-5 h-5 text-accent-gold" />
                美容师满意度排行 Top10
              </h3>
              <p className="text-sm text-secondary-400 mt-0.5">基于客户评价与订单数据</p>
            </div>
          </div>
          <div className="space-y-3">
            {allStylists.slice(0, 3).map((stylist, idx) => {
              const styles = getRankStyles(stylist.rank)!;
              return (
                <motion.div
                  key={stylist.staffId}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + idx * 0.05 }}
                  whileHover={{ scale: 1.01, x: 4 }}
                  className={cn(
                    'p-4 rounded-2xl border-2 transition-all',
                    styles.bg,
                    styles.border,
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div
                        className={cn(
                          'w-14 h-14 rounded-full overflow-hidden ring-4 shadow-md',
                          styles.avatarRing,
                        )}
                      >
                        <img
                          src={stylist.avatar}
                          alt={stylist.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute -top-2 -left-2 w-8 h-8 rounded-full flex items-center justify-center shadow-lg">
                        <div className={cn('w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm', styles.rankBadge)}>
                          {stylist.rank}
                        </div>
                      </div>
                      {stylist.rank === 1 && (
                        <div className="absolute -inset-2 rounded-full animate-pulse bg-yellow-400/20 -z-10" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-secondary-800">{stylist.name}</h4>
                        {styles.medal}
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <StarRating value={stylist.satisfaction} size="sm" />
                        <span className="text-xs font-semibold text-secondary-600">{stylist.satisfaction}分</span>
                        <span className="text-xs text-secondary-400">| {stylist.orderCount} 单</span>
                      </div>
                      <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(stylist.satisfaction / 5) * 100}%` }}
                          transition={{ duration: 1, delay: 0.5 + idx * 0.1 }}
                          className={cn(
                            'h-full rounded-full',
                            stylist.rank === 1
                              ? 'bg-gradient-to-r from-yellow-400 to-amber-500'
                              : stylist.rank === 2
                                ? 'bg-gradient-to-r from-slate-400 to-gray-500'
                                : 'bg-gradient-to-r from-orange-400 to-amber-500',
                          )}
                        />
                      </div>
                      <div className="text-xs text-secondary-500 mt-1 flex justify-between">
                        <span>满意度</span>
                        <span className="font-semibold">{(stylist.satisfaction / 5 * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}

            <div className="pt-2 space-y-2">
              {allStylists.slice(3).map((stylist, idx) => (
                <motion.div
                  key={stylist.staffId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + idx * 0.03 }}
                  whileHover={{ x: 4, backgroundColor: '#F0F5F7' }}
                  className="p-3 rounded-xl transition-all flex items-center gap-3 group cursor-pointer"
                >
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0',
                    idx < 3 ? 'bg-primary-50 text-primary-600' : 'bg-secondary-50 text-secondary-500',
                  )}>
                    {stylist.rank}
                  </div>
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-secondary-100 group-hover:ring-primary-200 transition-all">
                    <img src={stylist.avatar} alt={stylist.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-secondary-700 text-sm">{stylist.name}</span>
                      <StarRating value={stylist.satisfaction} size="sm" />
                    </div>
                    <div className="text-xs text-secondary-400 mt-0.5">{stylist.orderCount} 单</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-1.5 bg-secondary-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-400 to-primary-500 rounded-full"
                        style={{ width: `${(stylist.satisfaction / 5) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-secondary-600 w-10 text-right">
                      {(stylist.satisfaction / 5 * 100).toFixed(0)}%
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-6 shadow-card border border-secondary-100/50"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-secondary-800 text-lg flex items-center gap-2">
                <Star className="w-5 h-5 text-accent-gold fill-accent-gold" />
                寄养环境好评词云
              </h3>
              <p className="text-sm text-secondary-400 mt-0.5">客户评价中的高频好评词汇</p>
            </div>
            <div className="text-xs text-secondary-400">
              共 {report.boardingKeywords.length} 个关键词
            </div>
          </div>

          <div className="h-80 rounded-2xl bg-gradient-to-br from-primary-50/50 via-white to-secondary-50/50 p-6 flex items-center justify-center flex-wrap gap-3 content-center relative overflow-hidden">
            <div className="absolute inset-0 bg-texture-paw opacity-40" />
            <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 content-center">
              {report.boardingKeywords.map((kw, idx) => {
                const styles = getKeywordStyles(kw.count, idx);
                const isHovered = hoveredKeyword === kw.word;
                return (
                  <motion.span
                    key={kw.word}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + idx * 0.04, type: 'spring', stiffness: 200 }}
                    whileHover={{ scale: 1.15, y: -4 }}
                    onHoverStart={() => setHoveredKeyword(kw.word)}
                    onHoverEnd={() => setHoveredKeyword(null)}
                    className={cn(
                      'relative inline-flex items-center justify-center px-3 py-1.5 rounded-2xl cursor-pointer transition-all duration-200',
                      styles.size,
                      styles.color,
                      'font-bold font-display',
                      isHovered
                        ? 'bg-white shadow-lg z-20'
                        : 'bg-white/60 hover:bg-white',
                    )}
                    style={{ fontWeight: 600 + Math.floor(Math.random() * 200) }}
                  >
                    {kw.word}
                    {isHovered && (
                      <motion.span
                        initial={{ opacity: 0, y: 10, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1 rounded-lg bg-secondary-700 text-white text-xs font-semibold whitespace-nowrap z-30 shadow-lg"
                      >
                        出现 {kw.count} 次
                        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-secondary-700" />
                      </motion.span>
                    )}
                  </motion.span>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-secondary-100 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-display font-bold text-primary-600">
                {report.boardingKeywords.reduce((sum, k) => sum + k.count, 0)}
              </div>
              <div className="text-xs text-secondary-400 mt-1">总评价次数</div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-emerald-600">
                100%
              </div>
              <div className="text-xs text-secondary-400 mt-1">好评占比</div>
            </div>
            <div>
              <div className="text-2xl font-display font-bold text-amber-600">
                干净整洁
              </div>
              <div className="text-xs text-secondary-400 mt-1">最高频词汇</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
