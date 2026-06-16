import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Calendar,
  Clock,
  Star,
  PawPrint,
  Hotel,
  Scissors,
  Car,
  MapPin,
  ChevronRight,
  Bell,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useOrderStore } from '@/stores/orderStore';
import { mockStores, mockPets } from '@/data/mockData';
import { StarRating, Avatar } from '@/components/ui/Badges';
import type { Store } from '@/types';

// 近7天消费趋势模拟数据
const consumptionTrend = [
  { date: '6/10', amount: 0 },
  { date: '6/11', amount: 128 },
  { date: '6/12', amount: 0 },
  { date: '6/13', amount: 268 },
  { date: '6/14', amount: 88 },
  { date: '6/15', amount: 168 },
  { date: '6/16', amount: 268 },
];

// 容器动画变体
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

// 子元素动画变体
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  },
};

export default function OwnerHomePage() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { getOrdersByOwner } = useOrderStore();
  const [todayReminder, setTodayReminder] = useState<string>('');
  const [stats, setStats] = useState({
    totalBookings: 0,
    inProgress: 0,
    pendingReview: 0,
    petCount: 0,
  });

  // 计算统计数据
  useEffect(() => {
    if (currentUser) {
      const orders = getOrdersByOwner(currentUser.id);
      const totalBookings = orders.length;
      const inProgress = orders.filter(
        (o) => o.status === 'in_service' || o.status === 'assigned' || o.status === 'confirmed'
      ).length;
      const pendingReview = orders.filter(
        (o) => o.status === 'completed' && !o.rating
      ).length;
      const petCount = mockPets.filter((p) => p.ownerId === currentUser.id).length;

      setStats({ totalBookings, inProgress, pendingReview, petCount });

      // 查找今日预约提醒
      const today = new Date().toISOString().split('T')[0];
      const todayOrder = orders.find((o) => o.startTime.startsWith(today));
      if (todayOrder) {
        const time = todayOrder.startTime.split('T')[1].slice(0, 5);
        setTodayReminder(`今天 ${time} ${todayOrder.petName} 有${todayOrder.serviceType === 'boarding' ? '寄养' : '美容'}预约`);
      } else {
        setTodayReminder('今日暂无预约，享受美好时光吧~');
      }
    }
  }, [currentUser, getOrdersByOwner]);

  // 处理门店卡片点击
  const handleStoreClick = (store: Store) => {
    navigate('/owner/booking', { state: { storeId: store.id } });
  };

  // 处理服务入口点击
  const handleServiceClick = (type: string) => {
    navigate('/owner/booking', { state: { serviceType: type } });
  };

  return (
    <div className="min-h-screen bg-accent-cream">
      <motion.div
        className="max-w-7xl mx-auto p-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 顶部欢迎卡片 */}
        <motion.div
          variants={itemVariants}
          className="relative rounded-3xl overflow-hidden shadow-card mb-8"
        >
          <div className="bg-gradient-warm p-8 relative">
            <div className="absolute inset-0 bg-paw-pattern opacity-40" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-5">
                <Avatar
                  src={currentUser?.avatar}
                  name={currentUser?.name || '用户'}
                  size="xl"
                  ring
                />
                <div>
                  <h1 className="text-2xl md:text-3xl font-display font-bold text-white drop-shadow-sm">
                    你好，{currentUser?.name || '宠物主人'} 👋
                  </h1>
                  <p className="text-white/90 mt-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    {todayReminder}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
                >
                  <Bell className="w-6 h-6" />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-coral text-white text-xs rounded-full flex items-center justify-center font-bold">
                    3
                  </span>
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 4个统计卡片 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <motion.div variants={itemVariants}>
            <StatCard
              label="总预约数"
              value={stats.totalBookings}
              icon={Calendar}
              trend={{ value: 12, label: '较上月' }}
              accent="primary"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="进行中"
              value={stats.inProgress}
              icon={Clock}
              trend={{ value: 8, label: '较上周' }}
              accent="secondary"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="待评价"
              value={stats.pendingReview}
              icon={Star}
              trend={{ value: 0, label: '本周' }}
              accent="gold"
            />
          </motion.div>
          <motion.div variants={itemVariants}>
            <StatCard
              label="我的宠物"
              value={stats.petCount}
              icon={PawPrint}
              trend={{ value: 0, label: '档案' }}
              accent="mint"
            />
          </motion.div>
        </div>

        {/* 服务入口区 */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-display font-bold text-secondary-700 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-500" />
              快捷服务
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* 寄养服务 */}
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleServiceClick('boarding')}
              className="group cursor-pointer relative rounded-3xl overflow-hidden shadow-card bg-gradient-card"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Hotel className="w-8 h-8 text-white" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-xs font-semibold">
                    热门
                  </span>
                </div>
                <h3 className="text-xl font-display font-bold text-secondary-700 mb-2">
                  宠物寄养
                </h3>
                <p className="text-secondary-400 text-sm mb-4">
                  24小时监控 · 独立空调房 · 每日遛弯
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-display font-bold text-primary-600">
                    ¥88
                    <span className="text-sm font-normal text-secondary-400">/天起</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-secondary-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </motion.div>

            {/* 美容服务 */}
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleServiceClick('grooming')}
              className="group cursor-pointer relative rounded-3xl overflow-hidden shadow-card bg-gradient-card"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-secondary-500 to-secondary-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Scissors className="w-8 h-8 text-white" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-accent-mint/20 text-emerald-700 text-xs font-semibold">
                    推荐
                  </span>
                </div>
                <h3 className="text-xl font-display font-bold text-secondary-700 mb-2">
                  专业美容
                </h3>
                <p className="text-secondary-400 text-sm mb-4">
                  赛级造型 · SPA水疗 · 耳道护理
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-display font-bold text-secondary-600">
                    ¥128
                    <span className="text-sm font-normal text-secondary-400">/次起</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-secondary-300 group-hover:text-secondary-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </motion.div>

            {/* 接送服务 */}
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleServiceClick('pickup')}
              className="group cursor-pointer relative rounded-3xl overflow-hidden shadow-card bg-gradient-card"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-mint to-teal-300 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Car className="w-8 h-8 text-white" />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold">
                    省心
                  </span>
                </div>
                <h3 className="text-xl font-display font-bold text-secondary-700 mb-2">
                  上门接送
                </h3>
                <p className="text-secondary-400 text-sm mb-4">
                  萌宠专车 · 安全座椅 · 全程空调
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-display font-bold text-emerald-600">
                    ¥30
                    <span className="text-sm font-normal text-secondary-400">/单程</span>
                  </span>
                  <ChevronRight className="w-5 h-5 text-secondary-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 智能推荐门店列表 */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-display font-bold text-secondary-700 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-500" />
                为你推荐
              </h2>
              <button className="text-sm text-primary-500 hover:text-primary-600 font-medium flex items-center gap-1">
                查看全部
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-4">
              {mockStores.map((store, index) => (
                <motion.div
                  key={store.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1, type: 'spring', stiffness: 100 }}
                  whileHover={{ y: -2 }}
                  onClick={() => handleStoreClick(store)}
                  className="group cursor-pointer bg-white rounded-3xl shadow-card overflow-hidden hover:shadow-floating transition-all duration-300"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* 门店图片 */}
                    <div className="relative md:w-64 h-48 md:h-auto flex-shrink-0">
                      <img
                        src={store.image}
                        alt={store.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* 匹配度徽章 */}
                      <div className="absolute top-3 left-3 px-3 py-1.5 rounded-full bg-gradient-warm text-white text-xs font-bold shadow-glow flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        匹配度 {store.matchScore}%
                      </div>
                      {/* 距离胶囊 */}
                      <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-secondary-600 text-xs font-semibold flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-primary-500" />
                        {store.distance}km
                      </div>
                    </div>
                    {/* 门店信息 */}
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-display font-bold text-secondary-700 group-hover:text-primary-600 transition-colors">
                          {store.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          <StarRating value={store.rating} size="sm" />
                          <span className="text-sm font-semibold text-secondary-600 ml-1">
                            {store.rating}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-secondary-400 mb-3 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {store.address}
                      </p>
                      {/* 标签 */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {store.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full bg-secondary-50 text-secondary-500 text-xs font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {/* 容量信息 */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-secondary-400">
                          <span className="flex items-center gap-1">
                            <Hotel className="w-3.5 h-3.5 text-primary-500" />
                            寄养 {store.capacity.boarding}
                          </span>
                          <span className="flex items-center gap-1">
                            <Scissors className="w-3.5 h-3.5 text-secondary-500" />
                            美容 {store.capacity.grooming}
                          </span>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="px-5 py-2 rounded-2xl bg-gradient-warm text-white text-sm font-semibold shadow-glow hover:shadow-lg transition-shadow flex items-center gap-1"
                        >
                          立即预约
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* 近7天消费趋势 */}
          <motion.div variants={itemVariants}>
            <div className="bg-white rounded-3xl shadow-card p-6 h-full">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-display font-bold text-secondary-700 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-500" />
                  消费趋势
                </h2>
                <span className="text-xs text-secondary-400">近7天</span>
              </div>
              {/* 图表 */}
              <div className="h-56 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={consumptionTrend} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF7A45" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#FF7A45" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0F5F7" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: '#7398A8' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#7398A8' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `¥${value}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1A3A4A',
                        border: 'none',
                        borderRadius: '12px',
                        color: 'white',
                        fontSize: '12px',
                        boxShadow: '0 8px 32px rgba(26, 58, 74, 0.2)',
                      }}
                      formatter={(value: number) => [`¥${value}`, '消费']}
                      labelStyle={{ color: '#FFB088', marginBottom: '4px' }}
                      itemStyle={{ color: '#FF7A45' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#FF7A45"
                      strokeWidth={3}
                      dot={{ fill: '#FF7A45', r: 4, strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 6, fill: '#FF7A45', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {/* 汇总统计 */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-secondary-100">
                <div>
                  <div className="text-xs text-secondary-400 mb-1">本周消费</div>
                  <div className="text-xl font-display font-bold text-secondary-700">
                    ¥920
                  </div>
                </div>
                <div>
                  <div className="text-xs text-secondary-400 mb-1">日均消费</div>
                  <div className="text-xl font-display font-bold text-primary-600">
                    ¥131
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

// 统计卡片组件
function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: { value: number; label: string };
  accent?: 'primary' | 'secondary' | 'mint' | 'coral' | 'gold';
}) {
  const accentMap = {
    primary: 'from-primary-500 to-primary-400',
    secondary: 'from-secondary-500 to-secondary-400',
    mint: 'from-emerald-500 to-teal-400',
    coral: 'from-rose-500 to-orange-400',
    gold: 'from-amber-500 to-yellow-400',
  };

  return (
    <div className="bg-white rounded-3xl shadow-card p-5 group hover:shadow-floating transition-all duration-500 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-secondary-400 font-medium">{label}</div>
          <div className="text-2xl md:text-3xl font-display font-bold text-secondary-700 mt-2">
            {value}
          </div>
          {trend && (
            <div className="mt-2 flex items-center gap-1 text-xs">
              <span
                className={cn(
                  'font-semibold',
                  trend.value >= 0 ? 'text-emerald-600' : 'text-accent-coral'
                )}
              >
                {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
              </span>
              <span className="text-secondary-400">{trend.label}</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'w-12 h-12 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-500',
            accentMap[accent]
          )}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  );
}
