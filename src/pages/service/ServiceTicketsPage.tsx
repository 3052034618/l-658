import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  AlertTriangle,
  ChevronRight,
  User,
  Phone,
  Hash,
  Calendar,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useOrderStore } from '@/stores/orderStore';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

type TicketStatus = 'new' | 'processing' | 'resolved' | 'closed';
type TicketType = 'refund' | 'service' | 'staff' | 'environment' | 'other';
type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

interface TicketReply {
  id: string;
  ticketId: string;
  authorId: string;
  authorName: string;
  authorRole: 'customer' | 'service' | 'manager';
  content: string;
  createdAt: string;
  attachments?: string[];
}

interface Ticket {
  id: string;
  ticketNo: string;
  type: TicketType;
  priority: TicketPriority;
  title: string;
  description: string;
  status: TicketStatus;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAvatar: string;
  orderId?: string;
  orderNo?: string;
  createdAt: string;
  updatedAt: string;
  replies: TicketReply[];
}

const TICKET_STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bg: string; dot: string }> = {
  new: { label: '新建', color: 'text-blue-700', bg: 'bg-blue-50', dot: 'bg-blue-500' },
  processing: { label: '处理中', color: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-500 animate-pulse' },
  resolved: { label: '已解决', color: 'text-emerald-700', bg: 'bg-emerald-50', dot: 'bg-emerald-500' },
  closed: { label: '已关闭', color: 'text-gray-600', bg: 'bg-gray-50', dot: 'bg-gray-400' },
};

const TICKET_TYPE_CONFIG: Record<TicketType, { label: string; color: string; bg: string }> = {
  refund: { label: '退款问题', color: 'text-rose-600', bg: 'bg-rose-100' },
  service: { label: '服务质量', color: 'text-primary-600', bg: 'bg-primary-100' },
  staff: { label: '员工态度', color: 'text-violet-600', bg: 'bg-violet-100' },
  environment: { label: '环境卫生', color: 'text-teal-600', bg: 'bg-teal-100' },
  other: { label: '其他问题', color: 'text-gray-600', bg: 'bg-gray-100' },
};

const TICKET_PRIORITY_CONFIG: Record<TicketPriority, { label: string; color: string; bg: string; icon: typeof AlertTriangle }> = {
  low: { label: '低', color: 'text-gray-600', bg: 'bg-gray-100', icon: MessageSquare },
  medium: { label: '中', color: 'text-blue-600', bg: 'bg-blue-100', icon: MessageSquare },
  high: { label: '高', color: 'text-orange-600', bg: 'bg-orange-100', icon: AlertTriangle },
  urgent: { label: '紧急', color: 'text-rose-600', bg: 'bg-rose-100', icon: AlertTriangle },
};

const STATUS_FLOW: TicketStatus[] = ['new', 'processing', 'resolved', 'closed'];

const mockTickets: Ticket[] = [
  {
    id: 't_001',
    ticketNo: 'TK20260616001',
    type: 'refund',
    priority: 'high',
    title: '寄养退款金额与预期不符',
    description: '原定寄养4天，实际只住了2天，申请退款264元，但系统只算88元，希望重新核算。',
    status: 'processing',
    customerId: 'u_001',
    customerName: '王小雅',
    customerPhone: '138****6688',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoya',
    orderId: 'o_004',
    orderNo: 'PS202606160004',
    createdAt: '2026-06-16T09:15:00',
    updatedAt: '2026-06-16T10:30:00',
    replies: [
      {
        id: 'tr_001',
        ticketId: 't_001',
        authorId: 'u_001',
        authorName: '王小雅',
        authorRole: 'customer',
        content: '您好，我订单PS202606160004原本预订6月10日-13日共4天寄养，实际因临时出差，12日早上就把豆豆接走了，只住了2晚。申请全额退款但系统只退88元，请问是怎么算的？',
        createdAt: '2026-06-16T09:15:00',
      },
      {
        id: 'tr_002',
        ticketId: 't_001',
        authorId: 'u_005',
        authorName: '陈客服',
        authorRole: 'service',
        content: '您好王女士，非常抱歉给您带来困扰。我查看了您的订单，系统按已消费比例（3天/4天=67%）计算，扣除已消费部分后剩余¥88。不过您说实际只住了2天，请您提供一下接走时间的凭证，我这边帮您人工复核。',
        createdAt: '2026-06-16T09:45:00',
      },
      {
        id: 'tr_003',
        ticketId: 't_001',
        authorId: 'u_001',
        authorName: '王小雅',
        authorRole: 'customer',
        content: '好的，我是6月12日早上8点半接走的，当时有签字确认，门店应该有记录。麻烦再查一下，谢谢！',
        createdAt: '2026-06-16T10:20:00',
      },
      {
        id: 'tr_004',
        ticketId: 't_001',
        authorId: 'u_005',
        authorName: '陈客服',
        authorRole: 'service',
        content: '好的，我已经联系门店孙寄养核实了，确实是12日早上接走，实际入住2晚。我已为您调整退款金额，重新核算后应退¥132，退款申请已提交，请耐心等待财务打款~',
        createdAt: '2026-06-16T10:30:00',
      },
    ],
  },
  {
    id: 't_002',
    ticketNo: 'TK20260615002',
    type: 'service',
    priority: 'medium',
    title: '美容后宠物皮肤发红瘙痒',
    description: '昨天带咪咪做了基础洗护，回家后一直抓挠，耳朵和肚皮发红，怀疑用了不合适的浴液。',
    status: 'resolved',
    customerId: 'u_001',
    customerName: '王小雅',
    customerPhone: '138****6688',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoya',
    orderId: 'o_003',
    orderNo: 'PS202606160003',
    createdAt: '2026-06-15T18:00:00',
    updatedAt: '2026-06-15T21:00:00',
    replies: [
      {
        id: 'tr_005',
        ticketId: 't_002',
        authorId: 'u_001',
        authorName: '王小雅',
        authorRole: 'customer',
        content: '咪咪昨天做完美容回家后一直抓耳朵，今天发现腹部也红了一片，是不是浴液有问题？以前从来没有过这种情况。',
        createdAt: '2026-06-15T18:00:00',
      },
      {
        id: 'tr_006',
        ticketId: 't_002',
        authorId: 'u_005',
        authorName: '陈客服',
        authorRole: 'service',
        content: '非常抱歉！请问咪咪现在情况怎么样？有没有去看医生？我们门店使用的都是低敏浴液，但少数宠物可能有个体差异。',
        createdAt: '2026-06-15T18:20:00',
      },
      {
        id: 'tr_007',
        ticketId: 't_002',
        authorId: 'u_001',
        authorName: '王小雅',
        authorRole: 'customer',
        content: '刚才去宠物医院看了，医生说是接触性皮炎，开了药膏，说问题不大，但还是有点担心。',
        createdAt: '2026-06-15T20:10:00',
      },
      {
        id: 'tr_008',
        ticketId: 't_002',
        authorId: 'u_005',
        authorName: '陈客服',
        authorRole: 'service',
        content: '感谢您及时就医！我们已为该订单办理全额退款（¥128），并额外赠送一次免费SPA护理作为补偿。医药费请您保留好发票，可到门店报销。后续咪咪洗护我们会提前做皮试，确保使用合适的产品。再次深表歉意！',
        createdAt: '026-06-15T21:00:00',
      },
    ],
  },
  {
    id: 't_003',
    ticketNo: 'TK20260616003',
    type: 'staff',
    priority: 'urgent',
    title: '接宠司机迟到且态度恶劣',
    description: '预约了今天早上9点上门接宠，司机10点半才到，打电话态度还很差，要求道歉并赔偿。',
    status: 'new',
    customerId: 'u_001',
    customerName: '王小雅',
    customerPhone: '138****6688',
    customerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=xiaoya',
    createdAt: '2026-06-16T10:45:00',
    updatedAt: '2026-06-16T10:45:00',
    replies: [
      {
        id: 'tr_009',
        ticketId: 't_003',
        authorId: 'u_001',
        authorName: '王小雅',
        authorRole: 'customer',
        content: '预约的是今天9点上门接豆豆去门店，司机10点半才到，中间打了3个电话都说快到了。最可气的是到了之后还说我催什么催，这种服务态度太让人生气了！',
        createdAt: '2026-06-16T10:45:00',
      },
    ],
  },
];

export default function ServiceTicketsPage() {
  const orders = useOrderStore((s) => s.orders);
  const [selectedId, setSelectedId] = useState<string | null>(mockTickets[0]?.id || null);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [replyText, setReplyText] = useState('');
  const [tickets, setTickets] = useState<Ticket[]>(mockTickets);

  const stats = useMemo(() => {
    return {
      new: tickets.filter((t) => t.status === 'new').length,
      processing: tickets.filter((t) => t.status === 'processing').length,
      resolved: tickets.filter((t) => t.status === 'resolved').length,
      avgResponse: 32,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    return tickets
      .filter((t) => statusFilter === 'all' || t.status === statusFilter)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [tickets, statusFilter]);

  const selectedTicket = tickets.find((t) => t.id === selectedId);

  const statCards = [
    {
      label: '新建工单',
      value: stats.new,
      icon: MessageSquare,
      gradient: 'from-blue-500 to-blue-400',
      lightBg: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: '处理中',
      value: stats.processing,
      icon: Loader2,
      gradient: 'from-amber-500 to-orange-400',
      lightBg: 'bg-amber-50',
      textColor: 'text-amber-600',
    },
    {
      label: '已解决',
      value: stats.resolved,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-400',
      lightBg: 'bg-emerald-50',
      textColor: 'text-emerald-600',
    },
    {
      label: '平均响应',
      value: `${stats.avgResponse}分钟`,
      icon: Clock,
      gradient: 'from-indigo-500 to-violet-400',
      lightBg: 'bg-indigo-50',
      textColor: 'text-indigo-600',
    },
  ];

  const handleStatusChange = (ticketId: string, nextStatus: TicketStatus) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, status: nextStatus, updatedAt: new Date().toISOString() } : t,
      ),
    );
  };

  const handleSendReply = () => {
    if (!selectedTicket || !replyText.trim()) return;
    const newReply: TicketReply = {
      id: `tr_${Date.now()}`,
      ticketId: selectedTicket.id,
      authorId: 'u_005',
      authorName: '陈客服',
      authorRole: 'service',
      content: replyText,
      createdAt: new Date().toISOString(),
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id
          ? {
              ...t,
              replies: [...t.replies, newReply],
              updatedAt: new Date().toISOString(),
              status: t.status === 'new' ? 'processing' : t.status,
            }
          : t,
      ),
    );
    setReplyText('');
  };

  const getNextStatus = (current: TicketStatus): TicketStatus | null => {
    const idx = STATUS_FLOW.indexOf(current);
    return idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50 relative overflow-hidden"
          >
            <div
              className={cn(
                'absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br',
                card.gradient,
              )}
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-secondary-500 font-medium">{card.label}</span>
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', card.lightBg)}>
                  <card.icon className={cn('w-5 h-5', card.textColor)} />
                </div>
              </div>
              <div className="flex items-end gap-2">
                <span className={cn('text-3xl font-bold font-display', card.textColor)}>{card.value}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-5 bg-white rounded-2xl shadow-card border border-secondary-100/50 overflow-hidden"
        >
          <div className="p-4 border-b border-secondary-100 flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setStatusFilter('all')}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-semibold transition-all',
                statusFilter === 'all'
                  ? 'bg-primary-500 text-white shadow-md'
                  : 'bg-secondary-50 text-secondary-500 hover:bg-secondary-100',
              )}
            >
              全部
            </button>
            {(Object.keys(TICKET_STATUS_CONFIG) as TicketStatus[]).map((status) => {
              const config = TICKET_STATUS_CONFIG[status];
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all',
                    statusFilter === status
                      ? `${config.bg} ${config.color} shadow-md`
                      : 'bg-secondary-50 text-secondary-500 hover:bg-secondary-100',
                  )}
                >
                  <span className={cn('w-1.5 h-1.5 rounded-full', config.dot)} />
                  {config.label}
                </button>
              );
            })}
          </div>

          <div className="divide-y divide-secondary-50 max-h-[600px] overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {filteredTickets.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-16 text-center"
                >
                  <MessageSquare className="w-12 h-12 text-secondary-200 mx-auto mb-3" />
                  <div className="text-secondary-400 text-sm">暂无工单</div>
                </motion.div>
              ) : (
                filteredTickets.map((ticket, idx) => {
                  const typeConfig = TICKET_TYPE_CONFIG[ticket.type];
                  const statusConfig = TICKET_STATUS_CONFIG[ticket.status];
                  const priorityConfig = TICKET_PRIORITY_CONFIG[ticket.priority];
                  const isSelected = selectedId === ticket.id;
                  return (
                    <motion.button
                      key={ticket.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25, delay: idx * 0.03 }}
                      onClick={() => setSelectedId(ticket.id)}
                      className={cn(
                        'w-full p-4 text-left transition-all relative',
                        isSelected
                          ? 'bg-gradient-to-r from-primary-50/80 to-transparent border-l-4 border-primary-500'
                          : 'hover:bg-secondary-50/50 border-l-4 border-transparent',
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={ticket.customerAvatar}
                          alt={ticket.customerName}
                          className="w-10 h-10 rounded-full border-2 border-white shadow-sm flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1.5">
                            <span className={cn('px-2 py-0.5 rounded-md text-xs font-bold', typeConfig.bg, typeConfig.color)}>
                              {typeConfig.label}
                            </span>
                            <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold', priorityConfig.bg, priorityConfig.color)}>
                              <priorityConfig.icon className="w-3 h-3" />
                              {priorityConfig.label}
                            </span>
                            <span className={cn('inline-flex items-center gap-1 ml-auto px-2 py-0.5 rounded-full text-xs font-semibold', statusConfig.bg, statusConfig.color)}>
                              <span className={cn('w-1.5 h-1.5 rounded-full', statusConfig.dot)} />
                              {statusConfig.label}
                            </span>
                          </div>
                          <h3 className="font-semibold text-secondary-800 text-sm mb-1 truncate">
                            {ticket.title}
                          </h3>
                          <p className="text-xs text-secondary-500 line-clamp-2 mb-2">{ticket.description}</p>
                          <div className="flex items-center gap-3 text-xs text-secondary-400">
                            <span className="flex items-center gap-1">
                              <Hash className="w-3 h-3" />
                              {ticket.ticketNo}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {format(new Date(ticket.updatedAt), 'MM-dd HH:mm', { locale: zhCN })}
                            </span>
                            <span className="flex items-center gap-1 ml-auto">
                              <MessageSquare className="w-3 h-3" />
                              {ticket.replies.length}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className={cn('w-4 h-4 flex-shrink-0 transition-colors mt-1', isSelected ? 'text-primary-500' : 'text-secondary-300')} />
                      </div>
                    </motion.button>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="lg:col-span-7 bg-white rounded-2xl shadow-card border border-secondary-100/50 overflow-hidden flex flex-col"
          style={{ maxHeight: 'calc(100vh - 220px)', minHeight: '600px' }}
        >
          {selectedTicket ? (
            <>
              <div className="p-5 border-b border-secondary-100 bg-gradient-to-r from-white to-secondary-50/50">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={selectedTicket.customerAvatar}
                      alt={selectedTicket.customerName}
                      className="w-12 h-12 rounded-xl border-2 border-white shadow-md"
                    />
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        {(() => {
                          const typeCfg = TICKET_TYPE_CONFIG[selectedTicket.type];
                          const priorityCfg = TICKET_PRIORITY_CONFIG[selectedTicket.priority];
                          const PriorityIcon = priorityCfg.icon;
                          return (
                            <>
                              <span className="text-lg font-bold text-secondary-800">{selectedTicket.title}</span>
                              <span className={cn('px-2 py-0.5 rounded-md text-xs font-bold', typeCfg.bg, typeCfg.color)}>
                                {typeCfg.label}
                              </span>
                              <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold', priorityCfg.bg, priorityCfg.color)}>
                                <PriorityIcon className="w-3 h-3" />
                                {priorityCfg.label}
                              </span>
                            </>
                          );
                        })()}
                      </div>
                      <div className="flex items-center gap-3 text-sm text-secondary-500 flex-wrap">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {selectedTicket.customerName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {selectedTicket.customerPhone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Hash className="w-3.5 h-3.5" />
                          {selectedTicket.ticketNo}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(selectedTicket.createdAt), 'yyyy-MM-dd HH:mm', { locale: zhCN })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {selectedTicket.orderNo && (
                  <div className="flex items-center gap-3 p-3 bg-primary-50/60 rounded-xl border border-primary-100">
                    <Sparkles className="w-4 h-4 text-primary-500 flex-shrink-0" />
                    <span className="text-sm text-secondary-600">关联订单</span>
                    <span className="font-mono text-sm font-semibold text-primary-700">{selectedTicket.orderNo}</span>
                    {orders.find((o) => o.orderNo === selectedTicket.orderNo) && (
                      <span className="text-sm text-secondary-500 ml-2">
                        {orders.find((o) => o.orderNo === selectedTicket.orderNo)?.storeName}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-semibold text-secondary-500">状态流转</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {STATUS_FLOW.map((status, idx) => {
                      const config = TICKET_STATUS_CONFIG[status];
                      const currentIdx = STATUS_FLOW.indexOf(selectedTicket.status);
                      const isActive = idx === currentIdx;
                      const isPast = idx < currentIdx;
                      return (
                        <div key={status} className="flex items-center flex-1 last:flex-none">
                          <div
                            className={cn(
                              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                              isActive
                                ? `${config.bg} ${config.color} shadow-md ring-2 ring-white`
                                : isPast
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : 'bg-gray-50 text-gray-400',
                            )}
                          >
                            {isPast ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : isActive ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            {config.label}
                          </div>
                          {idx < STATUS_FLOW.length - 1 && (
                            <ArrowRight className={cn('w-4 h-4 mx-1', idx < currentIdx ? 'text-emerald-300' : 'text-gray-200')} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-secondary-50/30 to-white">
                {selectedTicket.replies.map((reply, idx) => {
                  const isCustomer = reply.authorRole === 'customer';
                  return (
                    <motion.div
                      key={reply.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className={cn('flex gap-3', isCustomer ? '' : 'flex-row-reverse')}
                    >
                      <div className={cn('w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold shadow-sm',
                        isCustomer
                          ? 'bg-gradient-to-br from-primary-100 to-secondary-100 text-primary-700'
                          : 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white',
                      )}>
                        {reply.authorName.charAt(0)}
                      </div>
                      <div className={cn('max-w-[75%]', isCustomer ? '' : 'items-end flex flex-col')}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold text-secondary-700">{reply.authorName}</span>
                          <span className={cn('px-1.5 py-0.5 rounded text-[10px] font-bold',
                            isCustomer ? 'bg-primary-100 text-primary-600' : 'bg-emerald-100 text-emerald-700',
                          )}>
                            {isCustomer ? '客户' : reply.authorRole === 'manager' ? '主管' : '客服'}
                          </span>
                          <span className="text-[10px] text-secondary-400">
                            {format(new Date(reply.createdAt), 'MM-dd HH:mm', { locale: zhCN })}
                          </span>
                        </div>
                        <div
                          className={cn(
                            'rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm',
                            isCustomer
                              ? 'bg-white border border-secondary-100 text-secondary-700 rounded-tl-sm'
                              : 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white rounded-tr-sm',
                          )}
                        >
                          {reply.content}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="p-4 border-t border-secondary-100 bg-white">
                <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    {selectedTicket.status !== 'closed' && getNextStatus(selectedTicket.status) && (
                      <button
                        onClick={() => {
                          const next = getNextStatus(selectedTicket.status);
                          if (next) handleStatusChange(selectedTicket.id, next);
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
                          selectedTicket.status === 'resolved'
                            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg hover:shadow-emerald-500/30',
                        )}
                      >
                        {selectedTicket.status === 'new' && <Loader2 className="w-4 h-4" />}
                        {selectedTicket.status === 'processing' && <CheckCircle2 className="w-4 h-4" />}
                        {selectedTicket.status === 'resolved' && <XCircle className="w-4 h-4" />}
                        标记为「{TICKET_STATUS_CONFIG[getNextStatus(selectedTicket.status)!].label}」
                      </button>
                    )}
                  </div>
                  <span className="text-xs text-secondary-400">
                    Enter 发送 · Shift+Enter 换行
                  </span>
                </div>
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendReply();
                        }
                      }}
                      placeholder="输入回复内容..."
                      rows={2}
                      className="w-full px-4 py-3 rounded-xl bg-secondary-50 border border-secondary-200 text-sm text-secondary-700 placeholder-secondary-300 resize-none focus:outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all pr-14"
                    />
                  </div>
                  <button
                    onClick={handleSendReply}
                    disabled={!replyText.trim()}
                    className={cn(
                      'px-6 rounded-xl font-semibold transition-all flex items-center gap-2 self-stretch',
                      replyText.trim()
                        ? 'text-white bg-gradient-to-r from-primary-500 to-secondary-500 hover:shadow-lg hover:shadow-primary-500/30'
                        : 'bg-secondary-100 text-secondary-400 cursor-not-allowed',
                    )}
                  >
                    <Send className="w-4 h-4" />
                    发送
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-24 h-24 rounded-full bg-secondary-50 flex items-center justify-center mb-5">
                <MessageSquare className="w-12 h-12 text-secondary-200" />
              </div>
              <h3 className="text-lg font-semibold text-secondary-700 mb-2">请选择工单</h3>
              <p className="text-sm text-secondary-400 max-w-xs">
                从左侧列表选择一个工单查看详情并进行处理
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
