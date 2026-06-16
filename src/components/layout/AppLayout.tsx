import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import type { UserRole } from '@/types';
import { useAuthStore } from '@/stores/authStore';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function AppLayout({ role, title }: { role: UserRole; title: string }) {
  const { currentUser } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    } else if (currentUser.role !== role) {
      // 角色不匹配，跳转到对应首页
      const roleHomeMap: Record<UserRole, string> = {
        owner: '/owner/home',
        manager: '/manager/board',
        stylist: '/stylist/tasks',
        service: '/service/reviews',
        finance: '/finance/payouts',
      };
      navigate(roleHomeMap[currentUser.role]);
    }
  }, [currentUser, role, navigate]);

  if (!currentUser) return null;

  return (
    <div className="flex min-h-screen bg-accent-cream bg-texture-paw">
      <Sidebar role={role} userName={currentUser.name} avatar={currentUser.avatar} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title={title} />
        <main className="flex-1 p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
