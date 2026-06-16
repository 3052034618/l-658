export type UserRole = 'owner' | 'manager' | 'stylist' | 'service' | 'finance';

export interface User {
  id: string;
  role: UserRole;
  name: string;
  avatar: string;
  phone?: string;
  storeId?: string;
}

export interface Pet {
  id: string;
  ownerId: string;
  name: string;
  breed: string;
  species: 'dog' | 'cat' | 'other';
  weight: number;
  personality: string[];
  photos: string[];
  healthRecords: HealthRecord[];
}

export interface HealthRecord {
  id: string;
  date: string;
  type: 'vaccine' | 'checkup' | 'surgery' | 'other';
  description: string;
  fileUrl: string;
}

export interface Store {
  id: string;
  name: string;
  address: string;
  distance?: number;
  rating: number;
  matchScore?: number;
  capacity: { boarding: number; grooming: number };
  image?: string;
  tags: string[];
}

export interface ServiceItem {
  id: string;
  storeId: string;
  type: 'boarding' | 'grooming';
  name: string;
  basePrice: number;
  duration?: number;
  weightTier?: 'small' | 'medium' | 'large';
  description: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'assigned'
  | 'in_service'
  | 'completed'
  | 'cancelled'
  | 'refunding'
  | 'refunded';

export interface BookingOrder {
  id: string;
  orderNo: string;
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  petId: string;
  petName: string;
  petBreed: string;
  petWeight: number;
  storeId: string;
  storeName: string;
  serviceType: 'boarding' | 'grooming';
  services: string[];
  startTime: string;
  endTime: string;
  status: OrderStatus;
  totalAmount: number;
  paidAmount: number;
  qrCode: string;
  assignedStaffId?: string;
  assignedStaffName?: string;
  createdAt: string;
  pickupAddress?: string;
  deliveryAddress?: string;
  serviceLogs: ServiceLog[];
  rating?: number;
  reviewText?: string;
}

export type ServiceLogType = 'checkin' | 'progress' | 'photo' | 'alert' | 'complete';

export interface LogEditRecord {
  timestamp: string;
  staffId?: string;
  staffName?: string;
  oldContent?: string;
  newContent?: string;
  addedPhotos?: string[];
}

export interface ServiceLog {
  id: string;
  timestamp: string;
  type: ServiceLogType;
  staffId?: string;
  staffName?: string;
  content: string;
  photos?: string[];
  healthData?: HealthCheckData;
  stepIndex?: number;
  editHistory?: LogEditRecord[];
}

export interface HealthCheckData {
  temperature: number;
  spirit: 'good' | 'normal' | 'poor';
  appetite: 'good' | 'normal' | 'poor';
  abnormalSymptoms?: string[];
  notes?: string;
}

export type StaffRole = 'stylist' | 'boarder' | 'manager';

export interface Staff {
  id: string;
  storeId: string;
  name: string;
  avatar: string;
  role: StaffRole;
  skills: string[];
  currentLoad: number;
  maxLoad: number;
  efficiency: number;
  satisfaction: number;
  ratingCount: number;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  orderNo: string;
  applicantId: string;
  applicantName: string;
  type: 'refund' | 'change';
  reason: string;
  consumedRatio: number;
  requestedAmount: number;
  calculatedAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  reviewerId?: string;
  reviewerName?: string;
  reviewComment?: string;
  reviewedAt?: string;
  paidAt?: string;
  paidBy?: string;
  paidByName?: string;
  batchNo?: string;
  createdAt: string;
}

export type NotificationType =
  | 'booking'
  | 'task'
  | 'service'
  | 'refund'
  | 'alert'
  | 'report'
  | 'system';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
  readAt?: string;
  createdAt: string;
  attachmentUrl?: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  capacity?: number;
  booked?: number;
}

export interface DailySchedule {
  date: string;
  slots: TimeSlot[];
}

export interface StylistRank {
  staffId: string;
  name: string;
  avatar: string;
  satisfaction: number;
  orderCount: number;
  rank: number;
}

export interface KeywordFrequency {
  word: string;
  count: number;
  sentiment: 'positive' | 'neutral';
}

export interface MonthlyReport {
  month: string;
  storeId: string;
  storeName: string;
  boardingOccupancy: number;
  avgGroomingPrice: number;
  refundRate: number;
  totalOrders: number;
  totalRevenue: number;
  occupancyTrend: { date: string; value: number }[];
  priceTrend: { date: string; value: number }[];
  topStylists: StylistRank[];
  boardingKeywords: KeywordFrequency[];
}

export interface DeliveryOrder {
  id: string;
  orderId: string;
  type: 'pickup' | 'delivery';
  address: string;
  logistics: string;
  trackingNo: string;
  status: 'pending' | 'picked' | 'in_transit' | 'delivered';
  createdAt: string;
}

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

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  assigned: 'bg-indigo-100 text-indigo-700',
  in_service: 'bg-primary-100 text-primary-700',
  completed: 'bg-accent-mint/20 text-emerald-700',
  cancelled: 'bg-gray-100 text-gray-600',
  refunding: 'bg-accent-coral/20 text-orange-700',
  refunded: 'bg-accent-lavender/30 text-purple-700',
};

export const ROLE_LABEL: Record<UserRole, string> = {
  owner: '宠物主人',
  manager: '门店店长',
  stylist: '美容师',
  service: '客服专员',
  finance: '财务人员',
};

export const NOTIFICATION_COLOR: Record<NotificationType, string> = {
  booking: 'bg-blue-500',
  task: 'bg-indigo-500',
  service: 'bg-primary-500',
  refund: 'bg-amber-500',
  alert: 'bg-accent-coral',
  report: 'bg-accent-mint',
  system: 'bg-gray-500',
};
