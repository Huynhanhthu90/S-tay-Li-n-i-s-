import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Campus,
  PlanRecord,
  RecordStatus,
  UserAccount,
} from '../types/doi';
import { MONTH_TOPICS, SCHOOL_YEARS } from '../data/seedData';
import {
  canApproveRecord,
  canCreateInCampus,
  canDeleteRecord,
  canEditRecord,
  exportToExcelCSV,
  formatDateVN,
  generateNextId,
  isValidDriveOrHttpUrl,
} from '../services/dataService';
import { ConfirmModal, EmptyState, ModalShell, StatusText } from './CommonUI';

interface PlansViewProps {
  plans: PlanRecord[];
  allPlans: PlanRecord[];
  campuses: Campus[];
  currentUser: UserAccount;
  defaultSchoolYear: string;
  onSavePlan: (plan: PlanRecord, isNew: boolean) => void;
  onDeletePlan: (plan: PlanRecord) => void;
  onApprovePlan: (plan: PlanRecord) => void;
  onLogExport: (detail: string) => void;
}

export const PlansView: React.FC<PlansViewProps> = ({
  plans,
  allPlans,
  campuses,
  currentUser,
  defaultSchoolYear,
  onSavePlan,
  onDeletePlan,
  onApprovePlan,
  onLogExport,
}) => {
  const [editingPlan, setEditingPlan] = useState<PlanRecord | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [viewingPlan, setViewingPlan] = useState<PlanRecord | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'approve';
    plan: PlanRecord;
  } | null>(null);

  const campusLabel = (id: string) => campuses.find((c) => c.campus_id === id)?.short_name || id;

  const allowedCampuses = campuses.filter((c) => canCreateInCampus(currentUser, c.campus_id));

  const openCreateModal = () => {
    const defaultCampus = allowedCampuses[0]?.campus_id || 'DC';
    const nextId = generateNextId('KH', allPlans.map((p) => p.plan_id));
    const nextDocNum = `${String(allPlans.length + 1).padStart(2, '0')}/KH-LĐ${defaultCampus !== 'DC' ? `-${defaultCampus}` : ''}`;
    setEditingPlan({
      plan_id: nextId,
      school_year: defaultSchoolYear,
      campus_id: defaultCampus,
      month_topic: MONTH_TOPICS[0],
      doc_number: nextDocNum,
      title: '',
      start_date: new Date().toISOString().slice(0, 10),
      end_date: new Date().toISOString().slice(0, 10),
      owner: currentUser.full_name,
      status: 'Nháp',
      progress_pct: 0,
      drive_link: '',
      notes: '',
    });
    setIsNewMode(true);
    setIsDirty(false);
    setFormError('');
  };

  const openEditModal = (plan: PlanRecord) => {
    setEditingPlan({ ...plan });
    setIsNewMode(false);
    setIsDirty(false);
    setFormError('');
  };

  const handleFieldChange = <K extends keyof PlanRecord>(key: K, value: PlanRecord[K]) => {
    if (!editingPlan) return;
    setEditingPlan({ ...editingPlan, [key]: value });
    setIsDirty(true);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    if (!editingPlan.title.trim()) {
      setFormError('Vui lòng nhập tên kế hoạch.');
      return;
    }
    if (!editingPlan.doc_number.trim()) {
      setFormError('Vui lòng nhập số hiệu văn bản (ví dụ: 12/KH-LĐ).');
      return;
    }
    if (editingPlan.end_date < editingPlan.start_date) {
      setFormError('Ngày kết thúc không được nhỏ hơn ngày bắt đầu.');
      return;
    }
    if (!isValidDriveOrHttpUrl(editingPlan.drive_link)) {
      setFormError('Đường dẫn minh chứng Google Drive phải bắt đầu bằng https:// hoặc http://.');
      return;
    }
    onSavePlan(editingPlan, isNewMode);
    setEditingPlan(null);
    setIsDirty(false);
  };

  const handleExport = () => {
    exportToExcelCSV(
      `KeHoach_CongTacDoi_${defaultSchoolYear}`,
      ['Mã hồ sơ', 'Năm học', 'Điểm trường', 'Chủ điểm', 'Số hiệu VB', 'Tên kế hoạch', 'Bắt đầu', 'Kết thúc', 'Phụ trách', 'Tiến độ (%)', 'Trạng thái', 'Link Drive'],
      plans.map((p) => [
        p.plan_id,
        p.school_year,
        campusLabel(p.campus_id),
        p.month_topic,
        p.doc_number,
        p.title,
        formatDateVN(p.start_date),
        formatDateVN(p.end_date),
        p.owner,
        p.progress_pct,
        p.status,
        p.drive_link,
      ])
    );
    onLogExport(`Xuất Excel danh sách ${plans.length} kế hoạch công tác Đội.`);
  };

  const availableStatuses: RecordStatus[] = canApproveRecord(currentUser)
    ? ['Nháp', 'Trình duyệt', 'Đã duyệt', 'Đã nộp']
    : ['Nháp', 'Trình duyệt'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Kế hoạch năm học & Chủ điểm tháng</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi tiến độ triển khai kế hoạch từ Điểm chính tới 4 Phân hiệu · {plans.length} hồ sơ hiển thị
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            Xuất Excel
          </button>
          {allowedCampuses.length > 0 && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Thêm kế hoạch
            </button>
          )}
        </div>
      </div>

      {plans.length === 0 ? (
        <EmptyState
          title="Chưa có kế hoạch phù hợp bộ lọc"
          description="Thử thay đổi bộ lọc điểm trường, chủ điểm hoặc thêm mới kế hoạch công tác Đội cho năm học này."
          actionLabel={allowedCampuses.length > 0 ? 'Thêm kế hoạch mới' : undefined}
          onAction={allowedCampuses.length > 0 ? openCreateModal : undefined}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Số hiệu / Mã</th>
                  <th className="py-3 px-4">Tên kế hoạch & Chủ điểm</th>
                  <th className="py-3 px-4">Điểm trường</th>
                  <th className="py-3 px-4">Thời gian</th>
                  <th className="py-3 px-4 text-right">Tiến độ</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {plans.map((plan) => {
                  const editable = canEditRecord(currentUser, plan.campus_id, plan.status);
                  const deletable = canDeleteRecord(currentUser, plan.campus_id, plan.status);
                  const approvable =
                    canApproveRecord(currentUser) &&
                    (plan.status === 'Nháp' || plan.status === 'Trình duyệt');

                  return (
                    <tr key={plan.plan_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-slate-800">{plan.doc_number}</div>
                        <div className="font-mono text-[11px] text-slate-400 mt-0.5">{plan.plan_id}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-md">
                        <div className="font-medium text-slate-900 leading-snug">{plan.title}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          <span>{plan.month_topic}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span>Phụ trách: {plan.owner}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs font-medium text-slate-700">
                        {campusLabel(plan.campus_id)}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs text-slate-600 tabular-nums">
                        {formatDateVN(plan.start_date)} – {formatDateVN(plan.end_date)}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-800 tabular-nums">{plan.progress_pct}%</div>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden ml-auto mt-1">
                          <div
                            className="h-full bg-emerald-600 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, plan.progress_pct))}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <StatusText status={plan.status} showLock />
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingPlan(plan)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {approvable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'approve', plan })}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors"
                              title="Phê duyệt & khóa sổ"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {editable && (
                            <button
                              type="button"
                              onClick={() => openEditModal(plan)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                              title="Chỉnh sửa"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {deletable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'delete', plan })}
                              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                              title="Xóa bản ghi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Viewer Modal */}
      <ModalShell
        open={Boolean(viewingPlan)}
        title={viewingPlan?.title || ''}
        subtitle={viewingPlan ? `${viewingPlan.doc_number} · ${viewingPlan.plan_id} · ${campusLabel(viewingPlan.campus_id)}` : ''}
        onClose={() => setViewingPlan(null)}
      >
        {viewingPlan && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-y border-slate-100">
              <div>
                <div className="text-xs text-slate-500">Chủ điểm tháng</div>
                <div className="mt-0.5 font-medium text-slate-900">{viewingPlan.month_topic}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Trạng thái phê duyệt</div>
                <div className="mt-1">
                  <StatusText status={viewingPlan.status} showLock />
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Thời gian triển khai</div>
                <div className="mt-0.5 font-medium text-slate-900 tabular-nums">
                  {formatDateVN(viewingPlan.start_date)} – {formatDateVN(viewingPlan.end_date)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Cán bộ phụ trách</div>
                <div className="mt-0.5 font-medium text-slate-900">{viewingPlan.owner}</div>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Ghi chú & Nội dung trọng tâm</div>
              <p className="text-slate-700 leading-relaxed">{viewingPlan.notes || 'Không có ghi chú thêm.'}</p>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Hồ sơ minh chứng Google Drive</div>
              {viewingPlan.drive_link ? (
                <a
                  href={viewingPlan.drive_link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C81E1E] hover:underline break-all"
                >
                  {viewingPlan.drive_link}
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : (
                <span className="text-slate-400">Chưa đính kèm đường dẫn minh chứng.</span>
              )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* Add / Edit Form Modal */}
      <ModalShell
        open={Boolean(editingPlan)}
        title={isNewMode ? 'Thêm Kế hoạch Công tác Đội' : `Cập nhật Kế hoạch (${editingPlan?.plan_id})`}
        subtitle="Biểu mẫu nhập liệu chuẩn hóa — tự động ghi nhật ký hệ thống AUDIT_LOGS khi lưu"
        onClose={() => setEditingPlan(null)}
        hasUnsavedChanges={isDirty}
      >
        {editingPlan && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Điểm trường / Phân hiệu</label>
                <select
                  value={editingPlan.campus_id}
                  onChange={(e) => handleFieldChange('campus_id', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-[#C81E1E]"
                >
                  {allowedCampuses.map((c) => (
                    <option key={c.campus_id} value={c.campus_id}>
                      {c.campus_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Năm học</label>
                <select
                  value={editingPlan.school_year}
                  onChange={(e) => handleFieldChange('school_year', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-[#C81E1E]"
                >
                  {SCHOOL_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Chủ điểm tháng</label>
                <select
                  value={editingPlan.month_topic}
                  onChange={(e) => handleFieldChange('month_topic', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-[#C81E1E]"
                >
                  {MONTH_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Số hiệu văn bản *</label>
                <input
                  type="text"
                  value={editingPlan.doc_number}
                  onChange={(e) => handleFieldChange('doc_number', e.target.value)}
                  placeholder="VD: 12/KH-LĐ"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-[#C81E1E]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tên kế hoạch *</label>
              <input
                type="text"
                value={editingPlan.title}
                onChange={(e) => handleFieldChange('title', e.target.value)}
                placeholder="Nhập tên kế hoạch theo đúng thể thức công tác Đội..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-[#C81E1E]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ngày bắt đầu</label>
                <input
                  type="date"
                  value={editingPlan.start_date}
                  onChange={(e) => handleFieldChange('start_date', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ngày kết thúc</label>
                <input
                  type="date"
                  value={editingPlan.end_date}
                  onChange={(e) => handleFieldChange('end_date', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tiến độ (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={editingPlan.progress_pct}
                  onChange={(e) => handleFieldChange('progress_pct', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Người phụ trách</label>
                <input
                  type="text"
                  value={editingPlan.owner}
                  onChange={(e) => handleFieldChange('owner', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Trạng thái phê duyệt</label>
                <select
                  value={editingPlan.status}
                  onChange={(e) => handleFieldChange('status', e.target.value as RecordStatus)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {availableStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Link minh chứng / văn bản ký duyệt (Google Drive)
              </label>
              <input
                type="url"
                value={editingPlan.drive_link}
                onChange={(e) => handleFieldChange('drive_link', e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Ghi chú triển khai</label>
              <textarea
                rows={3}
                value={editingPlan.notes}
                onChange={(e) => handleFieldChange('notes', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                placeholder="Nội dung phân công từ Điểm chính đến các Phân hiệu..."
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg transition-colors"
              >
                {isNewMode ? 'Lưu kế hoạch' : 'Cập nhật thay đổi'}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'delete'
            ? 'Xác nhận xóa kế hoạch'
            : 'Xác nhận phê duyệt & khóa sổ'
        }
        message={
          confirmAction?.type === 'delete'
            ? `Bạn có chắc muốn xóa kế hoạch "${confirmAction.plan.title}" (${confirmAction.plan.doc_number})? Thao tác này sẽ được ghi vào Nhật ký hệ thống.`
            : `Chuyển kế hoạch "${confirmAction?.plan.title}" sang trạng thái "Đã duyệt"? Sau khi duyệt, tài khoản Phân hiệu và GVCN sẽ không thể chỉnh sửa bản ghi này.`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Xóa bản ghi' : 'Phê duyệt'}
        danger={confirmAction?.type === 'delete'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'delete') {
            onDeletePlan(confirmAction.plan);
          } else {
            onApprovePlan(confirmAction.plan);
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
