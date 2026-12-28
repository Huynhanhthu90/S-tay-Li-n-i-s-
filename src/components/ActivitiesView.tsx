import React, { useMemo, useState } from 'react';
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
  ActivityCategory,
  ActivityRecord,
  Campus,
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

interface ActivitiesViewProps {
  activities: ActivityRecord[];
  allActivities: ActivityRecord[];
  campuses: Campus[];
  currentUser: UserAccount;
  defaultSchoolYear: string;
  onSaveActivity: (record: ActivityRecord, isNew: boolean) => void;
  onDeleteActivity: (record: ActivityRecord) => void;
  onApproveActivity: (record: ActivityRecord) => void;
  onLogExport: (detail: string) => void;
}

const CATEGORIES: Array<'ALL' | ActivityCategory> = ['ALL', 'SHDC', 'Phát thanh', 'Phong trào', 'Cuộc thi'];

export const ActivitiesView: React.FC<ActivitiesViewProps> = ({
  activities,
  allActivities,
  campuses,
  currentUser,
  defaultSchoolYear,
  onSaveActivity,
  onDeleteActivity,
  onApproveActivity,
  onLogExport,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ActivityCategory>('ALL');
  const [editing, setEditing] = useState<ActivityRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [viewing, setViewing] = useState<ActivityRecord | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'approve';
    record: ActivityRecord;
  } | null>(null);

  const allowedCampuses = campuses.filter((c) => canCreateInCampus(currentUser, c.campus_id));
  const campusLabel = (id: string) => campuses.find((c) => c.campus_id === id)?.short_name || id;

  const filtered = useMemo(() => {
    const base =
      selectedCategory === 'ALL'
        ? activities
        : activities.filter((a) => a.category === selectedCategory);
    return [...base].sort((a, b) => b.date.localeCompare(a.date));
  }, [activities, selectedCategory]);

  const openCreate = () => {
    const defaultCampus = allowedCampuses[0]?.campus_id || 'DC';
    setEditing({
      act_id: generateNextId('HD', allActivities.map((a) => a.act_id)),
      school_year: defaultSchoolYear,
      campus_id: defaultCampus,
      date: new Date().toISOString().slice(0, 10),
      month_topic: MONTH_TOPICS[3],
      category: selectedCategory === 'ALL' ? 'SHDC' : selectedCategory,
      title: '',
      summary: '',
      participants: 0,
      evidence_url: '',
      status: 'Nháp',
      created_by: currentUser.full_name,
    });
    setIsNew(true);
    setIsDirty(false);
    setFormError('');
  };

  const openEdit = (rec: ActivityRecord) => {
    setEditing({ ...rec });
    setIsNew(false);
    setIsDirty(false);
    setFormError('');
  };

  const updateField = <K extends keyof ActivityRecord>(k: K, v: ActivityRecord[K]) => {
    if (!editing) return;
    setEditing({ ...editing, [k]: v });
    setIsDirty(true);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) {
      setFormError('Vui lòng nhập tiêu đề hoạt động / Sinh hoạt dưới cờ.');
      return;
    }
    if (!editing.summary.trim()) {
      setFormError('Vui lòng nhập tóm tắt nội dung và kết quả.');
      return;
    }
    if (!isValidDriveOrHttpUrl(editing.evidence_url)) {
      setFormError('Link minh chứng phải là URL hợp lệ (https://...).');
      return;
    }
    onSaveActivity(editing, isNew);
    setEditing(null);
    setIsDirty(false);
  };

  const handleExport = () => {
    exportToExcelCSV(
      `NhatKy_HoatDongDoi_${defaultSchoolYear}`,
      ['Mã HĐ', 'Ngày', 'Điểm trường', 'Phân loại', 'Chủ điểm', 'Tiêu đề', 'Tóm tắt kết quả', 'Số HS tham gia', 'Trạng thái', 'Link minh chứng'],
      filtered.map((a) => [
        a.act_id,
        formatDateVN(a.date),
        campusLabel(a.campus_id),
        a.category,
        a.month_topic,
        a.title,
        a.summary,
        a.participants,
        a.status,
        a.evidence_url,
      ])
    );
    onLogExport(`Xuất Excel Nhật ký hoạt động (${filtered.length} bản ghi).`);
  };

  const availableStatuses: RecordStatus[] = canApproveRecord(currentUser)
    ? ['Nháp', 'Trình duyệt', 'Đã duyệt', 'Đã nộp']
    : ['Nháp', 'Trình duyệt'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Nhật ký Hoạt động · Sinh hoạt dưới cờ · Phát thanh Măng non
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ghi nhận hoạt động thực tế và đính kèm minh chứng hình ảnh, kịch bản Google Drive · {filtered.length} bản ghi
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
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ghi nhật ký mới
            </button>
          )}
        </div>
      </div>

      {/* Category Segmented Filter */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === cat
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat === 'ALL' ? 'Tất cả mảng' : cat === 'SHDC' ? 'Sinh hoạt dưới cờ' : cat === 'Phát thanh' ? 'Phát thanh Măng non' : cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Chưa có bản ghi nhật ký hoạt động"
          description="Thêm mới buổi Sinh hoạt dưới cờ, số Phát thanh Măng non hoặc phong trào thi đua tại Điểm chính và Phân hiệu."
          actionLabel={allowedCampuses.length > 0 ? 'Ghi nhật ký đầu tiên' : undefined}
          onAction={allowedCampuses.length > 0 ? openCreate : undefined}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Ngày / Mã</th>
                  <th className="py-3 px-4">Nội dung hoạt động</th>
                  <th className="py-3 px-4">Điểm trường</th>
                  <th className="py-3 px-4 text-right">HS tham gia</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((act) => {
                  const editable = canEditRecord(currentUser, act.campus_id, act.status);
                  const deletable = canDeleteRecord(currentUser, act.campus_id, act.status);
                  const approvable =
                    canApproveRecord(currentUser) &&
                    (act.status === 'Nháp' || act.status === 'Trình duyệt');

                  return (
                    <tr key={act.act_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="text-xs font-semibold text-slate-800 tabular-nums">
                          {formatDateVN(act.date)}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400 mt-0.5">{act.act_id}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-lg">
                        <div className="font-medium text-slate-900 leading-snug">{act.title}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">{act.category}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span>{act.month_topic}</span>
                          {act.evidence_url && (
                            <>
                              <span className="mx-1.5 text-slate-300">·</span>
                              <a
                                href={act.evidence_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-[#C81E1E] hover:underline"
                              >
                                Drive
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs font-medium text-slate-700">
                        {campusLabel(act.campus_id)}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap text-xs font-semibold text-slate-800 tabular-nums">
                        {act.participants.toLocaleString('vi-VN')}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <StatusText status={act.status} showLock />
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewing(act)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {approvable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'approve', record: act })}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md"
                              title="Phê duyệt"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {editable && (
                            <button
                              type="button"
                              onClick={() => openEdit(act)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                              title="Chỉnh sửa"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {deletable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'delete', record: act })}
                              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md"
                              title="Xóa"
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

      {/* Detail Modal */}
      <ModalShell
        open={Boolean(viewing)}
        title={viewing?.title || ''}
        subtitle={
          viewing
            ? `${viewing.act_id} · ${viewing.category} · ${campusLabel(viewing.campus_id)} · ${formatDateVN(viewing.date)}`
            : ''
        }
        onClose={() => setViewing(null)}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-y border-slate-100">
              <div>
                <div className="text-xs text-slate-500">Chủ điểm tháng</div>
                <div className="mt-0.5 font-medium text-slate-900">{viewing.month_topic}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Số học sinh tham gia</div>
                <div className="mt-0.5 font-semibold text-slate-900 tabular-nums">
                  {viewing.participants.toLocaleString('vi-VN')} học sinh
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Trạng thái</div>
                <div className="mt-1">
                  <StatusText status={viewing.status} showLock />
                </div>
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Tóm tắt nội dung & kết quả</div>
              <p className="text-slate-700 leading-relaxed">{viewing.summary}</p>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Link minh chứng Google Drive</div>
              {viewing.evidence_url ? (
                <a
                  href={viewing.evidence_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-[#C81E1E] hover:underline break-all"
                >
                  {viewing.evidence_url}
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ) : (
                <span className="text-slate-400">Chưa gắn minh chứng.</span>
              )}
            </div>
          </div>
        )}
      </ModalShell>

      {/* Form Modal */}
      <ModalShell
        open={Boolean(editing)}
        title={isNew ? 'Ghi Nhật ký Hoạt động Đội' : `Chỉnh sửa Nhật ký (${editing?.act_id})`}
        subtitle="Lưu nhật ký Sinh hoạt dưới cờ, Phát thanh Măng non hoặc phong trào thi đua"
        onClose={() => setEditing(null)}
        hasUnsavedChanges={isDirty}
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {formError && (
              <div className="p-3 text-xs font-medium text-red-800 bg-red-50 border border-red-200 rounded-lg">
                {formError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Điểm trường</label>
                <select
                  value={editing.campus_id}
                  onChange={(e) => updateField('campus_id', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {allowedCampuses.map((c) => (
                    <option key={c.campus_id} value={c.campus_id}>
                      {c.campus_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phân loại</label>
                <select
                  value={editing.category}
                  onChange={(e) => updateField('category', e.target.value as ActivityCategory)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="SHDC">Sinh hoạt dưới cờ (SHDC)</option>
                  <option value="Phát thanh">Phát thanh Măng non</option>
                  <option value="Phong trào">Phong trào thi đua</option>
                  <option value="Cuộc thi">Cuộc thi / Hội thi</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ngày thực hiện</label>
                <input
                  type="date"
                  value={editing.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Chủ điểm tháng</label>
                <select
                  value={editing.month_topic}
                  onChange={(e) => updateField('month_topic', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {MONTH_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Năm học</label>
                <select
                  value={editing.school_year}
                  onChange={(e) => updateField('school_year', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {SCHOOL_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tiêu đề hoạt động *</label>
              <input
                type="text"
                value={editing.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="VD: Sinh hoạt dưới cờ tuần 15 — Chủ điểm Uống nước nhớ nguồn"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tóm tắt nội dung & kết quả *</label>
              <textarea
                rows={3}
                value={editing.summary}
                onChange={(e) => updateField('summary', e.target.value)}
                placeholder="Ghi nhận ngắn gọn nội dung tuyên dương, nhận xét thi đua, tiết mục..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Số học sinh tham gia</label>
                <input
                  type="number"
                  min={0}
                  value={editing.participants}
                  onChange={(e) => updateField('participants', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Trạng thái</label>
                <select
                  value={editing.status}
                  onChange={(e) => updateField('status', e.target.value as RecordStatus)}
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
                Đường dẫn minh chứng Google Drive (ảnh / kịch bản / âm thanh)
              </label>
              <input
                type="url"
                value={editing.evidence_url}
                onChange={(e) => updateField('evidence_url', e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg"
              >
                {isNew ? 'Lưu nhật ký' : 'Cập nhật'}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Xác nhận xóa nhật ký' : 'Xác nhận phê duyệt nhật ký'}
        message={
          confirmAction?.type === 'delete'
            ? `Xóa bản ghi "${confirmAction.record.title}"? Thao tác này không thể hoàn tác.`
            : `Phê duyệt bản ghi "${confirmAction?.record.title}" để tổng hợp vào báo cáo định kỳ?`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Xóa bản ghi' : 'Phê duyệt'}
        danger={confirmAction?.type === 'delete'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'delete') onDeleteActivity(confirmAction.record);
          else onApproveActivity(confirmAction.record);
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
