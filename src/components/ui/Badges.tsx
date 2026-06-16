import type { OrderStatus, UserRole } from '@/types';
import {
  ORDER_STATUS_LABEL,
  ROLE_LABEL,
  NOTIFICATION_TYPE_LABEL,
} from '@/constants/labels';
import { clsx } from 'clsx';
import { Star, type LucideIcon } from 'lucide-react';
import type { NotificationType } from '@/types';

export function StatusBadge({ status }: { status: OrderStatus }) {
  const colorMap: Record<OrderStatus, string> = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
    assigned: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    in_service: 'bg-primary-100 text-primary-700 border-primary-200',
    completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cancelled: 'bg-gray-100 text-gray-600 border-gray-200',
    refunding: 'bg-orange-100 text-orange-700 border-orange-200',
    refunded: 'bg-purple-100 text-purple-700 border-purple-200',
  };

  const dotMap: Record<OrderStatus, string> = {
    pending: 'bg-amber-500',
    confirmed: 'bg-blue-500',
    assigned: 'bg-indigo-500',
    in_service: 'bg-primary-500 animate-pulse',
    completed: 'bg-emerald-500',
    cancelled: 'bg-gray-400',
    refunding: 'bg-orange-500',
    refunded: 'bg-purple-500',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border',
        colorMap[status]
      )}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full', dotMap[status])} />
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const colorMap: Record<UserRole, string> = {
    owner: 'bg-primary-100 text-primary-700',
    manager: 'bg-secondary-100 text-secondary-700',
    stylist: 'bg-rose-100 text-rose-700',
    service: 'bg-blue-100 text-blue-700',
    finance: 'bg-emerald-100 text-emerald-700',
  };

  return (
    <span className={clsx('badge', colorMap[role])}>{ROLE_LABEL[role]}</span>
  );
}

export function NotificationBadge({ type }: { type: NotificationType }) {
  const colorMap: Record<NotificationType, string> = {
    booking: 'bg-blue-100 text-blue-700',
    task: 'bg-indigo-100 text-indigo-700',
    service: 'bg-primary-100 text-primary-700',
    refund: 'bg-amber-100 text-amber-700',
    alert: 'bg-red-100 text-red-700',
    report: 'bg-emerald-100 text-emerald-700',
    system: 'bg-gray-100 text-gray-700',
  };

  return (
    <span className={clsx('badge', colorMap[type])}>
      {NOTIFICATION_TYPE_LABEL[type]}
    </span>
  );
}

export function StarRating({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeMap = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-6 h-6' };
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={clsx(
            sizeMap[size],
            i <= Math.round(value)
              ? 'fill-accent-gold text-accent-gold'
              : 'fill-gray-100 text-gray-200'
          )}
        />
      ))}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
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
    <div className="stat-card group hover:shadow-floating transition-all duration-500 hover:-translate-y-1">
      <div className="flex items-start justify-between">
        <div>
          <div className="stat-label">{label}</div>
          <div className="stat-value mt-2">{value}</div>
          {trend && (
            <div className="mt-2 flex items-center gap-1 text-xs">
              <span
                className={clsx(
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
          className={clsx(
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

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4">
      <div className="w-20 h-20 rounded-full bg-secondary-50 flex items-center justify-center mb-5">
        <Icon className="w-10 h-10 text-secondary-300" />
      </div>
      <div className="font-semibold text-lg text-secondary-700 mb-1.5">{title}</div>
      <div className="text-sm text-secondary-400 max-w-sm mb-6">{description}</div>
      {action}
    </div>
  );
}

export function Avatar({
  src,
  name,
  size = 'md',
  ring = false,
}: {
  src: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  ring?: boolean;
}) {
  const sizeMap = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };
  return (
    <div
      className={clsx(
        sizeMap[size],
        'rounded-xl bg-primary-100 flex items-center justify-center font-display font-bold text-primary-600 overflow-hidden flex-shrink-0',
        ring && 'ring-4 ring-white shadow-md'
      )}
    >
      {src ? (
        <img src={src} alt={name} className="w-full h-full object-cover" />
      ) : (
        name.charAt(0)
      )}
    </div>
  );
}
