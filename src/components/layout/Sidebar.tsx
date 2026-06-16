import {
  Home,
  CalendarClock,
  ShoppingBag,
  PawPrint,
  MessageSquare,
  BarChart3,
  Users,
  AlertTriangle,
  ClipboardList,
  Wrench,
  FileCheck2,
  Landmark,
  BookCheck,
  Wallet,
  ScrollText,
  type LucideIcon,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { UserRole } from '@/types';
import { clsx } from 'clsx';

export interface NavItem {
  path: string;
  label: string;
  icon: LucideIcon;
}

const ownerNavItems: NavItem[] = [
  { path: '/owner/home', label: '首页', icon: Home },
  { path: '/owner/booking', label: '预约中心', icon: CalendarClock },
  { path: '/owner/orders', label: '我的订单', icon: ShoppingBag },
  { path: '/owner/pets', label: '宠物档案', icon: PawPrint },
  { path: '/messages', label: '消息中心', icon: MessageSquare },
];

const managerNavItems: NavItem[] = [
  { path: '/manager/board', label: '预约看板', icon: CalendarClock },
  { path: '/manager/dispatch', label: '任务调度', icon: Wrench },
  { path: '/manager/alerts', label: '异常处理', icon: AlertTriangle },
  { path: '/manager/staff', label: '员工管理', icon: Users },
  { path: '/reports', label: '数据报表', icon: BarChart3 },
  { path: '/messages', label: '消息中心', icon: MessageSquare },
];

const stylistNavItems: NavItem[] = [
  { path: '/stylist/tasks', label: '任务工作台', icon: ClipboardList },
  { path: '/messages', label: '消息中心', icon: MessageSquare },
];

const serviceNavItems: NavItem[] = [
  { path: '/service/reviews', label: '退款审核', icon: FileCheck2 },
  { path: '/service/tickets', label: '客诉工单', icon: BookCheck },
  { path: '/messages', label: '消息中心', icon: MessageSquare },
];

const financeNavItems: NavItem[] = [
  { path: '/finance/payouts', label: '退款打款', icon: Wallet },
  { path: '/finance/ledger', label: '对账明细', icon: ScrollText },
  { path: '/reports', label: '运营报表', icon: BarChart3 },
  { path: '/messages', label: '消息中心', icon: MessageSquare },
];

const navMap: Record<UserRole, NavItem[]> = {
  owner: ownerNavItems,
  manager: managerNavItems,
  stylist: stylistNavItems,
  service: serviceNavItems,
  finance: financeNavItems,
};

export function Sidebar({ role, userName, avatar }: { role: UserRole; userName: string; avatar: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const items = navMap[role] ?? [];

  return (
    <aside className="w-64 flex-shrink-0 h-screen bg-white border-r border-secondary-50/50 flex flex-col sticky top-0">
      <div className="p-6 border-b border-secondary-50/50">
        <button onClick={() => navigate('/owner/home')} className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-warm flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
            <PawPrint className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-xl text-secondary-700 leading-tight">萌宠星</div>
            <div className="text-xs text-secondary-400">Pet Care Platform</div>
          </div>
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/messages' && location.pathname.startsWith(item.path));
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={clsx('sidebar-item w-full', isActive && 'sidebar-item-active')}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-secondary-50/50">
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-secondary-50/50">
          <img src={avatar} alt={userName} className="w-10 h-10 rounded-xl bg-primary-100" />
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm text-secondary-700 truncate">{userName}</div>
            <div className="text-xs text-secondary-400">已登录</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
