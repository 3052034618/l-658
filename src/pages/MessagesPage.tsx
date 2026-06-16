import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CalendarCheck,
  ListTodo,
  Sparkles,
  RefreshCcw,
  AlertTriangle,
  BarChart3,
  Settings,
  Search,
  CheckCheck,
  Check,
  ArrowRight,
  Paperclip,
  Inbox,
  X,
} from 'lucide-react';
import { useMessageStore } from '@/stores/messageStore';
import { NOTIFICATION_TYPE_LABEL } from '@/constants/labels';
import { NOTIFICATION_COLOR } from '@/types';
import type { Notification, NotificationType } from '@/types';
import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';

type CategoryKey = 'all' | NotificationType;

interface CategoryConfig {
  key: CategoryKey;
  label: string;
  icon: typeof Bell;
  filter?: (n: Notification) => boolean;
}

const CATEGORIES: CategoryConfig[] = [
  { key: 'all', label: '全部', icon: Inbox },
  { key: 'booking', label: '预约通知', icon: CalendarCheck },
  { key: 'task', label: '任务通知', icon: ListTodo },
  { key: 'service', label: '服务更新', icon: Sparkles },
  { key: 'refund', label: '退款通知', icon: RefreshCcw },
  { key: 'alert', label: '异常告警', icon: AlertTriangle },
  { key: 'report', label: '运营报表', icon: BarChart3 },
  { key: 'system', label: '系统消息', icon: Settings },
];

const CURRENT_USER_ID = 'u_001';

export default function MessagesPage() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUnread, setFilterUnread] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const getNotifications = useMessageStore((s) => s.getNotifications);
  const getUnreadCount = useMessageStore((s) => s.getUnreadCount);
  const markAsRead = useMessageStore((s) => s.markAsRead);
  const markAllAsRead = useMessageStore((s) => s.markAllAsRead);

  const allNotifications = useMemo(
    () => getNotifications(CURRENT_USER_ID),
    [getNotifications],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryKey, number> = { all: allNotifications.length } as Record<CategoryKey, number>;
    CATEGORIES.forEach((cat) => {
      if (cat.key !== 'all') {
        counts[cat.key] = allNotifications.filter((n) => n.type === cat.key).length;
      }
    });
    return counts;
  }, [allNotifications]);

  const categoryUnreadCounts = useMemo(() => {
    const counts: Record<CategoryKey, number> = { all: getUnreadCount(CURRENT_USER_ID) } as Record<CategoryKey, number>;
    CATEGORIES.forEach((cat) => {
      if (cat.key !== 'all') {
        counts[cat.key] = allNotifications.filter((n) => n.type === cat.key && !n.readAt).length;
      }
    });
    return counts;
  }, [allNotifications, getUnreadCount]);

  const filteredNotifications = useMemo(() => {
    let list = allNotifications;
    if (activeCategory !== 'all') {
      list = list.filter((n) => n.type === activeCategory);
    }
    if (filterUnread) {
      list = list.filter((n) => !n.readAt);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q),
      );
    }
    return list;
  }, [allNotifications, activeCategory, filterUnread, searchQuery]);

  const selectedNotification = useMemo(
    () => filteredNotifications.find((n) => n.id === selectedId) || null,
    [filteredNotifications, selectedId],
  );

  const handleSelect = (n: Notification) => {
    setSelectedId(n.id);
    if (!n.readAt) {
      markAsRead(n.id);
    }
  };

  const handleMarkAllRead = () => {
    markAllAsRead(CURRENT_USER_ID);
  };

  const getRelatedLink = (n: Notification) => {
    if (!n.relatedId || !n.relatedType) return null;
    if (n.relatedType === 'order') return `/owner/orders/${n.relatedId}`;
    if (n.relatedType === 'refund') return `/owner/refund/${n.relatedId}`;
    return null;
  };

  return (
    <div className="h-[calc(100vh-8rem)] min-h-[600px]">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5"
      >
        <h1 className="text-2xl font-display font-bold text-secondary-800 flex items-center gap-2">
          <Bell className="w-7 h-7 text-primary-500" />
          消息中心
        </h1>
        <p className="text-sm text-secondary-400 mt-1">
          您有 {categoryUnreadCounts.all} 条未读消息
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.05 }}
          className="lg:col-span-3 card p-4 flex flex-col gap-1 overflow-y-auto scrollbar-thin"
        >
          {CATEGORIES.map((cat, idx) => {
            const isActive = activeCategory === cat.key;
            const unread = categoryUnreadCounts[cat.key];
            const Icon = cat.icon;
            return (
              <motion.button
                key={cat.key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + idx * 0.03 }}
                onClick={() => setActiveCategory(cat.key)}
                className={cn(
                  'group flex items-center gap-3 px-4 py-3 rounded-2xl text-left transition-all duration-200 relative overflow-hidden',
                  isActive
                    ? 'bg-gradient-warm text-white shadow-glow'
                    : 'hover:bg-secondary-50 text-secondary-600',
                )}
              >
                <div
                  className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all',
                    isActive
                      ? 'bg-white/20'
                      : 'bg-secondary-100 group-hover:bg-primary-100',
                  )}
                >
                  <Icon
                    className={cn(
                      'w-4.5 h-4.5',
                      isActive ? 'text-white' : 'text-secondary-500 group-hover:text-primary-500',
                    )}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{cat.label}</div>
                  <div
                    className={cn(
                      'text-xs mt-0.5',
                      isActive ? 'text-white/70' : 'text-secondary-400',
                    )}
                  >
                    {categoryCounts[cat.key]} 条
                  </div>
                </div>
                {unread > 0 && (
                  <span
                    className={cn(
                      'min-w-[20px] h-5 rounded-full px-1.5 text-[11px] font-bold flex items-center justify-center',
                      isActive
                        ? 'bg-white text-primary-600'
                        : 'bg-accent-coral text-white',
                    )}
                  >
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </motion.button>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-5 card p-5 flex flex-col min-h-0"
        >
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-secondary-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索消息标题或内容..."
                className="input-base pl-11 py-2.5"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-secondary-100 text-secondary-400 hover:text-secondary-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterUnread(!filterUnread)}
                className={cn(
                  'px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 border-2',
                  filterUnread
                    ? 'bg-primary-500 text-white border-primary-500 shadow-glow'
                    : 'bg-white text-secondary-500 border-secondary-100 hover:border-primary-200 hover:text-primary-600',
                )}
              >
                <Bell className="w-4 h-4" />
                未读
              </button>
              <button
                onClick={handleMarkAllRead}
                className="px-4 py-2.5 rounded-xl text-sm font-medium bg-secondary-50 text-secondary-600 hover:bg-secondary-100 transition-all flex items-center gap-1.5"
              >
                <CheckCheck className="w-4 h-4" />
                全部已读
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-1">
            <AnimatePresence mode="popLayout">
              {filteredNotifications.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-16 text-center"
                >
                  <div className="w-20 h-20 mx-auto rounded-full bg-secondary-50 flex items-center justify-center mb-4">
                    <Inbox className="w-10 h-10 text-secondary-300" />
                  </div>
                  <div className="font-semibold text-secondary-600 mb-1">
                    暂无消息
                  </div>
                  <div className="text-sm text-secondary-400">
                    当前分类下没有消息哦~
                  </div>
                </motion.div>
              ) : (
                filteredNotifications.map((n, idx) => {
                  const isUnread = !n.readAt;
                  const isSelected = selectedId === n.id;
                  const relatedLink = getRelatedLink(n);
                  return (
                    <motion.div
                      key={n.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ delay: idx * 0.02 }}
                      whileHover={{
                        x: 4,
                        transition: { duration: 0.2 },
                      }}
                      onClick={() => handleSelect(n)}
                      className={cn(
                        'p-4 rounded-2xl cursor-pointer transition-all duration-200 border-2 group',
                        isSelected
                          ? 'bg-primary-50/80 border-primary-200 shadow-soft'
                          : isUnread
                            ? 'bg-white border-secondary-100 hover:border-primary-100 hover:bg-primary-50/30'
                            : 'bg-white/60 border-transparent hover:border-secondary-100 hover:bg-secondary-50',
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative flex-shrink-0 mt-1">
                          <span
                            className={cn(
                              'w-2.5 h-2.5 rounded-full block',
                              NOTIFICATION_COLOR[n.type],
                              isUnread && 'animate-pulse',
                            )}
                          />
                          {isUnread && (
                            <span
                              className={cn(
                                'absolute -inset-1 rounded-full opacity-40 animate-ping',
                                NOTIFICATION_COLOR[n.type],
                              )}
                            />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3
                              className={cn(
                                'font-semibold text-sm truncate',
                                isUnread ? 'text-secondary-800' : 'text-secondary-600',
                              )}
                            >
                              {n.title}
                            </h3>
                            <span className="text-xs text-secondary-400 flex-shrink-0 whitespace-nowrap ml-2">
                              {formatDistanceToNow(new Date(n.createdAt), {
                                addSuffix: true,
                                locale: zhCN,
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-secondary-500 line-clamp-2 mb-2">
                            {n.content}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="badge bg-secondary-100 text-secondary-600">
                              {NOTIFICATION_TYPE_LABEL[n.type]}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!isUnread ? (
                                <span className="flex items-center gap-1 text-xs text-emerald-600">
                                  <Check className="w-3 h-3" />
                                  已读
                                </span>
                              ) : (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(n.id);
                                  }}
                                  className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" />
                                  标记已读
                                </button>
                              )}
                              {relatedLink && (
                                <span className="flex items-center gap-1 text-xs text-primary-500 ml-3">
                                  跳转
                                  <ArrowRight className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-4 card p-5 flex flex-col min-h-0"
        >
          <AnimatePresence mode="wait">
            {!selectedNotification ? (
              <motion.div
                key="empty-detail"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center px-4"
              >
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center mb-5">
                  <Bell className="w-12 h-12 text-primary-400" />
                </div>
                <h3 className="font-semibold text-lg text-secondary-700 mb-2">
                  选择一条消息查看详情
                </h3>
                <p className="text-sm text-secondary-400 max-w-xs">
                  点击左侧列表中的任意消息，在这里查看完整内容和相关操作
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={selectedNotification.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 flex flex-col min-h-0"
              >
                <div className="flex items-center gap-3 mb-5 pb-5 border-b border-secondary-100">
                  <div
                    className={cn(
                      'w-12 h-12 rounded-2xl flex items-center justify-center',
                      selectedNotification.type === 'alert'
                        ? 'bg-accent-coral/15'
                        : selectedNotification.type === 'report'
                          ? 'bg-accent-mint/20'
                          : selectedNotification.type === 'refund'
                            ? 'bg-accent-gold/25'
                            : 'bg-primary-100',
                    )}
                  >
                    {(() => {
                      const cat = CATEGORIES.find((c) => c.key === selectedNotification.type);
                      const Icon = cat?.icon || Bell;
                      return (
                        <Icon
                          className={cn(
                            'w-6 h-6',
                            selectedNotification.type === 'alert'
                              ? 'text-accent-coral'
                              : selectedNotification.type === 'report'
                                ? 'text-emerald-600'
                                : selectedNotification.type === 'refund'
                                  ? 'text-amber-600'
                                  : 'text-primary-500',
                          )}
                        />
                      );
                    })()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-secondary-800 text-lg leading-tight">
                      {selectedNotification.title}
                    </h2>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="badge bg-secondary-100 text-secondary-600">
                        {NOTIFICATION_TYPE_LABEL[selectedNotification.type]}
                      </span>
                      <span className="text-xs text-secondary-400">
                        {format(new Date(selectedNotification.createdAt), 'yyyy年MM月dd日 HH:mm')}
                      </span>
                      {selectedNotification.readAt && (
                        <span className="flex items-center gap-1 text-xs text-emerald-600">
                          <Check className="w-3 h-3" />
                          已读
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto scrollbar-thin pr-2">
                  <div className="prose prose-sm max-w-none text-secondary-600 leading-relaxed whitespace-pre-wrap">
                    {selectedNotification.content}
                  </div>

                  {selectedNotification.attachmentUrl && (
                    <div className="mt-6 p-4 rounded-2xl bg-secondary-50 border border-secondary-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                          <Paperclip className="w-5 h-5 text-primary-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-secondary-700 truncate">
                            附件文件.pdf
                          </div>
                          <div className="text-xs text-secondary-400 mt-0.5">
                            点击下载查看
                          </div>
                        </div>
                        <a
                          href={selectedNotification.attachmentUrl}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-500 text-white hover:bg-primary-600 transition-colors"
                        >
                          下载
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 pt-5 border-t border-secondary-100 text-xs text-secondary-400 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>消息ID</span>
                      <span className="font-mono">{selectedNotification.id}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>关联类型</span>
                      <span>{selectedNotification.relatedType || '无'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>关联ID</span>
                      <span className="font-mono">{selectedNotification.relatedId || '-'}</span>
                    </div>
                  </div>
                </div>

                {getRelatedLink(selectedNotification) && (
                  <div className="mt-5 pt-5 border-t border-secondary-100">
                    <a
                      href={getRelatedLink(selectedNotification)!}
                      className="btn-primary w-full justify-center py-3"
                    >
                      查看关联详情
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
