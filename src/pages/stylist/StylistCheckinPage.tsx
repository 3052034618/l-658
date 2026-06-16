import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Scan,
  CheckCircle2,
  Thermometer,
  Brain,
  UtensilsCrossed,
  AlertTriangle,
  FileText,
  Upload,
  Camera,
  X,
  Sparkles,
  PawPrint,
  UserCheck,
  Calendar,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { useMessageStore } from '@/stores/messageStore';
import { mockPets } from '@/data/mockData';
import type { HealthCheckData, ServiceLog } from '@/types';
import { format } from 'date-fns';
import { clsx } from 'clsx';

type QualityLevel = 'good' | 'normal' | 'poor';

const ABNORMAL_SYMPTOMS = [
  '呕吐',
  '腹泻',
  '咳嗽',
  '打喷嚏',
  '流鼻涕',
  '眼部分泌物',
  '皮肤红疹',
  '脱毛',
  '跛行',
  '食欲下降',
  '精神萎靡',
  '其他异常',
];

const SPIRIT_EMOJI: Record<QualityLevel, { emoji: string; label: string; color: string }> = {
  good: { emoji: '😃', label: '优', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  normal: { emoji: '🙂', label: '良', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  poor: { emoji: '😔', label: '差', color: 'bg-rose-50 text-rose-600 border-rose-200' },
};

const APPETITE_LABEL: Record<QualityLevel, { label: string; color: string }> = {
  good: { label: '优 · 正常进食', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  normal: { label: '良 · 少量进食', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  poor: { label: '差 · 拒绝进食', color: 'bg-rose-50 text-rose-600 border-rose-200' },
};

export default function StylistCheckinPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const getOrderById = useOrderStore((s) => s.getOrderById);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const addServiceLog = useOrderStore((s) => s.addServiceLog);
  const pushNotification = useMessageStore((s) => s.pushNotification);
  const order = id ? getOrderById(id) : undefined;
  const pet = order ? mockPets.find((p) => p.id === order.petId) : undefined;

  const [scanStep, setScanStep] = useState<'scanning' | 'success' | 'form'>('scanning');
  const [temperature, setTemperature] = useState<string>('');
  const [spirit, setSpirit] = useState<QualityLevel>('good');
  const [appetite, setAppetite] = useState<QualityLevel>('good');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const tempNum = parseFloat(temperature);
  const tempValid = !isNaN(tempNum) && tempNum >= 35 && tempNum <= 42;
  const tempNormal = tempValid && tempNum >= 38 && tempNum <= 39;
  const tempWarning = tempValid && (tempNum < 38 || tempNum > 39);

  const handleScanComplete = () => {
    setTimeout(() => {
      setScanStep('success');
      setTimeout(() => setScanStep('form'), 800);
    }, 1500);
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom],
    );
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (uploadedPhotos.length >= 6) return;
    const mockPhotos = [
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop',
    ];
    const newPhotos = mockPhotos.slice(0, Math.min(2, 6 - uploadedPhotos.length));
    setUploadedPhotos((prev) => [...prev, ...newPhotos]);
  };

  const handleUploadClick = () => {
    if (uploadedPhotos.length >= 6) return;
    const mockPhotos = [
      'https://images.unsplash.com/photo-1558788353-f76d92427f16?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop',
    ];
    setUploadedPhotos((prev) => [
      ...prev,
      mockPhotos[uploadedPhotos.length % mockPhotos.length],
    ]);
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!order) return;
    setIsSubmitting(true);

    const healthData: HealthCheckData = {
      temperature: tempNum,
      spirit: spirit === 'good' ? 'good' : spirit === 'normal' ? 'normal' : 'poor',
      appetite: appetite === 'good' ? 'good' : appetite === 'normal' ? 'normal' : 'poor',
      abnormalSymptoms: selectedSymptoms.length > 0 ? selectedSymptoms : undefined,
      notes: notes || undefined,
    };

    const checkinLog: ServiceLog = {
      id: `sl_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'checkin',
      staffId: order.assignedStaffId,
      staffName: order.assignedStaffName,
      content: `${order.petName}已到店，体温${tempNum}℃，精神状态${spirit === 'good' ? '良好' : spirit === 'normal' ? '一般' : '较差'}`,
      photos: uploadedPhotos.length > 0 ? uploadedPhotos : undefined,
      healthData,
    };

    addServiceLog(order.id, checkinLog);
    updateOrderStatus(order.id, 'in_service');

    pushNotification({
      userId: order.ownerId,
      type: 'service',
      title: `${order.petName}已到店登记`,
      content: `${order.assignedStaffName || '服务人员'}已完成到店登记：体温${tempNum}℃，精神状态${spirit === 'good' ? '良好' : spirit === 'normal' ? '一般' : '较差'}，服务即将开始。`,
      relatedId: order.id,
      relatedType: 'order',
    });

    await new Promise((r) => setTimeout(r, 800));
    setIsSubmitting(false);
    navigate(`/stylist/tasks/${order.id}/progress`);
  };

  const canSubmit = tempValid && uploadedPhotos.length > 0;

  if (!order || !pet) {
    return (
      <div className="min-h-full flex flex-col items-center justify-center py-16">
        <div className="w-20 h-20 rounded-full bg-secondary-50 flex items-center justify-center mb-5">
          <AlertTriangle className="w-10 h-10 text-secondary-300" />
        </div>
        <h3 className="font-semibold text-lg text-secondary-700 mb-1.5">订单不存在</h3>
        <p className="text-sm text-secondary-400 mb-6">找不到ID为 {id} 的订单</p>
        <button
          onClick={() => navigate('/stylist/tasks')}
          className="px-6 py-2.5 rounded-xl text-sm font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          返回工作台
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-full pb-32">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 mb-6"
      >
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl bg-white border border-secondary-100 flex items-center justify-center text-secondary-500 hover:bg-secondary-50 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800">扫码录入</h1>
          <p className="text-sm text-secondary-400 mt-1">
            订单号 {order.orderNo} · {order.petName}
          </p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {scanStep !== 'form' && (
          <motion.div
            key="scanner"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden mb-6"
          >
            <div className="relative aspect-[4/3] bg-gradient-to-br from-secondary-900 via-secondary-800 to-secondary-900 overflow-hidden">
              <div className="absolute inset-0 opacity-20">
                <div className="absolute inset-0" style={{
                  backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,122,69,0.3) 0%, transparent 60%)'
                }} />
              </div>

              <div className="absolute inset-8 md:inset-16 rounded-3xl border-2 border-primary-400/60 overflow-hidden">
                <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-primary-400 rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-primary-400 rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-primary-400 rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-primary-400 rounded-br-xl" />

                {scanStep === 'scanning' && (
                  <motion.div
                    initial={{ y: '0%' }}
                    animate={{ y: 'calc(100% - 4px)' }}
                    transition={{ repeat: Infinity, repeatType: 'reverse', duration: 1.8, ease: 'easeInOut' }}
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary-400 to-transparent shadow-[0_0_20px_rgba(255,122,69,0.6)]"
                  />
                )}

                {scanStep === 'success' && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="absolute inset-0 flex items-center justify-center bg-primary-500/20 backdrop-blur-sm"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.1 }}
                      className="w-24 h-24 rounded-full bg-white shadow-glow flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-14 h-14 text-primary-500" strokeWidth={2.5} />
                    </motion.div>
                  </motion.div>
                )}
              </div>

              <div className="absolute bottom-4 left-0 right-0 text-center">
                <p className={clsx(
                  'font-semibold',
                  scanStep === 'success' ? 'text-primary-300' : 'text-white/80'
                )}>
                  {scanStep === 'scanning' && '正在扫描二维码...'}
                  {scanStep === 'success' && '扫码成功！'}
                </p>
                <p className="text-xs text-white/50 mt-1">
                  {scanStep === 'scanning' && '请将二维码对准扫描框'}
                  {scanStep === 'success' && '正在加载订单信息...'}
                </p>
              </div>
            </div>

            {scanStep === 'scanning' && (
              <div className="p-5 flex justify-center">
                <button
                  onClick={handleScanComplete}
                  className="px-6 py-3 rounded-2xl font-semibold text-white bg-gradient-to-r from-primary-500 to-primary-400 shadow-glow hover:shadow-lg transition-all flex items-center gap-2"
                >
                  <Scan className="w-5 h-5" />
                  模拟扫码成功
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {scanStep === 'form' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden"
            >
              <div className="p-5 border-b border-secondary-50">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary-500 to-primary-300" />
                  <h2 className="font-bold text-lg text-secondary-800">宠物信息确认</h2>
                </div>
                <p className="text-sm text-secondary-400 ml-3">请仔细核对以下信息</p>
              </div>
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <div className="relative w-24 h-24 rounded-3xl overflow-hidden ring-4 ring-primary-50 flex-shrink-0">
                    {pet.photos[0] ? (
                      <img src={pet.photos[0]} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                        <PawPrint className="w-12 h-12 text-primary-400" />
                      </div>
                    )}
                    <div className="absolute bottom-0 right-0 px-2 py-0.5 bg-primary-500 text-white text-xs font-bold rounded-tl-lg">
                      {pet.species === 'dog' ? '🐶' : pet.species === 'cat' ? '🐱' : '🐾'}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-xl font-bold text-secondary-800">{pet.name}</h3>
                      <span className="text-sm text-secondary-400">{pet.breed}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1.5 text-secondary-500">
                        <span className="text-secondary-400">体重</span>
                        <span className="font-semibold text-secondary-700">{pet.weight}kg</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-secondary-500">
                        <span className="text-secondary-400">编号</span>
                        <span className="font-mono font-semibold text-secondary-700">{pet.id}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {pet.personality.map((trait) => (
                        <span
                          key={trait}
                          className="px-2.5 py-1 rounded-full text-xs font-medium text-primary-600 bg-primary-50"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-5 border-t border-secondary-50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex items-center gap-2.5 p-3 bg-secondary-50/50 rounded-2xl">
                    <div className="w-9 h-9 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-4 h-4 text-primary-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-secondary-400">主人</div>
                      <div className="text-sm font-semibold text-secondary-700 truncate">{order.ownerName}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 bg-secondary-50/50 rounded-2xl">
                    <div className="w-9 h-9 rounded-xl bg-teal-100 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-4 h-4 text-teal-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-secondary-400">服务时间</div>
                      <div className="text-sm font-semibold text-secondary-700">
                        {format(new Date(order.startTime), 'MM-dd HH:mm')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 p-3 bg-secondary-50/50 rounded-2xl">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-secondary-400">服务门店</div>
                      <div className="text-sm font-semibold text-secondary-700 truncate">{order.storeName}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-primary-50 to-accent-gold/10 border border-primary-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary-500 flex-shrink-0" />
                    <div className="text-sm text-secondary-700">
                      <span className="font-bold text-primary-600">{order.services.join('、')}</span>
                      <span className="text-secondary-400 mx-2">·</span>
                      <span className="font-semibold">¥{order.totalAmount}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden"
            >
              <div className="p-5 border-b border-secondary-50">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-1 h-5 rounded-full bg-gradient-to-b from-accent-mint to-teal-300" />
                  <h2 className="font-bold text-lg text-secondary-800">健康检查</h2>
                </div>
                <p className="text-sm text-secondary-400 ml-3">请如实记录宠物到店时的健康状态</p>
              </div>

              <div className="p-5 space-y-6">
                <div>
                  <label className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center">
                      <Thermometer className="w-4 h-4 text-rose-500" />
                    </div>
                    <span className="font-semibold text-secondary-700">体温测量</span>
                    {tempNormal && (
                      <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-bold text-emerald-600 bg-emerald-50">
                        ✓ 正常范围
                      </span>
                    )}
                    {tempWarning && (
                      <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-bold text-rose-600 bg-rose-50 flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="w-3 h-3" />
                        体温异常
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={temperature}
                      onChange={(e) => setTemperature(e.target.value)}
                      placeholder="请输入体温..."
                      className={clsx(
                        'w-full px-5 py-4 pr-14 text-xl font-bold font-mono rounded-2xl border-2 transition-all focus:outline-none',
                        temperature === ''
                          ? 'border-secondary-100 bg-secondary-50 text-secondary-500'
                          : tempNormal
                          ? 'border-emerald-200 bg-emerald-50/30 text-emerald-700 focus:border-emerald-400'
                          : tempWarning
                          ? 'border-rose-200 bg-rose-50/30 text-rose-700 focus:border-rose-400'
                          : 'border-secondary-200 bg-secondary-50 text-secondary-700 focus:border-primary-400',
                      )}
                    />
                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-lg font-bold text-secondary-400">
                      ℃
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-xs text-secondary-400">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      正常范围 38 - 39℃
                    </div>
                    <span className="text-secondary-200">|</span>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-400" />
                      超出范围请及时联系兽医
                    </div>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                      <Brain className="w-4 h-4 text-indigo-500" />
                    </div>
                    <span className="font-semibold text-secondary-700">精神状态</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.keys(SPIRIT_EMOJI) as QualityLevel[]).map((level) => {
                      const config = SPIRIT_EMOJI[level];
                      const active = spirit === level;
                      return (
                        <button
                          key={level}
                          onClick={() => setSpirit(level)}
                          className={clsx(
                            'p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2',
                            active
                              ? `${config.color} border-current shadow-soft scale-[1.02]`
                              : 'border-secondary-100 bg-secondary-50/50 text-secondary-400 hover:border-secondary-200 hover:bg-secondary-50',
                          )}
                        >
                          <span className="text-3xl">{config.emoji}</span>
                          <span className="font-bold">{config.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                      <UtensilsCrossed className="w-4 h-4 text-amber-500" />
                    </div>
                    <span className="font-semibold text-secondary-700">食欲状况</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {(Object.keys(APPETITE_LABEL) as QualityLevel[]).map((level) => {
                      const config = APPETITE_LABEL[level];
                      const active = appetite === level;
                      return (
                        <button
                          key={level}
                          onClick={() => setAppetite(level)}
                          className={clsx(
                            'p-4 rounded-2xl border-2 transition-all text-center',
                            active
                              ? `${config.color} border-current shadow-soft scale-[1.02]`
                              : 'border-secondary-100 bg-secondary-50/50 text-secondary-400 hover:border-secondary-200 hover:bg-secondary-50',
                          )}
                        >
                          <div className="font-bold mb-1">{config.label.split(' · ')[0]}</div>
                          <div className={clsx('text-xs', active ? 'opacity-80' : 'opacity-60')}>
                            {config.label.split(' · ')[1]}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                    </div>
                    <span className="font-semibold text-secondary-700">异常症状</span>
                    {selectedSymptoms.length > 0 && (
                      <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-bold text-orange-600 bg-orange-50">
                        已选 {selectedSymptoms.length} 项
                      </span>
                    )}
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {ABNORMAL_SYMPTOMS.map((symptom) => {
                      const active = selectedSymptoms.includes(symptom);
                      return (
                        <button
                          key={symptom}
                          onClick={() => toggleSymptom(symptom)}
                          className={clsx(
                            'px-3 py-2.5 rounded-xl text-sm font-medium border transition-all',
                            active
                              ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/20'
                              : 'bg-white text-secondary-500 border-secondary-100 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600',
                          )}
                        >
                          {symptom}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary-100 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-secondary-500" />
                    </div>
                    <span className="font-semibold text-secondary-700">备注说明</span>
                    <span className="text-xs text-secondary-400 ml-auto">{notes.length}/200</span>
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value.slice(0, 200))}
                    placeholder="如有特殊注意事项、主人嘱托等信息请在此记录..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-2xl border-2 border-secondary-100 bg-secondary-50/50 text-secondary-700 placeholder:text-secondary-300 focus:outline-none focus:border-primary-300 focus:bg-white resize-none transition-all"
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden"
            >
              <div className="p-5 border-b border-secondary-50">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary-500 to-accent-gold" />
                  <h2 className="font-bold text-lg text-secondary-800">到店照片</h2>
                  {uploadedPhotos.length > 0 && (
                    <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-bold text-primary-600 bg-primary-50">
                      {uploadedPhotos.length}/6 张
                    </span>
                  )}
                </div>
                <p className="text-sm text-secondary-400 ml-3">请上传宠物到店时的照片留档</p>
              </div>

              <div className="p-5">
                <div className="grid grid-cols-3 gap-3">
                  {uploadedPhotos.map((photo, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className="relative aspect-square rounded-2xl overflow-hidden group shadow-soft"
                    >
                      <img src={photo} alt={`到店照片${index + 1}`} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                        <button
                          onClick={() => removePhoto(index)}
                          className="w-8 h-8 rounded-full bg-white/90 text-rose-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:scale-110"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white bg-black/40 backdrop-blur-sm">
                        #{index + 1}
                      </div>
                    </motion.div>
                  ))}

                  {uploadedPhotos.length < 6 && (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleFileDrop}
                      onClick={handleUploadClick}
                      className={clsx(
                        'aspect-square rounded-2xl border-2 border-dashed cursor-pointer transition-all flex flex-col items-center justify-center gap-2 text-center p-3',
                        isDragging
                          ? 'border-primary-400 bg-primary-50 scale-[1.02]'
                          : 'border-secondary-200 bg-secondary-50/50 hover:border-primary-300 hover:bg-primary-50/50',
                      )}
                    >
                      <div
                        className={clsx(
                          'w-12 h-12 rounded-2xl flex items-center justify-center transition-all',
                          isDragging ? 'bg-primary-100' : 'bg-white',
                        )}
                      >
                        {isDragging ? (
                          <Upload className="w-6 h-6 text-primary-500 animate-bounce" />
                        ) : (
                          <Camera className="w-6 h-6 text-secondary-400" />
                        )}
                      </div>
                      <div>
                        <div className={clsx('text-sm font-bold', isDragging ? 'text-primary-600' : 'text-secondary-500')}>
                          {isDragging ? '松开上传' : '点击拍照'}
                        </div>
                        <div className="text-xs text-secondary-400 mt-0.5">或拖拽图片到此</div>
                      </div>
                    </div>
                  )}
                </div>

                {uploadedPhotos.length === 0 && (
                  <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700">
                      请至少上传1张到店照片作为服务留档，最多可上传6张
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {scanStep === 'form' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white to-white/80 backdrop-blur-lg border-t border-secondary-100 p-4 md:p-5 z-40"
        >
          <div className="max-w-3xl mx-auto flex gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-3.5 rounded-2xl font-semibold text-secondary-600 bg-secondary-50 hover:bg-secondary-100 transition-all flex items-center justify-center gap-2 border border-secondary-100"
            >
              <ArrowLeft className="w-4 h-4" />
              返回
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit || isSubmitting}
              className={clsx(
                'flex-1 py-3.5 rounded-2xl font-bold text-white transition-all flex items-center justify-center gap-2',
                canSubmit && !isSubmitting
                  ? 'bg-gradient-to-r from-primary-500 to-primary-400 shadow-glow hover:shadow-lg hover:-translate-y-0.5'
                  : 'bg-secondary-200 cursor-not-allowed',
              )}
            >
              {isSubmitting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  提交中...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  确认录入 · 开始服务
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
