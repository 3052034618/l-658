import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PawPrint,
  Hotel,
  Scissors,
  Calendar,
  Clock,
  Star,
  MapPin,
  ChevronRight,
  Check,
  Sparkles,
  CreditCard,
  Shield,
  Award,
  Plus,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { useOrderStore } from '@/stores/orderStore';
import { mockPets, mockStores, mockServices, mockSchedule } from '@/data/mockData';
import { StarRating, StatusBadge } from '@/components/ui/Badges';
import type { Pet, Store, ServiceItem, DailySchedule, TimeSlot } from '@/types';

// 步骤配置
const steps = [
  { id: 1, title: '选择宠物/服务', icon: PawPrint },
  { id: 2, title: '选择门店/时间', icon: Calendar },
  { id: 3, title: '确认支付', icon: CreditCard },
];

// 容器动画变体
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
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

export default function OwnerBookingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { storeId?: string; serviceType?: string } | null;
  const { currentUser } = useAuthStore();
  const { addOrder } = useOrderStore();

  // 当前步骤
  const [currentStep, setCurrentStep] = useState(1);
  // 选中的宠物
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  // 服务类型 Tab
  const [serviceTab, setServiceTab] = useState<'boarding' | 'grooming'>(
    (state?.serviceType as 'boarding' | 'grooming') || 'boarding'
  );
  // 选中的服务项目
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  // 选中的门店
  const [selectedStore, setSelectedStore] = useState<Store | null>(
    state?.storeId ? mockStores.find((s) => s.id === state.storeId) || null : null
  );
  // 选中的日期索引
  const [selectedDateIndex, setSelectedDateIndex] = useState<number>(0);
  // 选中的时段
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  // 寄养天数
  const [boardingDays, setBoardingDays] = useState(1);
  // 是否显示成功弹窗
  const [showSuccess, setShowSuccess] = useState(false);

  // 过滤当前用户的宠物
  const userPets = useMemo(
    () => mockPets.filter((p) => p.ownerId === currentUser?.id || p.ownerId === 'u_001'),
    [currentUser]
  );

  // 过滤当前服务类型的服务项目
  const filteredServices = useMemo(
    () => mockServices.filter((s) => s.type === serviceTab),
    [serviceTab]
  );

  // 根据路由参数初始化
  useEffect(() => {
    if (state?.serviceType) {
      setServiceTab(state.serviceType as 'boarding' | 'grooming');
    }
    if (state?.storeId) {
      const store = mockStores.find((s) => s.id === state.storeId);
      if (store) setSelectedStore(store);
    }
  }, [state]);

  // 计算总价格
  const totalPrice = useMemo(() => {
    let total = 0;
    selectedServices.forEach((svcId) => {
      const svc = mockServices.find((s) => s.id === svcId);
      if (svc) {
        total += svc.basePrice;
      }
    });
    if (serviceTab === 'boarding') {
      total *= boardingDays;
    }
    return total;
  }, [selectedServices, serviceTab, boardingDays]);

  // 处理服务项目选择
  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  // 验证步骤是否可以前进
  const canProceed = (step: number) => {
    switch (step) {
      case 1:
        return selectedPet && selectedServices.length > 0;
      case 2:
        return selectedStore && selectedSlot;
      default:
        return true;
    }
  };

  // 下一步
  const handleNext = () => {
    if (currentStep < 3 && canProceed(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  // 上一步
  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // 提交预约
  const handleSubmit = () => {
    if (!selectedPet || !selectedStore || selectedServices.length === 0 || !selectedSlot) return;

    const services = selectedServices
      .map((id) => mockServices.find((s) => s.id === id)?.name)
      .filter(Boolean) as string[];

    const startTime = `${mockSchedule[selectedDateIndex].date}T${selectedSlot.time}:00`;
    const endDate = new Date(mockSchedule[selectedDateIndex].date);
    if (serviceTab === 'boarding') {
      endDate.setDate(endDate.getDate() + boardingDays);
    } else {
      endDate.setHours(endDate.getHours() + 2);
    }
    const endTime = endDate.toISOString().split('T')[0] + 'T18:00:00';

    const newOrder = {
      id: `o_${Date.now()}`,
      orderNo: `PS${new Date().toISOString().replace(/[-T:]/g, '').slice(0, 14)}`,
      ownerId: currentUser?.id || 'u_001',
      ownerName: currentUser?.name || '王小雅',
      ownerPhone: currentUser?.phone || '138****6688',
      petId: selectedPet.id,
      petName: selectedPet.name,
      petBreed: selectedPet.breed,
      petWeight: selectedPet.weight,
      storeId: selectedStore.id,
      storeName: selectedStore.name,
      serviceType: serviceTab,
      services,
      startTime,
      endTime,
      status: 'confirmed' as const,
      totalAmount: totalPrice,
      paidAmount: totalPrice,
      qrCode: `PS${Date.now()}`,
      createdAt: new Date().toISOString(),
      serviceLogs: [],
    };

    addOrder(newOrder);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      navigate('/owner/home');
    }, 2000);
  };

  // 格式化日期显示
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return {
      month: date.getMonth() + 1,
      day: date.getDate(),
      weekday: weekdays[date.getDay()],
    };
  };

  return (
    <div className="min-h-screen bg-accent-cream">
      <motion.div
        className="max-w-7xl mx-auto p-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* 顶部步骤条 */}
        <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-card p-6 mb-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = currentStep > step.id;
              const isCurrent = currentStep === step.id;
              return (
                <div key={step.id} className="flex-1 flex items-center">
                  <div className="flex items-center gap-3">
                    <motion.div
                      animate={{
                        scale: isCurrent ? [1, 1.05, 1] : 1,
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: isCurrent ? Infinity : 0,
                        repeatType: 'reverse',
                      }}
                      className={cn(
                        'w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300',
                        isCompleted
                          ? 'bg-gradient-warm text-white shadow-glow'
                          : isCurrent
                          ? 'bg-gradient-warm text-white shadow-glow'
                          : 'bg-secondary-100 text-secondary-400'
                      )}
                    >
                      {isCompleted ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <StepIcon className="w-5 h-5" />
                      )}
                    </motion.div>
                    <div>
                      <div
                        className={cn(
                          'text-sm font-semibold',
                          isCurrent || isCompleted ? 'text-secondary-700' : 'text-secondary-400'
                        )}
                      >
                        步骤 {step.id}
                      </div>
                      <div
                        className={cn(
                          'text-xs',
                          isCurrent || isCompleted ? 'text-secondary-500' : 'text-secondary-300'
                        )}
                      >
                        {step.title}
                      </div>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="flex-1 mx-4 h-1 rounded-full overflow-hidden bg-secondary-100">
                      <motion.div
                        className="h-full bg-gradient-warm"
                        initial={{ width: 0 }}
                        animate={{ width: currentStep > step.id ? '100%' : '0%' }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧主要内容区 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 步骤1: 选择宠物和服务 */}
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                  className="space-y-6"
                >
                  {/* 宠物选择区域 */}
                  <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-card p-6">
                    <h3 className="text-lg font-display font-bold text-secondary-700 mb-4 flex items-center gap-2">
                      <PawPrint className="w-5 h-5 text-primary-500" />
                      选择宠物
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {userPets.map((pet) => (
                        <motion.div
                          key={pet.id}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedPet(pet)}
                          className={cn(
                            'relative cursor-pointer rounded-2xl border-2 p-4 transition-all duration-300 overflow-hidden',
                            selectedPet?.id === pet.id
                              ? 'border-primary-500 bg-primary-50/50 shadow-glow'
                              : 'border-secondary-100 bg-white hover:border-primary-200'
                          )}
                        >
                          {selectedPet?.id === pet.id && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute top-3 right-3 w-6 h-6 rounded-full bg-gradient-warm flex items-center justify-center"
                            >
                              <Check className="w-3.5 h-3.5 text-white" />
                            </motion.div>
                          )}
                          <div className="flex items-center gap-4">
                            <div className="relative w-16 h-16 rounded-2xl overflow-hidden flex-shrink-0 ring-2 ring-white shadow-md">
                              <img
                                src={pet.photos[0]}
                                alt={pet.name}
                                className="w-full h-full object-cover"
                              />
                              <div
                                className={cn(
                                  'absolute inset-0 border-2 rounded-2xl',
                                  selectedPet?.id === pet.id
                                    ? 'border-primary-500'
                                    : 'border-transparent'
                                )}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-display font-bold text-secondary-700">
                                  {pet.name}
                                </span>
                                <span
                                  className={cn(
                                    'px-2 py-0.5 rounded-full text-xs font-semibold',
                                    pet.species === 'dog'
                                      ? 'bg-primary-100 text-primary-700'
                                      : 'bg-secondary-100 text-secondary-600'
                                  )}
                                >
                                  {pet.species === 'dog' ? '狗狗' : '猫咪'}
                                </span>
                              </div>
                              <div className="text-sm text-secondary-400 mb-1">{pet.breed}</div>
                              <div className="text-xs text-secondary-400">{pet.weight} kg</div>
                            </div>
                          </div>
                          {/* 性格标签 */}
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {pet.personality.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-full bg-secondary-50 text-secondary-500 text-xs"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                      {/* 添加宠物按钮 */}
                      <motion.div
                        whileHover={{ y: -2, scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="cursor-pointer rounded-2xl border-2 border-dashed border-secondary-200 p-4 flex flex-col items-center justify-center text-secondary-400 hover:border-primary-300 hover:text-primary-500 transition-colors min-h-[140px]"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-secondary-50 flex items-center justify-center mb-2">
                          <Plus className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-medium">添加新宠物</span>
                      </motion.div>
                    </div>
                  </motion.div>

                  {/* 服务类型Tab和服务项目 */}
                  <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-card p-6">
                    <h3 className="text-lg font-display font-bold text-secondary-700 mb-4 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary-500" />
                      选择服务
                    </h3>
                    {/* 服务类型Tab */}
                    <div className="flex gap-2 mb-5 p-1 bg-secondary-50 rounded-2xl">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setServiceTab('boarding');
                          setSelectedServices([]);
                        }}
                        className={cn(
                          'flex-1 py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all',
                          serviceTab === 'boarding'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-secondary-500 hover:text-secondary-700'
                        )}
                      >
                        <Hotel className="w-4 h-4" />
                        寄养服务
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setServiceTab('grooming');
                          setSelectedServices([]);
                        }}
                        className={cn(
                          'flex-1 py-3 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all',
                          serviceTab === 'grooming'
                            ? 'bg-white text-secondary-600 shadow-sm'
                            : 'text-secondary-500 hover:text-secondary-700'
                        )}
                      >
                        <Scissors className="w-4 h-4" />
                        美容服务
                      </motion.button>
                    </div>

                    {/* 寄养天数选择器 (仅寄养时显示) */}
                    {serviceTab === 'boarding' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-5 p-4 rounded-2xl bg-primary-50/50 border border-primary-100"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-semibold text-secondary-700 mb-1">
                              寄养天数
                            </div>
                            <div className="text-xs text-secondary-400">
                              选择您需要寄养的天数
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setBoardingDays((d) => Math.max(1, d - 1))}
                              className="w-9 h-9 rounded-xl bg-white border border-secondary-200 flex items-center justify-center text-secondary-600 hover:border-primary-300 hover:text-primary-500 transition-colors"
                            >
                              <span className="text-lg font-bold">−</span>
                            </motion.button>
                            <span className="text-2xl font-display font-bold text-primary-600 w-12 text-center">
                              {boardingDays}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              onClick={() => setBoardingDays((d) => Math.min(30, d + 1))}
                              className="w-9 h-9 rounded-xl bg-white border border-secondary-200 flex items-center justify-center text-secondary-600 hover:border-primary-300 hover:text-primary-500 transition-colors"
                            >
                              <Plus className="w-5 h-5" />
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* 服务项目列表 */}
                    <div className="space-y-3">
                      {filteredServices.map((service) => {
                        const isSelected = selectedServices.includes(service.id);
                        return (
                          <motion.div
                            key={service.id}
                            layout
                            whileHover={{ x: 4 }}
                            onClick={() => toggleService(service.id)}
                            className={cn(
                              'cursor-pointer rounded-2xl border-2 p-4 transition-all duration-300',
                              isSelected
                                ? 'border-primary-500 bg-primary-50/50 shadow-sm'
                                : 'border-secondary-100 bg-white hover:border-primary-200'
                            )}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-display font-bold text-secondary-700">
                                    {service.name}
                                  </span>
                                  {service.weightTier && (
                                    <span className="px-2 py-0.5 rounded-full bg-secondary-100 text-secondary-600 text-xs font-medium">
                                      {service.weightTier === 'small'
                                        ? '小型'
                                        : service.weightTier === 'medium'
                                        ? '中型'
                                        : '大型'}
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-secondary-400 mb-2">
                                  {service.description}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-secondary-400">
                                  {service.duration && (
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      约 {service.duration} 分钟
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <div className="text-right">
                                  <div className="text-xl font-display font-bold text-primary-600">
                                    ¥{service.basePrice}
                                  </div>
                                  <div className="text-xs text-secondary-400">
                                    {serviceTab === 'boarding' ? '/天' : '/次'}
                                  </div>
                                </div>
                                <motion.div
                                  animate={{
                                    scale: isSelected ? 1 : 0.8,
                                    opacity: isSelected ? 1 : 0.5,
                                  }}
                                  className={cn(
                                    'w-6 h-6 rounded-full flex items-center justify-center transition-colors',
                                    isSelected
                                      ? 'bg-gradient-warm'
                                      : 'border-2 border-secondary-200 bg-white'
                                  )}
                                >
                                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                                </motion.div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* 步骤2: 选择门店和时间 */}
              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                  className="space-y-6"
                >
                  {/* 智能推荐门店 */}
                  <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-card p-6">
                    <h3 className="text-lg font-display font-bold text-secondary-700 mb-4 flex items-center gap-2">
                      <Award className="w-5 h-5 text-primary-500" />
                      智能推荐门店
                      <span className="ml-auto text-xs font-normal text-secondary-400">
                        根据位置、评分、价格智能排序
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {mockStores.map((store, index) => {
                        const isSelected = selectedStore?.id === store.id;
                        const storeServices = mockServices.filter(
                          (s) => s.type === serviceTab && s.storeId === store.id
                        );
                        const minPrice = storeServices.length
                          ? Math.min(...storeServices.map((s) => s.basePrice))
                          : 0;
                        return (
                          <motion.div
                            key={store.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ x: 4 }}
                            onClick={() => setSelectedStore(store)}
                            className={cn(
                              'cursor-pointer rounded-2xl border-2 overflow-hidden transition-all duration-300',
                              isSelected
                                ? 'border-primary-500 shadow-glow'
                                : 'border-secondary-100 hover:border-primary-200'
                            )}
                          >
                            <div className="flex flex-col sm:flex-row">
                              <div className="relative sm:w-40 h-32 sm:h-auto flex-shrink-0">
                                <img
                                  src={store.image}
                                  alt={store.name}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-gradient-warm text-white text-xs font-bold shadow">
                                  <div className="flex items-center gap-0.5">
                                    <Sparkles className="w-2.5 h-2.5" />
                                    {store.matchScore}%
                                  </div>
                                </div>
                              </div>
                              <div className="flex-1 p-4">
                                <div className="flex items-start justify-between mb-1">
                                  <h4 className="font-display font-bold text-secondary-700">
                                    {store.name}
                                  </h4>
                                  {isSelected && (
                                    <motion.div
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="w-6 h-6 rounded-full bg-gradient-warm flex items-center justify-center flex-shrink-0"
                                    >
                                      <Check className="w-3.5 h-3.5 text-white" />
                                    </motion.div>
                                  )}
                                </div>
                                <p className="text-xs text-secondary-400 mb-2 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {store.address} · {store.distance}km
                                </p>
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-1">
                                      <StarRating value={store.rating} size="sm" />
                                      <span className="text-xs font-semibold text-secondary-600">
                                        {store.rating}
                                      </span>
                                    </div>
                                    <span className="text-sm font-display font-bold text-primary-600">
                                      ¥{minPrice}
                                      <span className="text-xs font-normal text-secondary-400">
                                        {serviceTab === 'boarding' ? '/天起' : '/次起'}
                                      </span>
                                    </span>
                                  </div>
                                  <div className="flex gap-1">
                                    {store.tags.slice(0, 1).map((tag) => (
                                      <span
                                        key={tag}
                                        className="px-2 py-0.5 rounded-full bg-secondary-50 text-secondary-500 text-xs"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* 周视图日历时段选择 */}
                  <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-card p-6">
                    <h3 className="text-lg font-display font-bold text-secondary-700 mb-4 flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary-500" />
                      选择时间
                    </h3>
                    {/* 日期选择 */}
                    <div className="grid grid-cols-7 gap-2 mb-5">
                      {mockSchedule.map((day, index) => {
                        const dateInfo = formatDate(day.date);
                        const isSelected = selectedDateIndex === index;
                        const hasAvailable = day.slots.some((s) => s.available);
                        return (
                          <motion.button
                            key={day.date}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => hasAvailable && setSelectedDateIndex(index)}
                            disabled={!hasAvailable}
                            className={cn(
                              'relative py-3 rounded-2xl text-center transition-all duration-300',
                              isSelected
                                ? 'bg-gradient-warm text-white shadow-glow'
                                : hasAvailable
                                ? 'bg-secondary-50 text-secondary-700 hover:bg-primary-50'
                                : 'bg-secondary-50 text-secondary-300 cursor-not-allowed'
                            )}
                          >
                            <div className="text-[10px] font-medium opacity-80">
                              {dateInfo.weekday}
                            </div>
                            <div className="text-lg font-display font-bold mt-0.5">
                              {dateInfo.day}
                            </div>
                            <div className="text-[10px] opacity-70">{dateInfo.month}月</div>
                            {index === 0 && (
                              <div
                                className={cn(
                                  'absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold',
                                  isSelected ? 'bg-white text-primary-600' : 'bg-primary-500 text-white'
                                )}
                              >
                                今天
                              </div>
                            )}
                          </motion.button>
                        );
                      })}
                    </div>
                    {/* 时段选择 */}
                    <div>
                      <div className="text-sm font-medium text-secondary-600 mb-3">
                        可选时段 ({mockSchedule[selectedDateIndex]?.slots.filter((s) => s.available).length || 0}个)
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-5 gap-2">
                        {mockSchedule[selectedDateIndex]?.slots.map((slot, idx) => {
                          const isSelected = selectedSlot?.time === slot.time;
                          const isFull = !slot.available;
                          return (
                            <motion.button
                              key={slot.time}
                              whileTap={!isFull ? { scale: 0.95 } : {}}
                              onClick={() => !isFull && setSelectedSlot(slot)}
                              disabled={isFull}
                              className={cn(
                                'relative py-2.5 px-2 rounded-xl text-sm font-semibold transition-all duration-200',
                                isSelected
                                  ? 'bg-gradient-warm text-white shadow-glow'
                                  : isFull
                                  ? 'bg-secondary-50 text-secondary-300 cursor-not-allowed line-through'
                                  : 'border-2 border-primary-200 text-primary-600 bg-primary-50/30 hover:bg-primary-100 hover:border-primary-300'
                              )}
                              style={{ animationDelay: `${idx * 20}ms` }}
                            >
                              {slot.time}
                              {!isFull && !isSelected && (
                                <div className="text-[9px] font-normal opacity-70 mt-0.5">
                                  余{slot.capacity! - slot.booked!}
                                </div>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* 步骤3: 确认信息 */}
              {currentStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                  className="space-y-6"
                >
                  {/* 订单确认信息 */}
                  <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-card p-6">
                    <h3 className="text-lg font-display font-bold text-secondary-700 mb-5 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-primary-500" />
                      确认订单信息
                    </h3>

                    <div className="space-y-5">
                      {/* 宠物信息 */}
                      <ConfirmSection
                        icon={PawPrint}
                        title="宠物信息"
                        step={1}
                        onEdit={() => setCurrentStep(1)}
                      >
                        {selectedPet && (
                          <div className="flex items-center gap-4">
                            <img
                              src={selectedPet.photos[0]}
                              alt={selectedPet.name}
                              className="w-14 h-14 rounded-xl object-cover ring-2 ring-white shadow"
                            />
                            <div>
                              <div className="font-display font-bold text-secondary-700">
                                {selectedPet.name}
                              </div>
                              <div className="text-sm text-secondary-400">
                                {selectedPet.breed} · {selectedPet.weight}kg
                              </div>
                            </div>
                          </div>
                        )}
                      </ConfirmSection>

                      {/* 服务信息 */}
                      <ConfirmSection
                        icon={serviceTab === 'boarding' ? Hotel : Scissors}
                        title="服务项目"
                        step={1}
                        onEdit={() => setCurrentStep(1)}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'px-2.5 py-1 rounded-full text-xs font-semibold',
                                serviceTab === 'boarding'
                                  ? 'bg-primary-100 text-primary-700'
                                  : 'bg-secondary-100 text-secondary-600'
                              )}
                            >
                              {serviceTab === 'boarding' ? '寄养服务' : '美容服务'}
                            </span>
                            {serviceTab === 'boarding' && (
                              <span className="text-sm text-secondary-500">
                                共 {boardingDays} 天
                              </span>
                            )}
                          </div>
                          {selectedServices.map((svcId) => {
                            const svc = mockServices.find((s) => s.id === svcId);
                            if (!svc) return null;
                            return (
                              <div
                                key={svc.id}
                                className="flex items-center justify-between py-2 border-b border-secondary-50 last:border-0"
                              >
                                <span className="text-sm text-secondary-600">{svc.name}</span>
                                <span className="text-sm font-semibold text-secondary-700">
                                  ¥{svc.basePrice}
                                  {serviceTab === 'boarding' && ` × ${boardingDays}天`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </ConfirmSection>

                      {/* 门店和时间 */}
                      <ConfirmSection
                        icon={MapPin}
                        title="门店与时间"
                        step={2}
                        onEdit={() => setCurrentStep(2)}
                      >
                        <div className="space-y-3">
                          {selectedStore && (
                            <div className="flex items-start gap-3">
                              <img
                                src={selectedStore.image}
                                alt={selectedStore.name}
                                className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                              />
                              <div>
                                <div className="font-display font-bold text-secondary-700">
                                  {selectedStore.name}
                                </div>
                                <div className="text-xs text-secondary-400">
                                  {selectedStore.address}
                                </div>
                              </div>
                            </div>
                          )}
                          {selectedSlot && (
                            <div className="flex items-center gap-2 text-sm text-secondary-600">
                              <Calendar className="w-4 h-4 text-primary-500" />
                              {mockSchedule[selectedDateIndex].date}
                              <Clock className="w-4 h-4 text-primary-500 ml-2" />
                              {selectedSlot.time}
                            </div>
                          )}
                        </div>
                      </ConfirmSection>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 步骤导航按钮 */}
            <motion.div variants={itemVariants} className="flex gap-3">
              {currentStep > 1 && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePrev}
                  className="flex-1 sm:flex-none px-8 py-3.5 rounded-2xl border-2 border-secondary-200 text-secondary-600 font-semibold hover:border-secondary-300 hover:bg-secondary-50 transition-colors"
                >
                  上一步
                </motion.button>
              )}
              {currentStep < 3 ? (
                <motion.button
                  whileHover={{ scale: canProceed(currentStep) ? 1.02 : 1 }}
                  whileTap={{ scale: canProceed(currentStep) ? 0.98 : 1 }}
                  onClick={handleNext}
                  disabled={!canProceed(currentStep)}
                  className={cn(
                    'flex-1 px-8 py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-all',
                    canProceed(currentStep)
                      ? 'bg-gradient-warm text-white shadow-glow hover:shadow-lg'
                      : 'bg-secondary-100 text-secondary-400 cursor-not-allowed'
                  )}
                >
                  下一步
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSubmit}
                  className="flex-1 px-8 py-3.5 rounded-2xl bg-gradient-warm text-white font-semibold shadow-glow hover:shadow-lg flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-5 h-5" />
                  立即预约 · 支付 ¥{totalPrice}
                </motion.button>
              )}
            </motion.div>
          </div>

          {/* 右侧订单摘要卡片 */}
          <motion.div variants={itemVariants} className="lg:col-span-1">
            <div className="lg:sticky lg:top-6">
              <div className="bg-white rounded-3xl shadow-card overflow-hidden">
                {/* 卡片头部 */}
                <div className="bg-gradient-warm p-5 relative">
                  <div className="absolute inset-0 bg-paw-pattern opacity-30" />
                  <div className="relative z-10">
                    <h3 className="text-lg font-display font-bold text-white mb-1">订单摘要</h3>
                    <p className="text-white/80 text-xs">请确认以下预约信息</p>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {/* 选中的宠物 */}
                  <div>
                    <div className="text-xs text-secondary-400 mb-2 font-medium">宠物</div>
                    {selectedPet ? (
                      <div className="flex items-center gap-3 p-2 rounded-xl bg-secondary-50">
                        <img
                          src={selectedPet.photos[0]}
                          alt={selectedPet.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <div>
                          <div className="text-sm font-semibold text-secondary-700">
                            {selectedPet.name}
                          </div>
                          <div className="text-xs text-secondary-400">{selectedPet.breed}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-secondary-50 text-center text-sm text-secondary-400">
                        请选择宠物
                      </div>
                    )}
                  </div>

                  {/* 服务列表 */}
                  <div>
                    <div className="text-xs text-secondary-400 mb-2 font-medium">服务项目</div>
                    {selectedServices.length > 0 ? (
                      <div className="space-y-2">
                        {selectedServices.slice(0, 3).map((svcId) => {
                          const svc = mockServices.find((s) => s.id === svcId);
                          if (!svc) return null;
                          return (
                            <div
                              key={svc.id}
                              className="flex items-center justify-between py-1.5 px-3 rounded-xl bg-secondary-50"
                            >
                              <span className="text-sm text-secondary-600 truncate max-w-[140px]">
                                {svc.name}
                              </span>
                              <span className="text-sm font-semibold text-primary-600 flex-shrink-0">
                                ¥{svc.basePrice}
                                {serviceTab === 'boarding' && `×${boardingDays}`}
                              </span>
                            </div>
                          );
                        })}
                        {selectedServices.length > 3 && (
                          <div className="text-xs text-secondary-400 text-center">
                            +{selectedServices.length - 3} 项更多
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-secondary-50 text-center text-sm text-secondary-400">
                        请选择服务
                      </div>
                    )}
                  </div>

                  {/* 时间 */}
                  <div>
                    <div className="text-xs text-secondary-400 mb-2 font-medium">预约时间</div>
                    {selectedStore && selectedSlot ? (
                      <div className="p-3 rounded-xl bg-secondary-50 space-y-1">
                        <div className="text-sm text-secondary-600">{selectedStore.name}</div>
                        <div className="text-xs text-secondary-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {mockSchedule[selectedDateIndex]?.date} {selectedSlot.time}
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-secondary-50 text-center text-sm text-secondary-400">
                        请选择门店和时间
                      </div>
                    )}
                  </div>

                  {/* 分割线 */}
                  <div className="border-t border-dashed border-secondary-200 pt-4" />

                  {/* 价格明细 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-secondary-500">服务小计</span>
                      <span className="text-secondary-700 font-medium">¥{totalPrice}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-secondary-500">优惠</span>
                      <span className="text-accent-mint font-medium">-¥0</span>
                    </div>
                  </div>

                  {/* 总价 */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-primary-50 to-amber-50 border border-primary-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-secondary-600 font-medium">应付总额</span>
                      <div className="text-right">
                        <span className="text-3xl font-display font-bold text-primary-600">
                          ¥{totalPrice}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-secondary-400">
                      <Shield className="w-3.5 h-3.5 text-accent-mint" />
                      支付安全由平台保障
                    </div>
                  </div>

                  {/* 服务保障 */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <div className="text-center p-2 rounded-xl bg-secondary-50">
                      <Shield className="w-5 h-5 text-accent-mint mx-auto mb-1" />
                      <div className="text-[10px] text-secondary-500">安全保障</div>
                    </div>
                    <div className="text-center p-2 rounded-xl bg-secondary-50">
                      <Clock className="w-5 h-5 text-primary-500 mx-auto mb-1" />
                      <div className="text-[10px] text-secondary-500">随时退改</div>
                    </div>
                    <div className="text-center p-2 rounded-xl bg-secondary-50">
                      <Star className="w-5 h-5 text-accent-gold mx-auto mb-1" />
                      <div className="text-[10px] text-secondary-500">专业服务</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* 成功弹窗 */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-secondary-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-white rounded-3xl shadow-floating p-8 max-w-sm w-full text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
                className="w-20 h-20 rounded-full bg-gradient-warm flex items-center justify-center mx-auto mb-5 shadow-glow"
              >
                <Check className="w-10 h-10 text-white" strokeWidth={3} />
              </motion.div>
              <h3 className="text-2xl font-display font-bold text-secondary-700 mb-2">
                预约成功！
              </h3>
              <p className="text-secondary-400 mb-6">
                订单已提交，我们将尽快为您安排服务~
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-secondary-500">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 rounded-full border-2 border-primary-500 border-t-transparent"
                />
                正在跳转首页...
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// 确认信息区块组件
function ConfirmSection({
  icon: Icon,
  title,
  step,
  onEdit,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  step: number;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="p-4 rounded-2xl bg-secondary-50/50 border border-secondary-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center">
            <Icon className="w-4 h-4 text-primary-500" />
          </div>
          <span className="font-semibold text-secondary-700">{title}</span>
        </div>
        <button
          onClick={onEdit}
          className="text-xs text-primary-500 hover:text-primary-600 font-medium flex items-center gap-1"
        >
          修改
        </button>
      </div>
      {children}
    </div>
  );
}
