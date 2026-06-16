import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Camera,
  FileText,
  Clock,
  PawPrint,
  UserCheck,
  Calendar,
  Sparkles,
  Home,
  ChevronRight,
  X,
  Upload,
  Send,
  Star,
  AlertTriangle,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { useMessageStore } from '@/stores/messageStore';
import { mockPets } from '@/data/mockData';
import type { BookingOrder, ServiceLog } from '@/types';
import { ORDER_STATUS_LABEL } from '@/types';
import { StarRating } from '@/components/ui/Badges';
import { format } from 'date-fns';
import { clsx } from 'clsx';

const GROOMING_STEPS = ['接宠', '洗澡', '修剪', '吹干', '造型', '完成'];
const BOARDING_STEPS = ['入住', '首日', '每日', '离店'];

interface StepState {
  completed: boolean;
  time: string;
  photos: string[];
  note: string;
}

export default function StylistProgressPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const getOrderById = useOrderStore((s) => s.getOrderById);
  const addServiceLog = useOrderStore((s) => s.addServiceLog);
  const updateServiceLog = useOrderStore((s) => s.updateServiceLog);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const pushNotification = useMessageStore((s) => s.pushNotification);
  const order: BookingOrder | undefined = id ? getOrderById(id) : undefined;
  const pet = order ? mockPets.find((p) => p.id === order.petId) : undefined;

  const steps = useMemo(() => {
    if (!order) return [];
    return order.serviceType === 'grooming' ? GROOMING_STEPS : BOARDING_STEPS;
  }, [order]);

  const [stepStates, setStepStates] = useState<Record<number, StepState>>(() => {
    const initial: Record<number, StepState> = {};
    if (!order) return initial;
    const s = order.serviceType === 'grooming' ? GROOMING_STEPS : BOARDING_STEPS;
    s.forEach((_, i) => {
      const existingLog = order.serviceLogs.find((l) => l.stepIndex === i);
      if (existingLog) {
        initial[i] = {
          completed: true,
          time: format(new Date(existingLog.timestamp), 'HH:mm'),
          photos: existingLog.photos ? [...existingLog.photos] : [],
          note: existingLog.content.includes('步骤已完成') ? '' : existingLog.content,
        };
      } else {
        initial[i] = {
          completed: false,
          time: '',
          photos: [],
          note: '',
        };
      }
    });
    return initial;
  });

  const [activeStep, setActiveStep] = useState(() => {
    if (!order) return 0;
    if (order.status === 'completed') return steps.length - 1;
    for (let i = steps.length - 1; i >= 0; i--) {
      if (stepStates[i]?.completed) return Math.min(i + 1, steps.length - 1);
    }
    return 0;
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentStepState = stepStates[activeStep] || { completed: false, time: '', photos: [], note: '' };

  const setStepField = (step: number, field: keyof StepState, value: any) => {
    setStepStates((prev) => ({
      ...prev,
      [step]: { ...prev[step], [field]: value },
    }));
  };

  const toggleStepComplete = (step: number) => {
    if (step > activeStep + 1) return;
    const nowCompleted = !stepStates[step].completed;
    setStepField(step, 'completed', nowCompleted);
    if (nowCompleted && !stepStates[step].time) {
      setStepField(step, 'time', format(new Date(), 'HH:mm'));
    }
    if (nowCompleted && step === activeStep && step < steps.length - 1) {
      setActiveStep(step + 1);
    }
  };

  const addPhotoToStep = (step: number) => {
    const mockPhotos = [
      'https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1558788353-f76d92427f16?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop',
    ];
    const current = stepStates[step]?.photos || [];
    if (current.length >= 9) return;
    const newPhoto = mockPhotos[(step + current.length) % mockPhotos.length];
    setStepField(step, 'photos', [...current, newPhoto]);
  };

  const removePhotoFromStep = (step: number, index: number) => {
    const current = stepStates[step]?.photos || [];
    setStepField(step, 'photos', current.filter((_, i) => i !== index));
  };

  const allPhotos = useMemo(() => {
    const result: { url: string; step: number; stepName: string }[] = [];
    steps.forEach((stepName, i) => {
      (stepStates[i]?.photos || []).forEach((url) => {
        result.push({ url, step: i, stepName });
      });
    });
    order?.serviceLogs.forEach((log) => {
      (log.photos || []).forEach((url) => {
        if (!result.find((p) => p.url === url)) {
          result.push({ url, step: 1, stepName: steps[1] || '服务中' });
        }
      });
    });
    return result;
  }, [stepStates, steps, order]);

  const completedCount = Object.values(stepStates).filter((s) => s.completed).length;
  const progress = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  const handleSubmit = async () => {
    if (!order) return;
    setIsSubmitting(true);

    const completedSteps = Object.entries(stepStates).filter(([, s]) => s.completed);
    for (const [stepIdx, state] of completedSteps) {
      const i = Number(stepIdx);
      const stepName = steps[i];
      const existingLog = order.serviceLogs.find((l) => l.stepIndex === i);

      if (existingLog) {
        const newPhotos = state.photos.filter((p) => !(existingLog.photos || []).includes(p));
        if (newPhotos.length > 0 || (state.note && state.note !== existingLog.content)) {
          const newContent = state.note && state.note !== existingLog.content ? state.note : undefined;
          updateServiceLog(
            order.id,
            existingLog.id,
            {
              content: newContent || existingLog.content,
              photos: newPhotos.length > 0 ? newPhotos : undefined,
            },
            {
              timestamp: new Date().toISOString(),
              staffId: order.assignedStaffId,
              staffName: order.assignedStaffName,
              oldContent: existingLog.content,
              newContent: newContent || existingLog.content,
              addedPhotos: newPhotos.length > 0 ? newPhotos : undefined,
            }
          );
        }
      } else {
        const log: ServiceLog = {
          id: `sl_${Date.now()}_${i}`,
          timestamp: new Date().toISOString(),
          type: state.photos.length > 0 ? 'photo' : 'progress',
          staffId: order.assignedStaffId,
          staffName: order.assignedStaffName,
          content: state.note || `${stepName}步骤已完成`,
          photos: state.photos.length > 0 ? state.photos : undefined,
          stepIndex: i,
        };
        addServiceLog(order.id, log);
      }
    }

    pushNotification({
      userId: order.ownerId,
      type: 'service',
      title: `${order.petName}的服务进度更新`,
      content: `${order.assignedStaffName || '服务人员'}更新了服务进度，已完成 ${completedSteps.length}/${steps.length} 个步骤。`,
      relatedId: order.id,
      relatedType: 'order',
    });

    await new Promise((r) => setTimeout(r, 1000));
    setIsSubmitting(false);
  };

  const handleCompleteService = async () => {
    if (!order) return;
    setIsSubmitting(true);

    const completeLog: ServiceLog = {
      id: `sl_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: 'complete',
      staffId: order.assignedStaffId,
      staffName: order.assignedStaffName,
      content: `${order.serviceType === 'grooming' ? '美容' : '寄养'}服务已全部完成，主人可以来接${order.petName}啦！`,
    };
    addServiceLog(order.id, completeLog);
    updateOrderStatus(order.id, 'completed');

    pushNotification({
      userId: order.ownerId,
      type: 'service',
      title: `${order.petName}的服务已完成`,
      content: `${order.serviceType === 'grooming' ? '美容' : '寄养'}服务已全部完成，快来接${order.petName}回家吧！记得给服务打分哦~`,
      relatedId: order.id,
      relatedType: 'order',
    });

    await new Promise((r) => setTimeout(r, 1200));
    setIsSubmitting(false);
    navigate('/stylist/tasks');
  };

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
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-display font-bold text-secondary-800">服务进度</h1>
          <p className="text-sm text-secondary-400 mt-1 truncate">
            {order.orderNo} · {order.petName} · {order.services[0]}
          </p>
        </div>
        <span className={clsx(
          'px-3 py-1.5 rounded-full text-xs font-bold',
          order.status === 'in_service'
            ? 'bg-primary-100 text-primary-700 flex items-center gap-1.5'
            : order.status === 'completed'
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-gray-100 text-gray-600',
        )}>
          {order.status === 'in_service' && (
            <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
          )}
          {ORDER_STATUS_LABEL[order.status]}
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden mb-6"
      >
        <div className="p-5 border-b border-secondary-50">
          <div className="flex items-start gap-4">
            <div className="relative w-20 h-20 rounded-3xl overflow-hidden ring-4 ring-primary-50 flex-shrink-0">
              {pet.photos[0] ? (
                <img src={pet.photos[0]} alt={pet.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                  <PawPrint className="w-10 h-10 text-primary-400" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-1">
                <h3 className="text-xl font-bold text-secondary-800">{pet.name}</h3>
                <span className="text-sm text-secondary-400">{pet.breed}</span>
                <span className="text-xs text-secondary-400 ml-auto">{pet.weight}kg</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div className="flex items-center gap-1.5 text-secondary-500">
                  <UserCheck className="w-3.5 h-3.5 text-secondary-400" />
                  {order.ownerName}
                </div>
                <div className="flex items-center gap-1.5 text-secondary-500">
                  <Calendar className="w-3.5 h-3.5 text-secondary-400" />
                  {format(new Date(order.startTime), 'MM-dd HH:mm')}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {order.services.map((svc) => (
                  <span
                    key={svc}
                    className="px-3 py-1 rounded-full text-xs font-bold text-primary-700 bg-primary-50 flex items-center gap-1.5"
                  >
                    {order.serviceType === 'grooming' ? (
                      <Sparkles className="w-3.5 h-3.5" />
                    ) : (
                      <Home className="w-3.5 h-3.5" />
                    )}
                    {svc}
                  </span>
                ))}
                <span className="text-lg font-display font-bold text-primary-600 ml-auto">
                  ¥{order.totalAmount}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 bg-gradient-to-br from-secondary-50/50 to-primary-50/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-secondary-700">整体进度</span>
              <span className="text-sm text-secondary-400">
                {completedCount}/{steps.length} 步骤
              </span>
            </div>
            <span className="text-2xl font-display font-bold text-primary-600">{progress}%</span>
          </div>
          <div className="h-3 bg-white rounded-full overflow-hidden shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-primary-500 via-accent-mint to-primary-400 rounded-full relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[slideInRight_1.5s_ease-in-out_infinite]" />
            </motion.div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden mb-6"
      >
        <div className="p-5 border-b border-secondary-50">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-accent-mint to-teal-300" />
            <h2 className="font-bold text-lg text-secondary-800">
              {order.serviceType === 'grooming' ? '美容服务步骤' : '寄养服务步骤'}
            </h2>
          </div>
          <p className="text-sm text-secondary-400 ml-3">
            每完成一个步骤请及时勾选并上传照片，主人可以实时查看进度
          </p>
        </div>

        <div className="p-5">
          <div className="relative">
            {steps.map((step, i) => {
              const state = stepStates[i] || { completed: false, time: '', photos: [], note: '' };
              const isActive = i === activeStep;
              const isLocked = i > activeStep + 1;
              const isLast = i === steps.length - 1;
              const hasContent = state.photos.length > 0 || state.note || state.time;

              return (
                <div key={step} className="relative">
                  {!isLast && (
                    <div className="absolute left-[26px] top-[52px] w-0.5 h-[calc(100%-20px)] bg-secondary-100 z-0">
                      {state.completed && (
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: '100%' }}
                          className="w-full bg-gradient-to-b from-accent-mint to-primary-400"
                        />
                      )}
                    </div>
                  )}

                  <motion.div
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={clsx(
                      'relative z-10 rounded-2xl transition-all mb-3',
                      isActive ? 'bg-primary-50/50 ring-2 ring-primary-200 p-4' : 'p-2',
                      isLocked ? 'opacity-50' : '',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => !isLocked && toggleStepComplete(i)}
                        disabled={isLocked}
                        className={clsx(
                          'w-[52px] h-[52px] rounded-2xl flex items-center justify-center flex-shrink-0 transition-all',
                          state.completed
                            ? 'bg-gradient-to-br from-accent-mint to-teal-500 text-white shadow-lg shadow-accent-mint/30'
                            : isActive
                            ? 'bg-gradient-to-br from-primary-500 to-primary-400 text-white shadow-glow ring-4 ring-white'
                            : isLocked
                            ? 'bg-secondary-100 text-secondary-300 cursor-not-allowed'
                            : 'bg-white border-2 border-secondary-200 text-secondary-400 hover:border-primary-300 hover:text-primary-500 cursor-pointer',
                        )}
                      >
                        {state.completed ? (
                          <CheckCircle2 className="w-6 h-6" strokeWidth={3} />
                        ) : isLocked ? (
                          <Circle className="w-6 h-6" />
                        ) : (
                          <span className="text-xl font-display font-bold">{i + 1}</span>
                        )}
                      </button>

                      <div className="flex-1 min-w-0 pt-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={clsx(
                            'font-bold',
                            state.completed ? 'text-secondary-700' : isActive ? 'text-primary-700' : 'text-secondary-500',
                          )}>
                            {step}
                          </h4>
                          {state.time && (
                            <span className="flex items-center gap-1 text-xs text-secondary-400">
                              <Clock className="w-3 h-3" />
                              {state.time}
                            </span>
                          )}
                          {isActive && (
                            <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold text-white bg-primary-500 animate-pulse">
                              当前步骤
                            </span>
                          )}
                          {isLocked && (
                            <span className="ml-auto text-[10px] text-secondary-400">未解锁</span>
                          )}
                        </div>

                        {state.note && !isActive && (
                          <p className="text-sm text-secondary-500 mb-2 line-clamp-2">{state.note}</p>
                        )}

                        {!isActive && state.photos.length > 0 && (
                          <div className="flex gap-1.5 mt-2 flex-wrap">
                            {state.photos.slice(0, 4).map((photo, idx) => (
                              <div
                                key={idx}
                                className="w-10 h-10 rounded-lg overflow-hidden ring-1 ring-white shadow-soft"
                              >
                                <img src={photo} alt="" className="w-full h-full object-cover" />
                              </div>
                            ))}
                            {state.photos.length > 4 && (
                              <div className="w-10 h-10 rounded-lg bg-secondary-100 flex items-center justify-center text-xs font-bold text-secondary-500">
                                +{state.photos.length - 4}
                              </div>
                            )}
                          </div>
                        )}

                        <AnimatePresence>
                          {isActive && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-3 space-y-4 overflow-hidden"
                            >
                              {!state.time && (
                                <div>
                                  <label className="flex items-center gap-2 mb-2 text-xs font-semibold text-secondary-500">
                                    <Clock className="w-3.5 h-3.5" />
                                    完成时间
                                  </label>
                                  <input
                                    type="time"
                                    value={state.time}
                                    onChange={(e) => setStepField(i, 'time', e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-secondary-200 bg-secondary-50 text-secondary-700 focus:outline-none focus:border-primary-300 focus:bg-white transition-all text-sm"
                                  />
                                </div>
                              )}

                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <label className="flex items-center gap-2 text-xs font-semibold text-secondary-500">
                                    <Camera className="w-3.5 h-3.5" />
                                    照片记录
                                    <span className="text-secondary-300 font-normal">({state.photos.length}/9)</span>
                                  </label>
                                </div>
                                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                                  {state.photos.map((photo, idx) => (
                                    <motion.div
                                      key={idx}
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      className="relative aspect-square rounded-xl overflow-hidden group shadow-soft"
                                    >
                                      <img src={photo} alt="" className="w-full h-full object-cover" />
                                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                                        <button
                                          onClick={() => removePhotoFromStep(i, idx)}
                                          className="w-7 h-7 rounded-full bg-white/90 text-rose-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                                        >
                                          <X className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </motion.div>
                                  ))}
                                  {state.photos.length < 9 && (
                                    <button
                                      onClick={() => addPhotoToStep(i)}
                                      className="aspect-square rounded-xl border-2 border-dashed border-secondary-200 bg-secondary-50 hover:border-primary-300 hover:bg-primary-50/50 transition-all flex flex-col items-center justify-center gap-1 text-secondary-400 hover:text-primary-500"
                                    >
                                      <Upload className="w-5 h-5" />
                                      <span className="text-[10px] font-semibold">上传</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div>
                                <label className="flex items-center gap-2 mb-2 text-xs font-semibold text-secondary-500">
                                  <FileText className="w-3.5 h-3.5" />
                                  步骤备注
                                </label>
                                <textarea
                                  value={state.note}
                                  onChange={(e) => setStepField(i, 'note', e.target.value)}
                                  placeholder="记录这一步骤的情况，主人会看到..."
                                  rows={2}
                                  className="w-full px-4 py-3 rounded-xl border border-secondary-200 bg-secondary-50 text-secondary-700 placeholder:text-secondary-300 focus:outline-none focus:border-primary-300 focus:bg-white resize-none transition-all text-sm"
                                />
                              </div>

                              {!state.completed && (
                                <button
                                  onClick={() => toggleStepComplete(i)}
                                  className="w-full py-3 rounded-xl font-bold text-white bg-gradient-to-r from-accent-mint to-teal-500 hover:shadow-lg hover:shadow-accent-mint/30 transition-all flex items-center justify-center gap-2"
                                >
                                  <CheckCircle2 className="w-5 h-5" />
                                  标记此步骤完成
                                </button>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>

      {allPhotos.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-3xl border border-secondary-100 shadow-card overflow-hidden mb-6"
        >
          <div className="p-5 border-b border-secondary-50">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary-500 to-accent-gold" />
              <h2 className="font-bold text-lg text-secondary-800">照片墙</h2>
              <span className="ml-auto px-2.5 py-1 rounded-full text-xs font-bold text-primary-600 bg-primary-50">
                共 {allPhotos.length} 张
              </span>
            </div>
            <p className="text-sm text-secondary-400 ml-3">服务过程中记录的每一个瞬间</p>
          </div>
          <div className="p-5">
            <div className="columns-2 sm:columns-3 gap-3">
              {allPhotos.map((item, idx) => {
                const heights = ['h-32', 'h-40', 'h-48', 'h-36'];
                return (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20, delay: idx * 0.03 }}
                    className={clsx(
                      'break-inside-avoid rounded-2xl overflow-hidden mb-3 group cursor-pointer relative shadow-soft hover:shadow-floating transition-all duration-300',
                      heights[idx % heights.length],
                    )}
                  >
                    <img
                      src={item.url}
                      alt={`${item.stepName}步骤照片`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white bg-white/20 backdrop-blur-sm">
                        {item.stepName}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {order.rating && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-accent-gold/10 via-white to-primary-50 rounded-3xl border border-accent-gold/20 shadow-card overflow-hidden"
        >
          <div className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-accent-gold to-amber-400 flex items-center justify-center">
                <Star className="w-5 h-5 text-white fill-white" />
              </div>
              <div>
                <h3 className="font-bold text-secondary-800">主人评价</h3>
                <p className="text-xs text-secondary-400">{order.ownerName} 完成服务后评价</p>
              </div>
              <div className="ml-auto">
                <StarRating value={order.rating} size="md" />
              </div>
            </div>
            {order.reviewText && (
              <p className="text-sm text-secondary-600 leading-relaxed p-4 bg-white/60 rounded-2xl">
                "{order.reviewText}"
              </p>
            )}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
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

          {order.status !== 'completed' ? (
            <>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 py-3.5 rounded-2xl font-semibold text-primary-600 bg-primary-50 hover:bg-primary-100 transition-all flex items-center justify-center gap-2 border border-primary-100"
              >
                <Send className="w-4 h-4" />
                同步进度
              </button>
              <button
                onClick={handleCompleteService}
                disabled={isSubmitting || progress < 80}
                className={clsx(
                  'flex-1 py-3.5 rounded-2xl font-bold text-white transition-all flex items-center justify-center gap-2',
                  progress >= 80 && !isSubmitting
                    ? 'bg-gradient-to-r from-primary-500 via-accent-mint to-primary-400 shadow-glow hover:shadow-lg hover:-translate-y-0.5'
                    : 'bg-secondary-200 cursor-not-allowed',
                )}
              >
                {isSubmitting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
                {progress < 80 ? `完成服务 (${progress}%)` : '完成服务'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/stylist/tasks')}
              className="flex-1 py-3.5 rounded-2xl font-bold text-white bg-gradient-to-r from-accent-mint to-teal-500 shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              服务已完成 · 回到工作台
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
