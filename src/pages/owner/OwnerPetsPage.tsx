import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Scale,
  Heart,
  Syringe,
  Stethoscope,
  Scissors,
  FileText,
  ChevronDown,
  ChevronUp,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { mockPets } from '@/data/mockData';
import type { Pet, HealthRecord } from '@/types';
import { clsx } from 'clsx';
import { format } from 'date-fns';

const healthTypeConfig: Record<
  HealthRecord['type'],
  { label: string; icon: typeof Syringe; color: string }
> = {
  vaccine: {
    label: '疫苗接种',
    icon: Syringe,
    color: 'bg-blue-100 text-blue-600',
  },
  checkup: {
    label: '体检记录',
    icon: Stethoscope,
    color: 'bg-emerald-100 text-emerald-600',
  },
  surgery: {
    label: '手术记录',
    icon: Scissors,
    color: 'bg-rose-100 text-rose-600',
  },
  other: {
    label: '其他',
    icon: FileText,
    color: 'bg-gray-100 text-gray-600',
  },
};

const speciesEmoji: Record<string, string> = {
  dog: '🐕',
  cat: '🐱',
  other: '🐾',
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 300, damping: 24 },
  },
};

export default function OwnerPetsPage() {
  const pets = mockPets.filter((p) => p.ownerId === 'u_001');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800">宠物档案</h1>
          <p className="text-sm text-secondary-400 mt-1">
            共 {pets.length} 只宠物 · 管理它们的健康信息
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30 transition-all"
        >
          <Plus className="w-4.5 h-4.5" />
          添加宠物
        </button>
      </div>

      {pets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-secondary-100 p-16 text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center mx-auto mb-6">
            <span className="text-5xl">🐾</span>
          </div>
          <h3 className="text-xl font-display font-semibold text-secondary-800 mb-2">
            还没有添加宠物
          </h3>
          <p className="text-secondary-500 mb-6 max-w-sm mx-auto">
            添加您的爱宠信息，预约服务更快捷，还能随时查看健康记录
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30 transition-all"
          >
            <Plus className="w-5 h-5" />
            添加第一只宠物
          </button>
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
        >
          {pets.map((pet) => (
            <PetCard
              key={pet.id}
              pet={pet}
              expanded={expandedId === pet.id}
              onToggle={() =>
                setExpandedId(expandedId === pet.id ? null : pet.id)
              }
            />
          ))}
        </motion.div>
      )}

      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-bold text-secondary-800">
                  添加宠物
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-9 h-9 rounded-xl bg-secondary-50 flex items-center justify-center text-secondary-400 hover:bg-secondary-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center overflow-hidden cursor-pointer hover:ring-4 hover:ring-primary-100 transition-all">
                    <span className="text-4xl">🐾</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-secondary-800 mb-1">宠物照片</div>
                    <div className="text-sm text-secondary-400">上传一张可爱的照片吧~</div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-secondary-600 block mb-1.5">
                    宠物名字
                  </label>
                  <input
                    type="text"
                    placeholder="请输入宠物名字"
                    className="w-full px-4 py-3 rounded-xl bg-secondary-50 border border-secondary-100 text-sm text-secondary-700 placeholder-secondary-300 focus:outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-secondary-600 block mb-1.5">
                      品种
                    </label>
                    <input
                      type="text"
                      placeholder="如：柯基犬"
                      className="w-full px-4 py-3 rounded-xl bg-secondary-50 border border-secondary-100 text-sm text-secondary-700 placeholder-secondary-300 focus:outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-secondary-600 block mb-1.5">
                      体重 (kg)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="0.0"
                      className="w-full px-4 py-3 rounded-xl bg-secondary-50 border border-secondary-100 text-sm text-secondary-700 placeholder-secondary-300 focus:outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-secondary-600 block mb-1.5">
                    性格标签
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['活泼好动', '亲人友好', '胆小怕生', '安静温顺', '爱吃零食', '爱干净'].map(
                      (tag) => (
                        <button
                          key={tag}
                          className="px-3 py-1.5 rounded-full text-sm bg-secondary-50 text-secondary-500 hover:bg-primary-50 hover:text-primary-600 border border-secondary-100 hover:border-primary-200 transition-colors"
                        >
                          {tag}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 rounded-xl font-medium text-secondary-600 bg-secondary-50 hover:bg-secondary-100 transition-colors"
                  >
                    取消
                  </button>
                  <button className="flex-1 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30 transition-all">
                    保存档案
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PetCard({
  pet,
  expanded,
  onToggle,
}: {
  pet: Pet;
  expanded: boolean;
  onToggle: () => void;
}) {
  const speciesIcon = speciesEmoji[pet.species] || '🐾';
  const sortedRecords = [...pet.healthRecords].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <motion.div
      variants={item}
      layout
      className="bg-white rounded-2xl border border-secondary-100 overflow-hidden group hover:shadow-floating hover:border-primary-200 transition-all duration-300"
    >
      <div className="relative h-48 bg-gradient-to-br from-primary-50 via-secondary-50 to-accent-mint/20 overflow-hidden">
        {pet.photos.length > 0 ? (
          <img
            src={pet.photos[0]}
            alt={pet.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-7xl">{speciesIcon}</span>
          </div>
        )}
        {pet.photos.length > 1 && (
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-sm text-white text-xs flex items-center gap-1">
            <ImageIcon className="w-3 h-3" />
            {pet.photos.length}
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-display font-bold text-2xl">{pet.name}</div>
              <div className="text-sm text-white/80">{pet.breed}</div>
            </div>
            <span className="text-2xl">{speciesIcon}</span>
          </div>
        </div>
      </div>

      <div className="p-5">
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-primary-500" />
            <span className="text-sm text-secondary-600">
              <span className="font-semibold text-secondary-800">{pet.weight}</span> kg
            </span>
          </div>
          <div className="h-4 w-px bg-secondary-100" />
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-500" />
            <span className="text-sm text-secondary-600">
              <span className="font-semibold text-secondary-800">{sortedRecords.length}</span> 条健康记录
            </span>
          </div>
        </div>

        {pet.personality.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {pet.personality.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-full text-xs font-medium bg-secondary-50 text-secondary-600 border border-secondary-100"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {sortedRecords.length > 0 && (
          <button
            onClick={onToggle}
            className={clsx(
              'w-full flex items-center justify-between p-3 rounded-xl transition-colors',
              expanded ? 'bg-primary-50' : 'bg-secondary-50 hover:bg-secondary-100'
            )}
          >
            <div className="flex items-center gap-2">
              <Stethoscope className={clsx('w-4 h-4', expanded ? 'text-primary-500' : 'text-secondary-500')} />
              <span className={clsx('text-sm font-medium', expanded ? 'text-primary-700' : 'text-secondary-700')}>
                健康记录
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-white text-secondary-500 border border-secondary-100">
                {sortedRecords.length}
              </span>
            </div>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-primary-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-secondary-400" />
            )}
          </button>
        )}

        <AnimatePresence initial={false}>
          {expanded && sortedRecords.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-secondary-50 space-y-3">
                {sortedRecords.map((record) => {
                  const config = healthTypeConfig[record.type];
                  const Icon = config.icon;
                  return (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-start gap-3 p-3 rounded-xl bg-secondary-50/50 hover:bg-secondary-50 transition-colors"
                    >
                      <div
                        className={clsx(
                          'w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0',
                          config.color
                        )}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="font-medium text-sm text-secondary-800">
                            {config.label}
                          </span>
                          <span className="text-xs text-secondary-400">
                            {format(new Date(record.date), 'yyyy.MM.dd')}
                          </span>
                        </div>
                        <div className="text-sm text-secondary-600 line-clamp-2">
                          {record.description}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
