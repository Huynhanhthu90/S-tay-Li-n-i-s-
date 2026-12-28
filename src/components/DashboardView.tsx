import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, ExternalLink, FileSpreadsheet, Printer } from 'lucide-react';
import {
  ActivityRecord,
  Campus,
  ClassUnit,
  ContestRecord,
  NavSection,
  PlanRecord,
  RewardDisciplineRecord,
} from '../types/doi';
import { formatDateVN } from '../services/dataService';
import { StatusText } from './CommonUI';

interface DashboardViewProps {
  campuses: Campus[];
  classes: ClassUnit[];
  plans: PlanRecord[];
  activities: ActivityRecord[];
  contests: ContestRecord[];
  rewards: RewardDisciplineRecord[];
  schoolYear: string;
  onNavigate: (section: NavSection) => void;
  onExportSummaryCSV: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  campuses,
  classes,
  plans,
  activities,
  contests,
  rewards,
  schoolYear,
  onNavigate,
  onExportSummaryCSV,
}) => {
  const stats = useMemo(() => {
    const totalClasses = classes.length;
    const totalStudents = classes.reduce((s, c) => s + c.student_count, 0);
    const totalDoiVien = classes.reduce((s, c) => s + c.doi_vien_count, 0);
    const totalNhiDong = classes.reduce((s, c) => s + c.nhi_dong_count, 0);
    const chiDoiCount = classes.filter((c) => c.type === 'Chi đội').length;
    const saoCount = classes.filter((c) => c.type === 'Sao Nhi đồng').length;

    const approvedPlans = plans.filter((p) => p.status === 'Đã duyệt' || p.status === 'Đã nộp').length;
    const pendingPlans = plans.filter((p) => p.status === 'Trình duyệt').length;

    const shdcCount = activities.filter((a) => a.category === 'SHDC').length;
    const ptmnCount = activities.filter((a) => a.category === 'Phát thanh').length;

    const totalTarget = contests.reduce((s, c) => s + c.target_count, 0);
    const totalSubmitted = contests.reduce((s, c) => s + c.submitted_count, 0);
    const contestRate = totalTarget > 0 ? Math.round((totalSubmitted / totalTarget) * 1000) / 10 : 0;

    const totalFundVnd = rewards
      .filter((r) => r.type === 'Hỗ trợ Quỹ Đội' || r.type === 'Khen thưởng')
      .reduce((s, r) => s + r.amount_vnd, 0);

    return {
      totalClasses,
      totalStudents,
      totalDoiVien,
      totalNhiDong,
      chiDoiCount,
      saoCount,
      approvedPlans,
      pendingPlans,
      shdcCount,
      ptmnCount,
      contestRate,
      totalSubmitted,
      totalTarget,
      totalFundVnd,
    };
  }, [classes, plans, activities, contests, rewards]);

  const campusSummary = useMemo(() => {
    return campuses.map((cp) => {
      const cpClasses = classes.filter((c) => c.campus_id === cp.campus_id);
      const cpPlans = plans.filter((p) => p.campus_id === cp.campus_id);
      const cpActs = activities.filter((a) => a.campus_id === cp.campus_id);
      const cpContests = contests.filter((c) => c.campus_id === cp.campus_id);

      const target = cpContests.reduce((s, c) => s + c.target_count, 0);
      const submitted = cpContests.reduce((s, c) => s + c.submitted_count, 0);
      const rate = target > 0 ? Math.round((submitted / target) * 1000) / 10 : 0;
      const planAvg =
        cpPlans.length > 0
          ? Math.round(cpPlans.reduce((s, p) => s + p.progress_pct, 0) / cpPlans.length)
          : 0;

      return {
        campus_id: cp.campus_id,
        short_name: cp.short_name,
        campus_name: cp.campus_name,
        leader_name: cp.leader_name,
        classes_count: cpClasses.length,
        students_count: cpClasses.reduce((s, c) => s + c.student_count, 0),
        doi_vien_count: cpClasses.reduce((s, c) => s + c.doi_vien_count, 0),
        plans_count: cpPlans.length,
        plan_progress: planAvg,
        activities_count: cpActs.length,
        contest_rate: rate,
      };
    });
  }, [campuses, classes, plans, activities, contests]);

  const categoryBreakdown = useMemo(() => {
    const groups: Array<{ name: string; count: number; color: string }> = [
      { name: 'SHDC', count: activities.filter((a) => a.category === 'SHDC').length, color: '#C81E1E' },
      { name: 'Phát thanh', count: activities.filter((a) => a.category === 'Phát thanh').length, color: '#B45309' },
      { name: 'Phong trào', count: activities.filter((a) => a.category === 'Phong trào').length, color: '#15803D' },
      { name: 'Cuộc thi', count: activities.filter((a) => a.category === 'Cuộc thi').length, color: '#0369A1' },
    ];
    return groups;
  }, [activities]);

  const recentActivities = useMemo(() => {
    return [...activities].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  }, [activities]);

  const campusNameMap = useMemo(() => {
    const m: Record<string, string> = {};
    campuses.forEach((c) => {
      m[c.campus_id] = c.short_name;
    });
    return m;
  }, [campuses]);

  return (
    <div className="space-y-6">
      {/* KPI Strip — 4 crisp single-elevation blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Quy mô Liên đội ({schoolYear})</div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {stats.totalStudents.toLocaleString('vi-VN')}
            </span>
            <span className="text-sm text-slate-500">
              {stats.totalStudents === 1894 ? 'học sinh - 903 học sinh nữ' : 'học sinh'}
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            <span>{stats.totalClasses} lớp</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>{stats.chiDoiCount} chi đội</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>{stats.saoCount} sao nhi đồng</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Kế hoạch & Chủ điểm tháng</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-700 tabular-nums">
              {stats.approvedPlans}/{plans.length}
            </span>
            <span className="text-sm text-slate-500">đã duyệt / nộp</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            <span className="text-amber-700 font-medium">{stats.pendingPlans} chờ duyệt</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>{stats.totalDoiVien.toLocaleString('vi-VN')} Đội viên</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Nhật ký Hoạt động Đội</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">{activities.length}</span>
            <span className="text-sm text-slate-500">buổi / sự kiện</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            <span>{stats.shdcCount} SHDC</span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>{stats.ptmnCount} Phát thanh Măng non</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Tiến độ Cuộc thi & Phong trào</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#C81E1E] tabular-nums">{stats.contestRate}%</span>
            <span className="text-sm text-slate-500">so với chỉ tiêu</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 tabular-nums">
            <span>
              {stats.totalSubmitted.toLocaleString('vi-VN')}/{stats.totalTarget.toLocaleString('vi-VN')} sản phẩm
            </span>
            <span className="mx-1.5 text-slate-300">·</span>
            <span>Quỹ Đội: {(stats.totalFundVnd / 1000).toLocaleString('vi-VN')}k</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Tiến độ triển khai theo Điểm chính & Các Phân hiệu
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                So sánh tỷ lệ nộp bài cuộc thi (%) và tiến độ kế hoạch (%) giữa 5 điểm trường
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#C81E1E] inline-block" />
                Nộp bài cuộc thi (%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#15803D] inline-block" />
                Tiến độ kế hoạch (%)
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campusSummary} margin={{ top: 8, right: 12, left: -12, bottom: 0 }} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="short_name"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                    boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                  }}
                />
                <Bar
                  dataKey="contest_rate"
                  name="Tỷ lệ nộp bài cuộc thi (%)"
                  fill="#C81E1E"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="plan_progress"
                  name="Tiến độ kế hoạch (%)"
                  fill="#15803D"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Phân bổ mảng hoạt động Đội</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Số lượng bản ghi nhật ký theo nhóm nghiệp vụ năm học {schoolYear}
            </p>
            <div className="h-44 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryBreakdown} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={78}
                    tick={{ fill: '#334155', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 8,
                      border: '1px solid #E2E8F0',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" name="Số hoạt động" radius={[0, 4, 4, 0]} maxBarSize={22}>
                    {categoryBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Xuất Báo cáo A4
            </button>
            <button
              type="button"
              onClick={onExportSummaryCSV}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* Campus Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tổng hợp quy mô & tiến độ 5 Điểm trường
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Số liệu đối chiếu trực tiếp từ sổ Chi đội / Sao Nhi đồng và tiến độ phong trào
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('classes')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C81E1E] hover:text-[#9B1C1C] whitespace-nowrap"
          >
            Xem chi tiết 71 lớp
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Điểm trường / Phân hiệu</th>
                <th className="py-3 px-4">Phụ trách công tác Đội</th>
                <th className="py-3 px-4 text-right">Số lớp</th>
                <th className="py-3 px-4 text-right">Sĩ số HS</th>
                <th className="py-3 px-4 text-right">Đội viên</th>
                <th className="py-3 px-4 text-right">Hoạt động</th>
                <th className="py-3 px-6 text-right">Cuộc thi đạt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {campusSummary.map((row) => (
                <tr key={row.campus_id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-6">
                    <div className="font-medium text-slate-900">{row.campus_name}</div>
                    <div className="text-xs text-slate-500 font-mono">{row.campus_id}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{row.leader_name}</td>
                  <td className="py-3 px-4 text-right font-medium text-slate-900 tabular-nums">
                    {row.classes_count}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-900 tabular-nums">
                    {row.students_count.toLocaleString('vi-VN')}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                    {row.doi_vien_count.toLocaleString('vi-VN')}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                    {row.activities_count}
                  </td>
                  <td className="py-3 px-6 text-right tabular-nums">
                    <span
                      className={`font-semibold ${
                        row.contest_rate >= 85
                          ? 'text-emerald-700'
                          : row.contest_rate >= 60
                            ? 'text-amber-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {row.contest_rate > 0 ? `${row.contest_rate}%` : '—'}
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-semibold text-slate-900 border-t border-slate-200">
                <td className="py-3 px-6">Tổng toàn Liên đội</td>
                <td className="py-3 px-4 text-xs text-slate-500 font-normal">5 điểm trường</td>
                <td className="py-3 px-4 text-right tabular-nums">{stats.totalClasses}</td>
                <td className="py-3 px-4 text-right tabular-nums">
                  {stats.totalStudents.toLocaleString('vi-VN')}
                </td>
                <td className="py-3 px-4 text-right tabular-nums">
                  {stats.totalDoiVien.toLocaleString('vi-VN')}
                </td>
                <td className="py-3 px-4 text-right tabular-nums">{activities.length}</td>
                <td className="py-3 px-6 text-right text-[#C81E1E] tabular-nums">{stats.contestRate}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Activities Feed */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Nhật ký Sinh hoạt dưới cờ & Hoạt động gần đây
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('activities')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#C81E1E] hover:text-[#9B1C1C] whitespace-nowrap"
          >
            Mở Nhật ký hoạt động
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {recentActivities.map((act) => (
            <div key={act.act_id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-slate-900">{act.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">{act.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{campusNameMap[act.campus_id] || act.campus_id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatDateVN(act.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{act.participants.toLocaleString('vi-VN')} HS tham gia</span>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <StatusText status={act.status} showLock />
                {act.evidence_url && (
                  <a
                    href={act.evidence_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#C81E1E] whitespace-nowrap"
                  >
                    Minh chứng
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
