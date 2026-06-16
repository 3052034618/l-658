import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PawPrint,
  User as UserIcon,
  Crown,
  Scissors,
  Headphones,
  Wallet,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types';
import { ROLE_LABEL, ROLE_DESCRIPTION } from '@/constants/labels';
import { clsx } from 'clsx';

const roles: {
  role: UserRole;
  icon: React.ElementType;
  gradient: string;
  accent: string;
}[] = [
  {
    role: 'owner',
    icon: UserIcon,
    gradient: 'from-orange-400 via-primary-500 to-amber-500',
    accent: 'text-primary-600',
  },
  {
    role: 'manager',
    icon: Crown,
    gradient: 'from-slate-600 via-secondary-500 to-teal-600',
    accent: 'text-secondary-600',
  },
  {
    role: 'stylist',
    icon: Scissors,
    gradient: 'from-pink-400 via-rose-500 to-fuchsia-500',
    accent: 'text-rose-600',
  },
  {
    role: 'service',
    icon: Headphones,
    gradient: 'from-sky-400 via-blue-500 to-indigo-500',
    accent: 'text-blue-600',
  },
  {
    role: 'finance',
    icon: Wallet,
    gradient: 'from-emerald-400 via-teal-500 to-green-500',
    accent: 'text-emerald-600',
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { loginByRole, selectedRole, selectRole, currentUser } = useAuthStore();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  useEffect(() => {
    if (currentUser) {
      const roleMap: Record<UserRole, string> = {
        owner: '/owner/home',
        manager: '/manager/board',
        stylist: '/stylist/tasks',
        service: '/service/reviews',
        finance: '/finance/payouts',
      };
      navigate(roleMap[currentUser.role]);
    }
  }, [currentUser, navigate]);

  const handleSelectRole = (role: UserRole) => {
    selectRole(role);
  };

  const handleLogin = () => {
    if (selectedRole) {
      loginByRole(selectedRole);
      const roleMap: Record<UserRole, string> = {
        owner: '/owner/home',
        manager: '/manager/board',
        stylist: '/stylist/tasks',
        service: '/service/reviews',
        finance: '/finance/payouts',
      };
      navigate(roleMap[selectedRole]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent-cream via-white to-primary-50 bg-texture-paw flex items-center justify-center p-4 sm:p-8 overflow-hidden">
      {/* Decorative blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary-200/40 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/2 -right-32 w-80 h-80 bg-secondary-200/30 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-accent-mint/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative w-full max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <motion.div
              animate={{ rotate: [0, -8, 8, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="w-14 h-14 rounded-3xl bg-gradient-warm flex items-center justify-center shadow-glow"
            >
              <PawPrint className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl bg-gradient-warm bg-clip-text text-transparent">
              萌宠星
            </h1>
          </div>
          <p className="text-secondary-500 text-lg">大型宠物寄养与美容预约管理平台</p>
          <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur border border-primary-100 text-sm text-primary-600 shadow-soft">
            <Sparkles className="w-4 h-4" />
            <span>选择角色进入系统体验</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 animate-stagger"
        >
          {roles.map((r, index) => {
            const Icon = r.icon;
            const isSelected = selectedRole === r.role;
            const isHovered = hoverIndex === index;

            return (
              <motion.button
                key={r.role}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.08, type: 'spring', stiffness: 100 }}
                onClick={() => handleSelectRole(r.role)}
                onMouseEnter={() => setHoverIndex(index)}
                onMouseLeave={() => setHoverIndex(null)}
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={clsx(
                  'group relative card p-6 text-left transition-all duration-500 cursor-pointer',
                  isSelected ? 'ring-4 ring-primary-300 shadow-glow' : ''
                )}
                style={{
                  animationDelay: `${index * 0.08}s`,
                }}
              >
                {isSelected && (
                  <motion.div
                    layoutId="roleSelectedBg"
                    className={`absolute inset-0 bg-gradient-to-br ${r.gradient} opacity-5 rounded-3xl`}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}

                <div className="relative">
                  <motion.div
                    animate={isHovered || isSelected ? { scale: 1, rotate: 0 } : { scale: 1, rotate: 0 }}
                    className={clsx(
                      'w-14 h-14 rounded-2xl flex items-center justify-center mb-5 relative overflow-hidden shadow-soft',
                      `bg-gradient-to-br ${r.gradient}`
                    )}
                  >
                    <Icon className="w-7 h-7 text-white" strokeWidth={2.2} />
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center"
                      >
                        <div className="w-3 h-3 rounded-full bg-gradient-warm" />
                      </motion.div>
                    )}
                  </motion.div>

                  <div className="font-display font-bold text-xl text-secondary-700 mb-1">
                    {ROLE_LABEL[r.role]}
                  </div>
                  <div className={`text-xs font-medium mb-4 ${r.accent}`}>
                    {['Pet Owner', 'Store Manager', 'Pet Stylist', 'Customer Service', 'Finance Staff'][index]}
                  </div>

                  <p className="text-sm text-secondary-400 leading-relaxed mb-5 min-h-[40px]">
                    {ROLE_DESCRIPTION[r.role]}
                  </p>

                  <div
                    className={clsx(
                      'flex items-center gap-2 text-sm font-medium transition-all duration-300',
                      isSelected ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0',
                      r.accent
                    )}
                  >
                    <span>{isSelected ? '点击确认登录' : '选择此角色'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        <AnimatePresence>
          {selectedRole && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              className="mt-8 flex justify-center"
            >
              <div className="card-soft px-8 py-5 flex flex-col sm:flex-row items-center gap-5 w-full max-w-2xl">
                <div className="flex items-center gap-4 flex-1">
                  <div className="flex -space-x-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-warm flex items-center justify-center text-white shadow-md">
                      {(() => {
                        const r = roles.find((x) => x.role === selectedRole)!;
                        const Icon = r.icon;
                        return <Icon className="w-6 h-6" />;
                      })()}
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white border-2 border-primary-100 flex items-center justify-center shadow-sm">
                      <UserIcon className="w-5 h-5 text-primary-500" />
                    </div>
                  </div>
                  <div>
                    <div className="font-semibold text-secondary-700">
                      作为 <span className="text-gradient">{ROLE_LABEL[selectedRole]}</span> 体验平台
                    </div>
                    <div className="text-sm text-secondary-400 mt-0.5">
                      系统将为您登录演示账号
                    </div>
                  </div>
                </div>
                <button onClick={handleLogin} className="btn-primary w-full sm:w-auto shrink-0">
                  立即进入系统
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-12 text-xs text-secondary-400"
        >
          © 2026 萌宠星 Pet Care Platform · 专业宠物寄养与美容预约管理系统
        </motion.div>
      </div>
    </div>
  );
}
