import type { NotificationType, OrderStatus, UserRole } from '@/types';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: '待确认',
  confirmed: '已确认',
  assigned: '已分配',
  in_service: '服务中',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
};

export const ORDER_STATUS_DOT: Record<OrderStatus, string> = {
  pending: 'bg-amber-500',
  confirmed: 'bg-blue-500',
  assigned: 'bg-indigo-500',
  in_service: 'bg-primary-500',
  completed: 'bg-accent-mint',
  cancelled: 'bg-gray-400',
  refunding: 'bg-accent-gold',
  refunded: 'bg-accent-lavender',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  owner: '宠物主人',
  manager: '门店店长',
  stylist: '美容师',
  service: '客服专员',
  finance: '财务人员',
};

export const ROLE_DESCRIPTION: Record<UserRole, string> = {
  owner: '预约寄养美容，实时跟踪服务',
  manager: '管理预约看板，调度员工任务',
  stylist: '接单执行服务，记录宠物状态',
  service: '处理退款申请，解决客户问题',
  finance: '审核财务打款，核对收支明细',
};

export const NOTIFICATION_TYPE_LABEL: Record<NotificationType, string> = {
  booking: '预约通知',
  task: '任务通知',
  service: '服务更新',
  refund: '退款通知',
  alert: '异常告警',
  report: '运营报表',
  system: '系统消息',
};

export const SERVICE_STEP_LABELS = [
  { key: 'pending', label: '待确认', icon: 'clock' },
  { key: 'confirmed', label: '已确认', icon: 'check' },
  { key: 'assigned', label: '已分配', icon: 'user' },
  { key: 'in_service', label: '服务中', icon: 'sparkles' },
  { key: 'completed', label: '已完成', icon: 'trophy' },
];
