import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarRange,
  Code2,
  FileText,
  History,
  LayoutDashboard,
  Menu,
  Printer,
  RotateCcw,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  ActivityRecord,
  AuditAction,
  ClassUnit,
  ContestRecord,
  DoiDatabase,
  GlobalFilters,
  NavSection,
  PlanRecord,
  RewardDisciplineRecord,
  SchoolConfig,
  UserAccount,
} from './types/doi';
import { MONTH_TOPICS, SCHOOL_YEARS } from './data/seedData';
import {
  callAppsScriptApi,
  exportToExcelCSV,
  formatVietnamTimestamp,
  loadLocalDatabase,
  resetLocalDatabase,
  saveLocalDatabase,
} from './services/dataService';
import { PioneerEmblem } from './components/CommonUI';
import { DashboardView } from './components/DashboardView';
import { PlansView } from './components/PlansView';
import { ActivitiesView } from './components/ActivitiesView';
import { ContestsView } from './components/ContestsView';
import { ClassesView } from './components/ClassesView';
import { RewardsView } from './components/RewardsView';
import { ReportsView } from './components/ReportsView';
import { AuditLogsView } from './components/AuditLogsView';
import { SettingsAndAppsScriptView } from './components/SettingsAndAppsScriptView';

interface NavItem {
  id: NavSection;
  label: string;
  group: 'main' | 'admin';
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tổng quan Liên đội', group: 'main', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
  { id: 'plans', label: 'Kế hoạch & Chủ điểm', group: 'main', icon: <CalendarRange className="w-4 h-4 shrink-0" /> },
  { id: 'activities', label: 'Nhật ký Hoạt động', group: 'main', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
  { id: 'contests', label: 'Cuộc thi & Phong trào', group: 'main', icon: <Trophy className="w-4 h-4 shrink-0" /> },
  { id: 'classes', label: 'Sổ Chi đội & Phân hiệu', group: 'main', icon: <Users className="w-4 h-4 shrink-0" /> },
  { id: 'rewards', label: 'Khen thưởng & Quỹ Đội', group: 'main', icon: <Award className="w-4 h-4 shrink-0" /> },
  { id: 'reports', label: 'Báo cáo & In A4', group: 'admin', icon: <FileText className="w-4 h-4 shrink-0" /> },
  { id: 'audit', label: 'Nhật ký Hệ thống', group: 'admin', icon: <History className="w-4 h-4 shrink-0" /> },
  { id: 'settings', label: 'CSDL & Apps Script', group: 'admin', icon: <Code2 className="w-4 h-4 shrink-0" /> },
];

export function App() {
  const [db, setDb] = useState<DoiDatabase>(() => loadLocalDatabase());
  const [activeNav, setActiveNav] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUserId] = useState<string>('USR-01');
  const [toast, setToast] = useState<string | null>(null);

  const [filters, setFilters] = useState<GlobalFilters>({
    school_year: db.config.school_year || '2025-2026',
    campus_id: 'ALL',
    month_topic: 'ALL',
    status: 'ALL',
    search: '',
  });

  useEffect(() => {
    saveLocalDatabase(db);
  }, [db]);

  const currentUser: UserAccount = useMemo(() => {
    return db.users.find((u) => u.user_id === currentUserId) || db.users[0];
  }, [db.users, currentUserId]);

  // Enforce campus filter when switching to campus-scoped role
  const effectiveCampusFilter =
    currentUser.role === 'PHAN_HIEU' || currentUser.role === 'GVCN'
      ? currentUser.campus_id
      : filters.campus_id;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const appendAudit = (
    prev: DoiDatabase,
    action: AuditAction,
    entity: string,
    recordId: string,
    detail: string
  ): DoiDatabase => {
    const newLog = {
      log_id: `LOG-${Date.now().toString().slice(-6)}`,
      timestamp: formatVietnamTimestamp(),
      user_email: currentUser.email,
      role: currentUser.role,
      action,
      entity,
      record_id: recordId,
      detail,
    };
    return {
      ...prev,
      auditLogs: [newLog, ...prev.auditLogs],
    };
  };

  const syncToLiveAppsScript = async (
    action: string,
    payload: Record<string, unknown>
  ) => {
    if (!db.config.use_live_api || !db.config.apps_script_url) return;
    const res = await callAppsScriptApi(
      db.config.apps_script_url,
      action,
      payload,
      currentUser.email
    );
    if (!res.ok) {
      showToast(`Đã lưu cục bộ (chưa đồng bộ được Sheets: ${res.message})`);
    }
  };

  // Filtered datasets
  const matchesSearch = (text: string) => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return true;
    return text.toLowerCase().includes(q);
  };

  const filteredClasses = useMemo(() => {
    return db.classes.filter((c) => {
      if (effectiveCampusFilter !== 'ALL' && c.campus_id !== effectiveCampusFilter) return false;
      if (filters.school_year !== 'ALL' && c.school_year !== filters.school_year) return false;
      return matchesSearch(`${c.class_name} ${c.gvcn} ${c.bch_leader} ${c.type} ${c.title_status}`);
    });
  }, [db.classes, effectiveCampusFilter, filters.school_year, filters.search]);

  const filteredPlans = useMemo(() => {
    return db.plans.filter((p) => {
      if (effectiveCampusFilter !== 'ALL' && p.campus_id !== effectiveCampusFilter) return false;
      if (filters.school_year !== 'ALL' && p.school_year !== filters.school_year) return false;
      if (filters.month_topic !== 'ALL' && p.month_topic !== filters.month_topic) return false;
      if (filters.status !== 'ALL' && p.status !== filters.status) return false;
      return matchesSearch(`${p.doc_number} ${p.plan_id} ${p.title} ${p.owner} ${p.month_topic} ${p.notes}`);
    });
  }, [db.plans, effectiveCampusFilter, filters]);

  const filteredActivities = useMemo(() => {
    return db.activities.filter((a) => {
      if (effectiveCampusFilter !== 'ALL' && a.campus_id !== effectiveCampusFilter) return false;
      if (filters.school_year !== 'ALL' && a.school_year !== filters.school_year) return false;
      if (filters.month_topic !== 'ALL' && a.month_topic !== filters.month_topic) return false;
      if (filters.status !== 'ALL' && a.status !== filters.status) return false;
      return matchesSearch(`${a.act_id} ${a.title} ${a.summary} ${a.category} ${a.month_topic}`);
    });
  }, [db.activities, effectiveCampusFilter, filters]);

  const filteredContests = useMemo(() => {
    return db.contests.filter((c) => {
      if (effectiveCampusFilter !== 'ALL' && c.campus_id !== effectiveCampusFilter) return false;
      if (filters.school_year !== 'ALL' && c.school_year !== filters.school_year) return false;
      if (filters.status !== 'ALL' && c.status !== filters.status) return false;
      return matchesSearch(`${c.contest_id} ${c.name} ${c.movement_group} ${c.unit_label}`);
    });
  }, [db.contests, effectiveCampusFilter, filters]);

  const filteredRewards = useMemo(() => {
    return db.rewards.filter((r) => {
      if (effectiveCampusFilter !== 'ALL' && r.campus_id !== effectiveCampusFilter) return false;
      if (filters.school_year !== 'ALL' && r.school_year !== filters.school_year) return false;
      if (filters.status !== 'ALL' && r.status !== filters.status) return false;
      return matchesSearch(`${r.record_id} ${r.student_name} ${r.reason} ${r.decision_ref} ${r.type}`);
    });
  }, [db.rewards, effectiveCampusFilter, filters]);

  const filteredAuditLogs = useMemo(() => {
    return db.auditLogs.filter((l) =>
      matchesSearch(`${l.log_id} ${l.user_email} ${l.role} ${l.entity} ${l.record_id} ${l.detail}`)
    );
  }, [db.auditLogs, filters.search]);

  // Handlers
  const handleSavePlan = (plan: PlanRecord, isNew: boolean) => {
    setDb((prev) => {
      const plans = isNew
        ? [plan, ...prev.plans]
        : prev.plans.map((p) => (p.plan_id === plan.plan_id ? plan : p));
      return appendAudit(
        { ...prev, plans },
        isNew ? 'CREATE' : 'UPDATE',
        'PLANS',
        plan.plan_id,
        `${isNew ? 'Thêm mới' : 'Cập nhật'} kế hoạch ${plan.doc_number}: ${plan.title}`
      );
    });
    syncToLiveAppsScript('upsertRecord', { sheetName: 'PLANS', record: plan });
    showToast(isNew ? `Đã thêm kế hoạch ${plan.doc_number}` : `Đã cập nhật kế hoạch ${plan.doc_number}`);
  };

  const handleDeletePlan = (plan: PlanRecord) => {
    setDb((prev) =>
      appendAudit(
        { ...prev, plans: prev.plans.filter((p) => p.plan_id !== plan.plan_id) },
        'DELETE',
        'PLANS',
        plan.plan_id,
        `Xóa kế hoạch ${plan.doc_number}: ${plan.title}`
      )
    );
    syncToLiveAppsScript('deleteRecord', { sheetName: 'PLANS', recordId: plan.plan_id });
    showToast(`Đã xóa kế hoạch ${plan.doc_number}`);
  };

  const handleApprovePlan = (plan: PlanRecord) => {
    const updated: PlanRecord = { ...plan, status: 'Đã duyệt' };
    setDb((prev) =>
      appendAudit(
        { ...prev, plans: prev.plans.map((p) => (p.plan_id === plan.plan_id ? updated : p)) },
        'APPROVE',
        'PLANS',
        plan.plan_id,
        `Phê duyệt & khóa sổ kế hoạch ${plan.doc_number}: ${plan.title}`
      )
    );
    syncToLiveAppsScript('upsertRecord', { sheetName: 'PLANS', record: updated });
    showToast(`Đã phê duyệt kế hoạch ${plan.doc_number}`);
  };

  const handleSaveActivity = (record: ActivityRecord, isNew: boolean) => {
    setDb((prev) => {
      const activities = isNew
        ? [record, ...prev.activities]
        : prev.activities.map((a) => (a.act_id === record.act_id ? record : a));
      return appendAudit(
        { ...prev, activities },
        isNew ? 'CREATE' : 'UPDATE',
        'ACTIVITIES',
        record.act_id,
        `${isNew ? 'Ghi nhận' : 'Cập nhật'} hoạt động (${record.category}): ${record.title}`
      );
    });
    syncToLiveAppsScript('upsertRecord', { sheetName: 'ACTIVITIES', record });
    showToast(isNew ? 'Đã lưu nhật ký hoạt động mới' : 'Đã cập nhật nhật ký hoạt động');
  };

  const handleDeleteActivity = (record: ActivityRecord) => {
    setDb((prev) =>
      appendAudit(
        { ...prev, activities: prev.activities.filter((a) => a.act_id !== record.act_id) },
        'DELETE',
        'ACTIVITIES',
        record.act_id,
        `Xóa nhật ký hoạt động: ${record.title}`
      )
    );
    syncToLiveAppsScript('deleteRecord', { sheetName: 'ACTIVITIES', recordId: record.act_id });
    showToast('Đã xóa bản ghi nhật ký hoạt động');
  };

  const handleApproveActivity = (record: ActivityRecord) => {
    const updated: ActivityRecord = { ...record, status: 'Đã duyệt' };
    setDb((prev) =>
      appendAudit(
        { ...prev, activities: prev.activities.map((a) => (a.act_id === record.act_id ? updated : a)) },
        'APPROVE',
        'ACTIVITIES',
        record.act_id,
        `Phê duyệt nhật ký hoạt động: ${record.title}`
      )
    );
    syncToLiveAppsScript('upsertRecord', { sheetName: 'ACTIVITIES', record: updated });
    showToast('Đã phê duyệt nhật ký hoạt động');
  };

  const handleSaveContest = (record: ContestRecord, isNew: boolean) => {
    setDb((prev) => {
      const contests = isNew
        ? [record, ...prev.contests]
        : prev.contests.map((c) => (c.contest_id === record.contest_id ? record : c));
      return appendAudit(
        { ...prev, contests },
        isNew ? 'CREATE' : 'UPDATE',
        'CONTESTS',
        record.contest_id,
        `${isNew ? 'Tạo' : 'Cập nhật'} ${record.movement_group}: ${record.submitted_count}/${record.target_count} ${record.unit_label}`
      );
    });
    syncToLiveAppsScript('upsertRecord', { sheetName: 'CONTESTS', record });
    showToast(isNew ? 'Đã thêm chỉ tiêu cuộc thi' : 'Đã cập nhật tiến độ nộp bài');
  };

  const handleDeleteContest = (record: ContestRecord) => {
    setDb((prev) =>
      appendAudit(
        { ...prev, contests: prev.contests.filter((c) => c.contest_id !== record.contest_id) },
        'DELETE',
        'CONTESTS',
        record.contest_id,
        `Xóa cuộc thi: ${record.name}`
      )
    );
    syncToLiveAppsScript('deleteRecord', { sheetName: 'CONTESTS', recordId: record.contest_id });
    showToast('Đã xóa chỉ tiêu cuộc thi');
  };

  const handleApproveContest = (record: ContestRecord) => {
    const updated: ContestRecord = { ...record, status: 'Đã duyệt' };
    setDb((prev) =>
      appendAudit(
        { ...prev, contests: prev.contests.map((c) => (c.contest_id === record.contest_id ? updated : c)) },
        'APPROVE',
        'CONTESTS',
        record.contest_id,
        `Phê duyệt kết quả ${record.name}`
      )
    );
    syncToLiveAppsScript('upsertRecord', { sheetName: 'CONTESTS', record: updated });
    showToast('Đã phê duyệt kết quả cuộc thi');
  };

  const handleSaveClass = (cls: ClassUnit, isNew: boolean) => {
    setDb((prev) => {
      const classes = isNew
        ? [...prev.classes, cls]
        : prev.classes.map((c) => (c.class_id === cls.class_id ? cls : c));
      return appendAudit(
        { ...prev, classes },
        isNew ? 'CREATE' : 'UPDATE',
        'CLASSES',
        cls.class_id,
        `${isNew ? 'Thêm' : 'Cập nhật'} lớp ${cls.class_name} (${cls.student_count} HS, ${cls.doi_vien_count} Đội viên)`
      );
    });
    syncToLiveAppsScript('upsertRecord', { sheetName: 'CLASSES', record: cls });
    showToast(`Đã lưu thông tin lớp ${cls.class_name}`);
  };

  const handleSaveReward = (record: RewardDisciplineRecord, isNew: boolean) => {
    setDb((prev) => {
      const rewards = isNew
        ? [record, ...prev.rewards]
        : prev.rewards.map((r) => (r.record_id === record.record_id ? record : r));
      return appendAudit(
        { ...prev, rewards },
        isNew ? 'CREATE' : 'UPDATE',
        'REWARDS_DISCIPLINE',
        record.record_id,
        `${isNew ? 'Ghi nhận' : 'Cập nhật'} ${record.type} cho ${record.student_name} (${record.decision_ref})`
      );
    });
    syncToLiveAppsScript('upsertRecord', { sheetName: 'REWARDS_DISCIPLINE', record });
    showToast(`Đã lưu hồ sơ ${record.decision_ref}`);
  };

  const handleDeleteReward = (record: RewardDisciplineRecord) => {
    setDb((prev) =>
      appendAudit(
        { ...prev, rewards: prev.rewards.filter((r) => r.record_id !== record.record_id) },
        'DELETE',
        'REWARDS_DISCIPLINE',
        record.record_id,
        `Xóa hồ sơ ${record.decision_ref} (${record.student_name})`
      )
    );
    syncToLiveAppsScript('deleteRecord', { sheetName: 'REWARDS_DISCIPLINE', recordId: record.record_id });
    showToast(`Đã xóa hồ sơ ${record.decision_ref}`);
  };

  const handleApproveReward = (record: RewardDisciplineRecord) => {
    const updated: RewardDisciplineRecord = { ...record, status: 'Đã duyệt' };
    setDb((prev) =>
      appendAudit(
        { ...prev, rewards: prev.rewards.map((r) => (r.record_id === record.record_id ? updated : r)) },
        'APPROVE',
        'REWARDS_DISCIPLINE',
        record.record_id,
        `Phê duyệt ${record.type} cho ${record.student_name} (${record.decision_ref})`
      )
    );
    syncToLiveAppsScript('upsertRecord', { sheetName: 'REWARDS_DISCIPLINE', record: updated });
    showToast(`Đã phê duyệt ${record.decision_ref}`);
  };

  const handleSaveConfig = (nextConfig: SchoolConfig) => {
    setDb((prev) =>
      appendAudit(
        { ...prev, config: nextConfig },
        'CONFIG',
        'CONFIG',
        'SCHOOL_CONFIG',
        `Cập nhật cấu hình Liên đội (${nextConfig.lien_doi_name}, năm học ${nextConfig.school_year})`
      )
    );
    showToast('Đã lưu cấu hình Liên đội');
  };

  const handleResetDatabase = () => {
    const fresh = resetLocalDatabase();
    setDb(fresh);
    showToast('Đã khôi phục bộ dữ liệu mẫu chuẩn 71 lớp / 1.894 học sinh');
  };

  const handleLogExport = (detail: string) => {
    setDb((prev) => appendAudit(prev, 'EXPORT', 'REPORTS', 'EXPORT', detail));
    showToast('Đã xuất tệp thành công');
  };

  const handleDashboardExportCSV = () => {
    exportToExcelCSV(
      `TongQuan_LienDoi_${filters.school_year}`,
      ['Mã điểm trường', 'Tên điểm trường', 'Phụ trách', 'Số lớp', 'Sĩ số HS', 'Đội viên'],
      db.campuses.map((cp) => {
        const list = filteredClasses.filter((c) => c.campus_id === cp.campus_id);
        return [
          cp.campus_id,
          cp.campus_name,
          cp.leader_name,
          list.length,
          list.reduce((s, c) => s + c.student_count, 0),
          list.reduce((s, c) => s + c.doi_vien_count, 0),
        ];
      })
    );
    handleLogExport('Xuất Excel tổng hợp quy mô 5 điểm trường từ Dashboard.');
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeNav) || NAV_ITEMS[0];
  const showGlobalFilterBar = activeNav !== 'settings' && activeNav !== 'reports';
  const hasActiveFilters =
    filters.campus_id !== 'ALL' ||
    filters.month_topic !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.search.trim() !== '';

  const resetFilters = () => {
    setFilters({
      school_year: db.config.school_year || '2025-2026',
      campus_id: 'ALL',
      month_topic: 'ALL',
      status: 'ALL',
      search: '',
    });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand Lockup */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-3">
        <PioneerEmblem className="w-9 h-9 shrink-0" />
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 leading-tight truncate">
            Sổ Công Tác Đội
          </div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {db.config.school_name}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <div>
          <div className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400">
            Nghiệp vụ Công tác Đội
          </div>
          <div className="space-y-0.5">
            {NAV_ITEMS.filter((i) => i.group === 'main').map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-red-50 text-[#C81E1E] font-semibold'
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400">
            Báo cáo & Hệ thống
          </div>
          <div className="space-y-0.5">
            {NAV_ITEMS.filter((i) => i.group === 'admin').map((item) => {
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-red-50 text-[#C81E1E] font-semibold'
                      : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 font-medium'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden flex bg-slate-50 text-slate-900 print:h-auto print:overflow-visible">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col w-64 shrink-0 bg-white border-r border-slate-200 h-full overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-white shadow-xl flex flex-col">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3.5 right-3 p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden print:h-auto print:overflow-visible">
        {/* Clean Contextual Top Bar (Breadcrumb + 1 Primary Action) */}
        <header className="no-print shrink-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg shrink-0"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 whitespace-nowrap hidden sm:inline">
                {db.config.lien_doi_name}
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-medium text-slate-700 truncate">{activeNavMeta.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveNav('reports')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              In báo cáo A4
            </button>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 print:overflow-visible">
          <div className="max-w-[1360px] w-full mx-auto space-y-5">
          {/* Global Filter Bar */}
          {showGlobalFilterBar && (
            <section
              aria-label="Bộ lọc toàn cục"
              className="no-print bg-white border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center gap-3"
            >
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  placeholder="Tìm kiếm kế hoạch, hoạt động, lớp, GVCN, số quyết định..."
                  className="w-full h-9 pl-9 pr-3 text-xs leading-normal bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#C81E1E]"
                />
              </div>

              <select
                aria-label="Chọn năm học"
                value={filters.school_year}
                onChange={(e) => setFilters({ ...filters, school_year: e.target.value })}
                className="h-9 px-3 text-xs leading-normal font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C81E1E]"
              >
                {SCHOOL_YEARS.map((y) => (
                  <option key={y} value={y}>
                    Năm học {y}
                  </option>
                ))}
              </select>

              <select
                aria-label="Chọn Điểm chính hoặc Phân hiệu"
                value={effectiveCampusFilter}
                disabled={currentUser.role === 'PHAN_HIEU' || currentUser.role === 'GVCN'}
                onChange={(e) => setFilters({ ...filters, campus_id: e.target.value })}
                className="h-9 px-3 text-xs leading-normal font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C81E1E] disabled:bg-slate-50 disabled:text-slate-500"
              >
                <option value="ALL">Tất cả 5 điểm trường</option>
                {db.campuses.map((c) => (
                  <option key={c.campus_id} value={c.campus_id}>
                    {c.short_name}
                  </option>
                ))}
              </select>

              {(activeNav === 'plans' || activeNav === 'activities' || activeNav === 'dashboard') && (
                <select
                  aria-label="Lọc theo chủ điểm tháng"
                  value={filters.month_topic}
                  onChange={(e) => setFilters({ ...filters, month_topic: e.target.value })}
                  className="h-9 px-3 text-xs leading-normal font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C81E1E] max-w-[200px]"
                >
                  <option value="ALL">Tất cả chủ điểm</option>
                  {MONTH_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              )}

              {(activeNav === 'plans' || activeNav === 'activities' || activeNav === 'contests' || activeNav === 'rewards') && (
                <select
                  aria-label="Lọc theo trạng thái"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="h-9 px-3 text-xs leading-normal font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C81E1E]"
                >
                  <option value="ALL">Mọi trạng thái</option>
                  <option value="Nháp">Nháp</option>
                  <option value="Trình duyệt">Trình duyệt</option>
                  <option value="Đã duyệt">Đã duyệt</option>
                  <option value="Đã nộp">Đã nộp</option>
                </select>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đặt lại
                </button>
              )}
            </section>
          )}

          {/* Active Module View */}
          {activeNav === 'dashboard' && (
            <DashboardView
              campuses={db.campuses}
              classes={filteredClasses}
              plans={filteredPlans}
              activities={filteredActivities}
              contests={filteredContests}
              rewards={filteredRewards}
              schoolYear={filters.school_year}
              onNavigate={setActiveNav}
              onExportSummaryCSV={handleDashboardExportCSV}
            />
          )}

          {activeNav === 'plans' && (
            <PlansView
              plans={filteredPlans}
              allPlans={db.plans}
              campuses={db.campuses}
              currentUser={currentUser}
              defaultSchoolYear={filters.school_year}
              onSavePlan={handleSavePlan}
              onDeletePlan={handleDeletePlan}
              onApprovePlan={handleApprovePlan}
              onLogExport={handleLogExport}
            />
          )}

          {activeNav === 'activities' && (
            <ActivitiesView
              activities={filteredActivities}
              allActivities={db.activities}
              campuses={db.campuses}
              currentUser={currentUser}
              defaultSchoolYear={filters.school_year}
              onSaveActivity={handleSaveActivity}
              onDeleteActivity={handleDeleteActivity}
              onApproveActivity={handleApproveActivity}
              onLogExport={handleLogExport}
            />
          )}

          {activeNav === 'contests' && (
            <ContestsView
              contests={filteredContests}
              allContests={db.contests}
              campuses={db.campuses}
              classes={db.classes}
              currentUser={currentUser}
              defaultSchoolYear={filters.school_year}
              onSaveContest={handleSaveContest}
              onDeleteContest={handleDeleteContest}
              onApproveContest={handleApproveContest}
              onLogExport={handleLogExport}
            />
          )}

          {activeNav === 'classes' && (
            <ClassesView
              classes={filteredClasses}
              allClasses={db.classes}
              campuses={db.campuses}
              currentUser={currentUser}
              defaultSchoolYear={filters.school_year}
              onSaveClass={handleSaveClass}
              onLogExport={handleLogExport}
            />
          )}

          {activeNav === 'rewards' && (
            <RewardsView
              rewards={filteredRewards}
              allRewards={db.rewards}
              campuses={db.campuses}
              classes={db.classes}
              currentUser={currentUser}
              defaultSchoolYear={filters.school_year}
              onSaveReward={handleSaveReward}
              onDeleteReward={handleDeleteReward}
              onApproveReward={handleApproveReward}
              onLogExport={handleLogExport}
            />
          )}

          {activeNav === 'reports' && (
            <ReportsView
              config={db.config}
              campuses={db.campuses}
              classes={filteredClasses}
              plans={filteredPlans}
              activities={filteredActivities}
              contests={filteredContests}
              rewards={filteredRewards}
              selectedCampusId={effectiveCampusFilter}
              onLogExport={handleLogExport}
            />
          )}

          {activeNav === 'audit' && (
            <AuditLogsView logs={filteredAuditLogs} onLogExport={handleLogExport} />
          )}

          {activeNav === 'settings' && (
            <SettingsAndAppsScriptView
              config={db.config}
              currentUser={currentUser}
              onSaveConfig={handleSaveConfig}
              onResetDatabase={handleResetDatabase}
            />
          )}
          </div>
        </main>
      </div>

      {/* Transient Toast Notice */}
      {toast && (
        <div
          role="status"
          className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-lg max-w-sm"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
