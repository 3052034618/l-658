import { Bell, Search, LogOut, ChevronDown, MessageSquare } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useMessageStore } from '@/stores/messageStore';
import { clsx } from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import { NOTIFICATION_COLOR } from '@/constants';
import { NOTIFICATION_TYPE_LABEL } from '@/constants/labels';

export function Topbar({ title }: { title: string }) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuthStore();
  const allNotifications = useMessageStore((s) => s.notifications);
  const markAsRead = useMessageStore((s) => s.markAsRead);
  const [showMsg, setShowMsg] = useState(false);
  const [showUser, setShowUser] = useState(false);

  const { unreadCount, previewNotifications } = useMemo(() => {
    if (!currentUser) {
      return { unreadCount: 0, previewNotifications: [] };
    }
    const userNotes = allNotifications
      .filter((n) => n.userId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    return {
      unreadCount: userNotes.filter((n) => !n.readAt).length,
      previewNotifications: userNotes.slice(0, 5),
    };
  }, [allNotifications, currentUser]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-20 flex-shrink-0 bg-white/80 backdrop-blur-xl border-b border-secondary-50/50 sticky top-0 z-40">
      <div className="h-full px-8 flex items-center justify-between gap-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-secondary-700">
            {title}
          </h1>
          <p className="text-xs text-secondary-400 mt-0.5">
            {new Date().toLocaleDateString('zh-CN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              weekday: 'long',
            })}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative w-72 hidden lg:block">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
            <input
              placeholder="搜索订单、宠物、员工..."
              className="input-base pl-11 pr-4 py-2.5 text-sm"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setShowMsg(!showMsg);
                setShowUser(false);
              }}
              className={clsx(
                'relative w-11 h-11 rounded-2xl bg-secondary-50/50 hover:bg-primary-50 flex items-center justify-center transition-all',
                showMsg && 'bg-primary-50 text-primary-600'
              )}
            >
              <Bell className="w-5 h-5 text-secondary-500" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-accent-coral text-white text-xs font-bold flex items-center justify-center animate-bounce-soft">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  className="absolute right-0 top-full mt-3 w-96 card p-2 shadow-floating"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-secondary-50">
                    <div className="font-semibold text-secondary-700">
                      消息中心
                    </div>
                    <button
                      onClick={() =>
                        currentUser &&
                        useMessageStore.getState().markAllAsRead(currentUser.id)
                      }
                      className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                    >
                      全部已读
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto scrollbar-thin py-1">
                    {previewNotifications.length === 0 && (
                      <div className="py-8 text-center text-secondary-400 text-sm">
                        暂无消息
                      </div>
                    )}
                    {previewNotifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markAsRead(n.id);
                          if (n.relatedId) navigate('/messages');
                          setShowMsg(false);
                        }}
                        className={clsx(
                          'w-full text-left px-4 py-3 rounded-2xl hover:bg-secondary-50/50 transition-colors flex gap-3 group',
                          !n.readAt && 'bg-primary-50/40'
                        )}
                      >
                        <div
                          className="w-2 rounded-full flex-shrink-0 mt-1.5"
                          style={{ background: NOTIFICATION_COLOR[n.type] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="badge bg-secondary-100 text-secondary-600 text-[10px]">
                              {NOTIFICATION_TYPE_LABEL[n.type]}
                            </span>
                            <span className="text-xs text-secondary-400">
                              {new Date(n.createdAt).toLocaleTimeString('zh-CN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <div className="text-sm font-medium text-secondary-700 mt-1 group-hover:text-primary-600 transition-colors">
                            {n.title}
                          </div>
                          <div className="text-xs text-secondary-400 mt-0.5 line-clamp-2">
                            {n.content}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      navigate('/messages');
                      setShowMsg(false);
                    }}
                    className="w-full py-2.5 text-sm text-primary-600 hover:bg-primary-50 rounded-xl font-medium border-t border-secondary-50"
                  >
                    查看全部消息
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setShowUser(!showUser);
                setShowMsg(false);
              }}
              className="flex items-center gap-3 pl-3 pr-4 py-1.5 rounded-2xl hover:bg-secondary-50/50 transition-colors"
            >
              {currentUser?.avatar && (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-9 h-9 rounded-xl bg-primary-100"
                />
              )}
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium text-secondary-700">
                  {currentUser?.name}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-secondary-400" />
            </button>

            <AnimatePresence>
              {showUser && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  className="absolute right-0 top-full mt-3 w-48 card p-1.5 shadow-floating"
                >
                  <button
                    onClick={() => {
                      navigate('/messages');
                      setShowUser(false);
                    }}
                    className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-secondary-600 hover:bg-secondary-50/50 flex items-center gap-2"
                  >
                    <MessageSquare className="w-4 h-4" /> 我的消息
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-accent-coral hover:bg-accent-coral/5 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> 退出登录
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
