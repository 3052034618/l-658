## 1. 架构设计

```mermaid
graph TB
    subgraph "前端应用 (React SPA)"
        A1["路由层 (React Router)"]
        A2["角色权限守卫"]
        A3["页面组件层 (5大角色端)"]
        A4["通用组件库 (UI Components)"]
        A5["状态管理层 (Zustand)"]
        A6["API 服务层 (Axios + Mock)"]
    end

    subgraph "数据与服务层"
        B1["Mock 数据中心"]
        B2["本地存储 (LocalStorage)"]
        B3["图表引擎 (Recharts)"]
        B4["词云渲染 (wordcloud2.js)"]
        B5["二维码生成 (qrcode.react)"]
    end

    subgraph "设计系统层"
        C1["Tailwind CSS 原子样式"]
        C2["自定义主题配置 (暖橙+深青)"]
        C3["动画系统 (Framer Motion)"]
        C4["图标库 (Lucide React)"]
    end

    A1 --> A2
    A2 --> A3
    A3 --> A4
    A4 --> C1
    A3 --> A5
    A5 --> B2
    A3 --> A6
    A6 --> B1
    A3 --> B3
    A3 --> B4
    A3 --> B5
    C1 --> C2
    A4 --> C3
    A4 --> C4
```

## 2. 技术栈描述

- **前端框架**：React@18.2 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3.4 + 自定义主题变量
- **路由管理**：React Router@6 (嵌套路由 + 角色守卫)
- **状态管理**：Zustand@4 (轻量级 store，按领域拆分)
- **HTTP 客户端**：Axios@1 (拦截器封装 + Mock Adapter)
- **图表可视化**：Recharts@2 (趋势/柱状/饼图) + wordcloud2.js (词云)
- **UI 动效**：Framer Motion@11 (页面切换/微交互)
- **图标体系**：Lucide React (线条图标) + 自定义 SVG 宠物图标
- **二维码**：qrcode.react@3
- **工具库**：date-fns (日期处理)、clsx (className 合并)
- **数据模拟**：MSW@2 (Mock Service Worker) 或本地 JSON mock

## 3. 路由定义

| 路由路径 | 页面组件 | 角色权限 | 说明 |
|----------|----------|----------|------|
| `/login` | LoginPage | public | 角色选择 + 登录认证 |
| `/owner` | OwnerLayout | owner | 宠物主人端布局容器 |
| `/owner/home` | OwnerHomePage | owner | 首页：门店推荐 + 服务入口 |
| `/owner/booking` | OwnerBookingPage | owner | 预约中心：表单 + 方案推荐 |
| `/owner/orders` | OwnerOrdersPage | owner | 订单列表 + 状态筛选 |
| `/owner/orders/:id` | OwnerOrderDetailPage | owner | 订单详情 + 服务跟踪 |
| `/owner/orders/:id/refund` | OwnerRefundPage | owner | 退款/变更申请 |
| `/owner/pets` | OwnerPetsPage | owner | 宠物档案管理 |
| `/owner/messages` | MessagesPage | owner | 消息通知中心 |
| `/manager` | ManagerLayout | manager | 门店店长端布局容器 |
| `/manager/board` | ManagerBoardPage | manager | 当日预约看板 |
| `/manager/dispatch` | ManagerDispatchPage | manager | 任务调度 + 智能分配 |
| `/manager/alerts` | ManagerAlertsPage | manager | 异常处理中心 |
| `/manager/staff` | ManagerStaffPage | manager | 员工管理 |
| `/manager/reports` | ReportsPage | manager | 运营数据报表 |
| `/stylist` | StylistLayout | stylist | 美容师端布局容器 |
| `/stylist/tasks` | StylistTasksPage | stylist | 任务工作台 |
| `/stylist/tasks/:id/checkin` | StylistCheckinPage | stylist | 扫码录入宠物状态 |
| `/stylist/tasks/:id/progress` | StylistProgressPage | stylist | 服务进度上传 |
| `/service` | ServiceLayout | service | 客服端布局容器 |
| `/service/reviews` | ServiceReviewsPage | service | 退款/变更审核 |
| `/service/tickets` | ServiceTicketsPage | service | 客诉工单 |
| `/finance` | FinanceLayout | finance | 财务端布局容器 |
| `/finance/payouts` | FinancePayoutsPage | finance | 退款打款工作台 |
| `/finance/ledger` | FinanceLedgerPage | finance | 对账明细 + 凭证 |
| `/messages` | MessagesPage | all | 全局消息中心（所有角色共享） |
| `/reports` | ReportsPage | manager,finance | 统计报表 + 满意度排行 + 词云 |

## 4. 类型定义 (TypeScript)

```typescript
// 角色枚举
export type UserRole = 'owner' | 'manager' | 'stylist' | 'service' | 'finance';

// 用户基础信息
export interface User {
  id: string;
  role: UserRole;
  name: string;
  avatar: string;
  phone?: string;
  storeId?: string;
}

// 宠物档案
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

// 门店信息
export interface Store {
  id: string;
  name: string;
  address: string;
  distance?: number;
  rating: number;
  matchScore?: number;
  services: ServiceItem[];
  capacity: { boarding: number; grooming: number };
}

// 服务项目
export interface ServiceItem {
  id: string;
  type: 'boarding' | 'grooming';
  name: string;
  basePrice: number;
  duration?: number;
  weightTier?: 'small' | 'medium' | 'large';
  description: string;
}

// 订单/预约
export interface BookingOrder {
  id: string;
  orderNo: string;
  ownerId: string;
  petId: string;
  storeId: string;
  serviceType: 'boarding' | 'grooming';
  services: string[];
  startTime: string;
  endTime: string;
  status: OrderStatus;
  totalAmount: number;
  paidAmount: number;
  qrCode: string;
  assignedStaffId?: string;
  createdAt: string;
  serviceLogs: ServiceLog[];
}

export type OrderStatus = 'pending' | 'confirmed' | 'assigned' | 'in_service' | 'completed' | 'cancelled' | 'refunding' | 'refunded';

// 服务日志/进度
export interface ServiceLog {
  id: string;
  timestamp: string;
  type: 'checkin' | 'progress' | 'photo' | 'alert' | 'complete';
  staffId?: string;
  content: string;
  photos?: string[];
  healthData?: HealthCheckData;
}

export interface HealthCheckData {
  temperature: number;
  spirit: 'good' | 'normal' | 'poor';
  appetite: 'good' | 'normal' | 'poor';
  abnormalSymptoms?: string[];
  notes?: string;
}

// 员工信息
export interface Staff {
  id: string;
  storeId: string;
  name: string;
  avatar: string;
  role: 'stylist' | 'boarder' | 'manager';
  skills: string[];
  currentLoad: number;
  maxLoad: number;
  efficiency: number;
  satisfaction: number;
  ratingCount: number;
}

// 退款申请
export interface RefundRequest {
  id: string;
  orderId: string;
  applicantId: string;
  type: 'refund' | 'change';
  reason: string;
  consumedRatio: number;
  requestedAmount: number;
  calculatedAmount: number;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  reviewerId?: string;
  createdAt: string;
}

// 消息通知
export interface Notification {
  id: string;
  userId: string;
  type: 'booking' | 'task' | 'service' | 'refund' | 'alert' | 'report' | 'system';
  title: string;
  content: string;
  relatedId?: string;
  readAt?: string;
  createdAt: string;
  attachmentUrl?: string;
}

// 运营数据
export interface MonthlyReport {
  month: string;
  storeId: string;
  boardingOccupancy: number;
  avgGroomingPrice: number;
  refundRate: number;
  totalOrders: number;
  totalRevenue: number;
  topStylists: StylistRank[];
  boardingKeywords: KeywordFrequency[];
}

export interface StylistRank {
  staffId: string;
  name: string;
  satisfaction: number;
  orderCount: number;
}

export interface KeywordFrequency {
  word: string;
  count: number;
  sentiment: 'positive' | 'neutral';
}
```

## 5. Store 分层设计

```mermaid
graph LR
    RootStore --> AuthStore
    RootStore --> BookingStore
    RootStore --> OrderStore
    RootStore --> StaffStore
    RootStore --> PetStore
    RootStore --> MessageStore
    RootStore --> ReportStore
    RootStore --> RefundStore

    AuthStore -->|"登录/登出/角色切换"| LocalStorage
    BookingStore -->|"预约表单/方案/时段"| MockAPI
    OrderStore -->|"订单CRUD/状态流转"| MockAPI
    StaffStore -->|"员工/负载/分配"| MockAPI
    PetStore -->|"宠物档案/健康记录"| MockAPI
    MessageStore -->|"通知/推送/已读"| MockAPI
    ReportStore -->|"报表/排行/词云"| MockAPI
    RefundStore -->|"退款/审核/打款"| MockAPI
```

## 6. 数据模型 ER 图

```mermaid
erDiagram
    USER ||--o{ PET : "拥有"
    USER ||--o{ BOOKING_ORDER : "提交"
    USER ||--o{ REFUND_REQUEST : "申请"
    USER ||--o{ NOTIFICATION : "接收"
    
    PET ||--o{ HEALTH_RECORD : "包含"
    PET ||--o{ BOOKING_ORDER : "关联"
    
    STORE ||--o{ SERVICE_ITEM : "提供"
    STORE ||--o{ STAFF : "雇佣"
    STORE ||--o{ BOOKING_ORDER : "接收"
    STORE ||--o{ MONTHLY_REPORT : "生成"
    
    STAFF ||--o{ BOOKING_ORDER : "执行"
    STAFF ||--o{ SERVICE_LOG : "记录"
    STAFF ||--o{ STYLIST_RANK : "被统计"
    
    BOOKING_ORDER ||--|{ SERVICE_LOG : "包含"
    BOOKING_ORDER ||--o{ REFUND_REQUEST : "被申请"
    
    REFUND_REQUEST }o--|| USER : "审核"
    
    MONTHLY_REPORT ||--o{ STYLIST_RANK : "包含"
    MONTHLY_REPORT ||--o{ KEYWORD_FREQUENCY : "包含"

    USER {
        string id PK
        string role
        string name
        string avatar
    }

    PET {
        string id PK
        string ownerId FK
        string name
        string breed
        number weight
    }

    HEALTH_RECORD {
        string id PK
        string petId FK
        string date
        string type
    }

    STORE {
        string id PK
        string name
        string address
        number rating
    }

    SERVICE_ITEM {
        string id PK
        string storeId FK
        string type
        string name
        number price
    }

    STAFF {
        string id PK
        string storeId FK
        string name
        string role
        number efficiency
    }

    BOOKING_ORDER {
        string id PK
        string orderNo
        string ownerId FK
        string petId FK
        string storeId FK
        string assignedStaffId FK
        string status
        number totalAmount
    }

    SERVICE_LOG {
        string id PK
        string orderId FK
        string staffId FK
        string timestamp
        string type
    }

    REFUND_REQUEST {
        string id PK
        string orderId FK
        string applicantId FK
        string reviewerId FK
        number calculatedAmount
        string status
    }

    NOTIFICATION {
        string id PK
        string userId FK
        string type
        string title
        string readAt
    }

    MONTHLY_REPORT {
        string month
        string storeId FK
        number boardingOccupancy
        number avgGroomingPrice
    }
```
