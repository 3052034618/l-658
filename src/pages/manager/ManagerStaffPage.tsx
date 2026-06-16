import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  Coffee,
  Zap,
  Search,
  CalendarDays,
  Eye,
  Edit3,
  Scissors,
  Home,
  Star,
  ChevronDown,
  UserPlus,
  Filter,
  X,
} from 'lucide-react';
import { mockStaff, mockStores } from '@/data/mockData';
import { StarRating } from '@/components/ui/Badges';
import { ROLE_LABEL } from '@/constants/labels';
import type { Staff, StaffRole } from '@/types';
import { cn } from '@/lib/utils';

const EXTRA_STAFF: Staff[] = [
  {
    id: 'st_005',
    storeId: 's_001',
    name: '林美琪',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=linmeiqi',
    role: 'stylist',
    skills: ['泰迪造型', '比熊修剪', '猫咪洗护', 'SPA护理'],
    currentLoad: 3,
    maxLoad: 4,
    efficiency: 90,
    satisfaction: 4.7,
    ratingCount: 198,
  },
  {
    id: 'st_006',
    storeId: 's_001',
    name: '王狗狗',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangougou',
    role: 'stylist',
    skills: ['金毛修剪', '萨摩耶美容', '大型犬护理'],
    currentLoad: 2,
    maxLoad: 4,
    efficiency: 85,
    satisfaction: 4.6,
    ratingCount: 156,
  },
  {
    id: 'st_007',
    storeId: 's_001',
    name: '陈猫咪',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=chenmaomi',
    role: 'boarder',
    skills: ['猫咪行为学', '应激处理', '隔离护理', '幼猫喂养'],
    currentLoad: 10,
    maxLoad: 15,
    efficiency: 93,
    satisfaction: 4.8,
    ratingCount: 132,
  },
  {
    id: 'st_008',
    storeId: 's_001',
    name: '赵美容',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaomeirong',
    role: 'stylist',
    skills: ['染色造型', '创意美容', '比赛造型', '卷毛犬护理'],
    currentLoad: 0,
    maxLoad: 4,
    efficiency: 0,
    satisfaction: 4.5,
    ratingCount: 89,
  },
  {
    id: 'st_009',
    storeId: 's_001',
    name: '刘温柔',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=liuwenrou',
    role: 'boarder',
    skills: ['老年犬护理', '慢性病照护', '康复训练', '心理疏导'],
    currentLoad: 5,
    maxLoad: 10,
    efficiency: 88,
    satisfaction: 4.9,
    ratingCount: 178,
  },
  {
    id: 'st_010',
    storeId: 's_001',
    name: '钱店长',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=qianmanager',
    role: 'manager',
    skills: ['门店管理', '员工培训', '客诉处理', '数据分析'],
    currentLoad: 0,
    maxLoad: 0,
    efficiency: 95,
    satisfaction: 5.0,
    ratingCount: 56,
  },
];

const ALL_STAFF: Staff[] = [...mockStaff, ...EXTRA_STAFF];

const ROLE_FILTERS: { key: 'all' | StaffRole; label: string; icon?: typeof Users }[] = [
  { key: 'all', label: '全部' },
  { key: 'stylist', label: '美容师', icon: Scissors },
  { key: 'boarder', label: '寄养师', icon: Home },
  { key: 'manager', label: '店长', icon: Users },
];

export default function ManagerStaffPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | StaffRole>('all');
  const [skillFilter, setSkillFilter] = useState<string>('all');
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);

  const allSkills = useMemo(() => {
    const skillSet = new Set<string>();
    ALL_STAFF.forEach((s) => s.skills.forEach((sk) => skillSet.add(sk)));
    return Array.from(skillSet).sort();
  }, []);

  const stats = useMemo(() => {
    const total = ALL_STAFF.length;
    const onDuty = ALL_STAFF.filter((s) => s.currentLoad > 0 || s.role === 'manager').length;
    const resting = ALL_STAFF.filter((s) => s.currentLoad === 0 && s.role !== 'manager').length;
    const avgEfficiency = Math.round(
      ALL_STAFF.filter((s) => s.efficiency > 0).reduce((sum, s) => sum + s.efficiency, 0) /
        ALL_STAFF.filter((s) => s.efficiency > 0).length,
    );
    return { total, onDuty, resting, avgEfficiency };
  }, []);

  const filteredStaff = useMemo(() => {
    let list = ALL_STAFF;
    if (roleFilter !== 'all') {
      list = list.filter((s) => s.role === roleFilter);
    }
    if (skillFilter !== 'all') {
      list = list.filter((s) => s.skills.includes(skillFilter));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.skills.some((sk) => sk.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [roleFilter, skillFilter, searchQuery]);

  const getLoadColor = (staff: Staff) => {
    if (staff.maxLoad === 0) return { bg: 'bg-secondary-100', text: 'text-secondary-500', bar: 'bg-secondary-400' };
    const ratio = staff.currentLoad / staff.maxLoad;
    if (ratio >= 0.8) return { bg: 'bg-rose-50', text: 'text-rose-600', bar: 'bg-gradient-to-r from-rose-400 to-rose-500' };
    if (ratio >= 0.5) return { bg: 'bg-amber-50', text: 'text-amber-600', bar: 'bg-gradient-to-r from-amber-400 to-orange-400' };
    return { bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'bg-gradient-to-r from-emerald-400 to-teal-400' };
  };

  const getEfficiencyColor = (value: number) => {
    if (value >= 90) return 'text-emerald-600';
    if (value >= 80) return 'text-primary-500';
    if (value >= 70) return 'text-amber-600';
    return 'text-secondary-400';
  };

  const getRoleStyles = (role: StaffRole) => {
    switch (role) {
      case 'stylist':
        return {
          badge: 'bg-rose-100 text-rose-700 border-rose-200',
          icon: <Scissors className="w-3.5 h-3.5" />,
          gradient: 'from-rose-50 to-pink-50',
          accent: 'text-rose-500',
        };
      case 'boarder':
        return {
          badge: 'bg-primary-100 text-primary-700 border-primary-200',
          icon: <Home className="w-3.5 h-3.5" />,
          gradient: 'from-primary-50 to-orange-50',
          accent: 'text-primary-500',
        };
      case 'manager':
        return {
          badge: 'bg-indigo-100 text-indigo-700 border-indigo-200',
          icon: <Users className="w-3.5 h-3.5" />,
          gradient: 'from-indigo-50 to-violet-50',
          accent: 'text-indigo-500',
        };
    }
  };

  const statCards = [
    { label: '总员工数', value: stats.total, icon: Users, gradient: 'from-primary-500 to-primary-400', bg: 'bg-primary-50', text: 'text-primary-600' },
    { label: '在岗人数', value: stats.onDuty, icon: UserCheck, gradient: 'from-emerald-500 to-teal-400', bg: 'bg-emerald-50', text: 'text-emerald-600' },
    { label: '休息中', value: stats.resting, icon: Coffee, gradient: 'from-amber-500 to-yellow-400', bg: 'bg-amber-50', text: 'text-amber-600' },
    { label: '平均效率', value: `${stats.avgEfficiency}%`, icon: Zap, gradient: 'from-indigo-500 to-violet-400', bg: 'bg-indigo-50', text: 'text-indigo-600' },
  ];

  return (
    <div className="space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-display font-bold text-secondary-800 flex items-center gap-2">
            <Users className="w-7 h-7 text-primary-500" />
            员工管理
          </h1>
          <p className="text-sm text-secondary-400 mt-1">
            {mockStores[0].name} · 共 {stats.total} 名员工
          </p>
        </div>
        <button className="btn-primary btn-sm self-start sm:self-auto">
          <UserPlus className="w-4 h-4" />
          添加员工
        </button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.05 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50 relative overflow-hidden"
            >
              <div
                className={cn(
                  'absolute top-0 right-0 w-28 h-28 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2 bg-gradient-to-br',
                  card.gradient,
                )}
              />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-secondary-500 font-medium">{card.label}</span>
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', card.bg)}>
                    <Icon className={cn('w-5 h-5', card.text)} />
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <span className={cn('text-3xl font-bold font-display', card.text)}>{card.value}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl p-5 shadow-card border border-secondary-100/50"
      >
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-secondary-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索员工姓名或技能..."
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

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 p-1.5 bg-secondary-50 rounded-xl">
              {ROLE_FILTERS.map((f) => {
                const Icon = f.icon;
                const isActive = roleFilter === f.key;
                return (
                  <button
                    key={f.key}
                    onClick={() => setRoleFilter(f.key)}
                    className={cn(
                      'flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-white text-primary-600 shadow-soft'
                        : 'text-secondary-500 hover:text-secondary-700 hover:bg-white/60',
                    )}
                  >
                    {Icon && <Icon className="w-4 h-4" />}
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setShowSkillDropdown(!showSkillDropdown);
                  setShowRoleDropdown(false);
                }}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 text-sm font-medium transition-colors',
                  skillFilter === 'all'
                    ? 'bg-white border-secondary-100 text-secondary-600 hover:border-primary-200'
                    : 'bg-primary-50 border-primary-200 text-primary-600',
                )}
              >
                <Filter className="w-4 h-4" />
                {skillFilter === 'all' ? '技能筛选' : skillFilter}
                <ChevronDown className={cn('w-4 h-4 transition-transform', showSkillDropdown && 'rotate-180')} />
              </button>
              {showSkillDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="absolute top-full right-0 mt-2 w-56 max-h-72 overflow-y-auto bg-white rounded-2xl shadow-floating border border-secondary-100 py-2 z-20 scrollbar-thin"
                >
                  <button
                    onClick={() => {
                      setSkillFilter('all');
                      setShowSkillDropdown(false);
                    }}
                    className={cn(
                      'w-full text-left px-4 py-2 text-sm transition-colors',
                      skillFilter === 'all'
                        ? 'bg-primary-50 text-primary-600 font-medium'
                        : 'text-secondary-600 hover:bg-secondary-50',
                    )}
                  >
                    全部技能
                  </button>
                  {allSkills.map((sk) => (
                    <button
                      key={sk}
                      onClick={() => {
                        setSkillFilter(sk);
                        setShowSkillDropdown(false);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-2 text-sm transition-colors',
                        skillFilter === sk
                          ? 'bg-primary-50 text-primary-600 font-medium'
                          : 'text-secondary-600 hover:bg-secondary-50',
                      )}
                    >
                      {sk}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            <div className="text-sm text-secondary-400 lg:ml-auto">
              找到 <span className="font-semibold text-secondary-600">{filteredStaff.length}</span> 名员工
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
      >
        {filteredStaff.map((staff, idx) => {
          const styles = getRoleStyles(staff.role);
          const loadColors = getLoadColor(staff);
          const loadPercent = staff.maxLoad > 0 ? Math.round((staff.currentLoad / staff.maxLoad) * 100) : 0;
          return (
            <motion.div
              key={staff.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.15 + idx * 0.04, type: 'spring', stiffness: 200, damping: 24 }}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className={cn(
                'bg-white rounded-3xl p-6 shadow-card border border-secondary-100/50 relative overflow-hidden group',
              )}
            >
              <div className={cn('absolute inset-0 opacity-40 bg-gradient-to-br opacity-0 group-hover:opacity-60 transition-opacity duration-500', styles.gradient)} />

              <div className="relative z-10">
                <div className="flex items-start gap-4 mb-5">
                  <div className="relative">
                    <div className={cn(
                      'w-16 h-16 rounded-2xl overflow-hidden ring-4 ring-white shadow-md group-hover:ring-primary-100 transition-all duration-300',
                    )}>
                      <img src={staff.avatar} alt={staff.name} className="w-full h-full object-cover" />
                    </div>
                    {staff.currentLoad > 0 && staff.role !== 'manager' ? (
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                        <span className="block w-2 h-2 rounded-full bg-white animate-pulse" />
                      </span>
                    ) : staff.role !== 'manager' ? (
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center">
                        <Coffee className="w-2.5 h-2.5 text-white" />
                      </span>
                    ) : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-lg text-secondary-800">{staff.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border', styles.badge)}>
                            {styles.icon}
                            {ROLE_LABEL[staff.role]}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <StarRating value={staff.satisfaction} size="sm" />
                        <div className="text-xs text-secondary-400 mt-1">{staff.ratingCount} 评价</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <div className="text-xs font-medium text-secondary-500 mb-2 flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    专业技能
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {staff.skills.map((skill, sIdx) => (
                      <span
                        key={skill}
                        className={cn(
                          'inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200',
                          sIdx < 2
                            ? cn('text-white shadow-sm', styles.accent.replace('text-', 'bg-'))
                            : 'bg-secondary-50 text-secondary-600 border border-secondary-100',
                        )}
                        style={sIdx < 2 ? { backgroundColor: sIdx === 0 ? '#FF7A45' : sIdx === 1 && staff.role === 'stylist' ? '#F43F5E' : sIdx === 1 ? '#6366F1' : undefined } : undefined}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 mb-5">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-secondary-500">当前负载</span>
                      <span className={cn('text-xs font-bold', loadColors.text)}>
                        {staff.role === 'manager' ? '管理岗位' : `${staff.currentLoad}/${staff.maxLoad} (${loadPercent}%)`}
                      </span>
                    </div>
                    <div className={cn('h-2 rounded-full overflow-hidden', loadColors.bg)}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${loadPercent}%` }}
                        transition={{ duration: 1, delay: 0.3 + idx * 0.05 }}
                        className={cn('h-full rounded-full', loadColors.bar)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 rounded-2xl bg-secondary-50">
                      <div className="text-xs text-secondary-400 mb-1">效率评分</div>
                      <div className="flex items-baseline gap-1">
                        <span className={cn('text-2xl font-display font-bold', getEfficiencyColor(staff.efficiency))}>
                          {staff.efficiency > 0 ? staff.efficiency : '-'}
                        </span>
                        {staff.efficiency > 0 && <span className="text-xs text-secondary-400">分</span>}
                      </div>
                    </div>
                    <div className="p-3 rounded-2xl bg-secondary-50">
                      <div className="text-xs text-secondary-400 mb-1">客户满意度</div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-display font-bold text-emerald-600">
                          {(staff.satisfaction / 5 * 100).toFixed(0)}
                        </span>
                        <span className="text-xs text-secondary-400">%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-secondary-100">
                  <button className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors flex items-center justify-center gap-1.5 group-hover:shadow-sm">
                    <CalendarDays className="w-3.5 h-3.5" />
                    排班
                  </button>
                  <button className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-secondary-50 text-secondary-600 hover:bg-secondary-100 transition-colors flex items-center justify-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    详情
                  </button>
                  <button className="flex-1 py-2.5 rounded-xl text-xs font-semibold border-2 border-secondary-100 text-secondary-600 hover:border-primary-200 hover:text-primary-600 hover:bg-primary-50 transition-all flex items-center justify-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5" />
                    编辑
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {filteredStaff.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white rounded-3xl p-16 text-center shadow-card border border-secondary-100/50"
        >
          <div className="w-20 h-20 mx-auto rounded-full bg-secondary-50 flex items-center justify-center mb-5">
            <Users className="w-10 h-10 text-secondary-300" />
          </div>
          <h3 className="font-semibold text-lg text-secondary-700 mb-2">没有找到匹配的员工</h3>
          <p className="text-sm text-secondary-400 mb-6">试试调整搜索条件或筛选选项</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setRoleFilter('all');
              setSkillFilter('all');
            }}
            className="btn-secondary btn-sm"
          >
            重置筛选条件
          </button>
        </motion.div>
      )}
    </div>
  );
}
