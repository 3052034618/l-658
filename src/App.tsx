import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import LoginPage from '@/pages/LoginPage';
import OwnerHomePage from '@/pages/owner/OwnerHomePage';
import OwnerBookingPage from '@/pages/owner/OwnerBookingPage';
import OwnerOrdersPage from '@/pages/owner/OwnerOrdersPage';
import OwnerOrderDetailPage from '@/pages/owner/OwnerOrderDetailPage';
import OwnerRefundPage from '@/pages/owner/OwnerRefundPage';
import OwnerPetsPage from '@/pages/owner/OwnerPetsPage';
import ManagerBoardPage from '@/pages/manager/ManagerBoardPage';
import ManagerDispatchPage from '@/pages/manager/ManagerDispatchPage';
import ManagerAlertsPage from '@/pages/manager/ManagerAlertsPage';
import ManagerStaffPage from '@/pages/manager/ManagerStaffPage';
import ManagerStaffDetailPage from '@/pages/manager/ManagerStaffDetailPage';
import StylistTasksPage from '@/pages/stylist/StylistTasksPage';
import StylistCheckinPage from '@/pages/stylist/StylistCheckinPage';
import StylistProgressPage from '@/pages/stylist/StylistProgressPage';
import ServiceReviewsPage from '@/pages/service/ServiceReviewsPage';
import ServiceTicketsPage from '@/pages/service/ServiceTicketsPage';
import FinancePayoutsPage from '@/pages/finance/FinancePayoutsPage';
import FinanceLedgerPage from '@/pages/finance/FinanceLedgerPage';
import MessagesPage from '@/pages/MessagesPage';
import ReportsPage from '@/pages/ReportsPage';
import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';

function AutoLogin() {
  const { currentUser, login } = useAuthStore();
  useEffect(() => {
    if (!currentUser) {
      const saved = localStorage.getItem('petUser');
      if (saved) {
        try {
          const user = JSON.parse(saved);
          login(user.id);
        } catch {
          localStorage.removeItem('petUser');
        }
      }
    }
  }, [currentUser, login]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AutoLogin />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route
          path="/owner"
          element={<AppLayout role="owner" title="宠物主人中心" />}
        >
          <Route index element={<Navigate to="/owner/home" replace />} />
          <Route path="home" element={<OwnerHomePage />} />
          <Route path="booking" element={<OwnerBookingPage />} />
          <Route path="orders" element={<OwnerOrdersPage />} />
          <Route path="orders/:id" element={<OwnerOrderDetailPage />} />
          <Route path="orders/:id/refund" element={<OwnerRefundPage />} />
          <Route path="pets" element={<OwnerPetsPage />} />
        </Route>

        <Route
          path="/manager"
          element={<AppLayout role="manager" title="门店管理中心" />}
        >
          <Route index element={<Navigate to="/manager/board" replace />} />
          <Route path="board" element={<ManagerBoardPage />} />
          <Route path="staff/:staffId" element={<ManagerStaffDetailPage />} />
          <Route path="dispatch" element={<ManagerDispatchPage />} />
          <Route path="alerts" element={<ManagerAlertsPage />} />
          <Route path="staff" element={<ManagerStaffPage />} />
        </Route>

        <Route
          path="/stylist"
          element={<AppLayout role="stylist" title="美容师工作台" />}
        >
          <Route index element={<Navigate to="/stylist/tasks" replace />} />
          <Route path="tasks" element={<StylistTasksPage />} />
          <Route path="tasks/:id/checkin" element={<StylistCheckinPage />} />
          <Route path="tasks/:id/progress" element={<StylistProgressPage />} />
        </Route>

        <Route
          path="/service"
          element={<AppLayout role="service" title="客服工作台" />}
        >
          <Route index element={<Navigate to="/service/reviews" replace />} />
          <Route path="reviews" element={<ServiceReviewsPage />} />
          <Route path="tickets" element={<ServiceTicketsPage />} />
        </Route>

        <Route
          path="/finance"
          element={<AppLayout role="finance" title="财务管理中心" />}
        >
          <Route index element={<Navigate to="/finance/payouts" replace />} />
          <Route path="payouts" element={<FinancePayoutsPage />} />
          <Route path="ledger" element={<FinanceLedgerPage />} />
        </Route>

        <Route
          path="/messages"
          element={
            <AppLayout role={useAuthStore.getState().currentUser?.role || 'owner'} title="消息中心" />
          }
        >
          <Route index element={<MessagesPage />} />
        </Route>

        <Route
          path="/reports"
          element={
            <AppLayout role={useAuthStore.getState().currentUser?.role === 'finance' ? 'finance' : 'manager'} title="运营数据报表" />
          }
        >
          <Route index element={<ReportsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
