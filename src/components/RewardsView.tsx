import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Campus,
  ClassUnit,
  RecordStatus,
  RewardDisciplineRecord,
  RewardDisciplineType,
  UserAccount,
} from '../types/doi';
import {
  canApproveRecord,
  canCreateInCampus,
  canDeleteRecord,
  canEditRecord,
  exportToExcelCSV,
  formatCurrencyVN,
  formatDateVN,
  generateNextId,
} from '../services/dataService';
import { ConfirmModal, EmptyState, ModalShell, StatusText } from './CommonUI';

interface RewardsViewProps {
  rewards: RewardDisciplineRecord[];
  allRewards: RewardDisciplineRecord[];
  campuses: Campus[];
  classes: ClassUnit[];
  currentUser: UserAccount;
  defaultSchoolYear: string;
  onSaveReward: (record: RewardDisciplineRecord, isNew: boolean) => void;
  onDeleteReward: (record: RewardDisciplineRecord) => void;
  onApproveReward: (record: RewardDisciplineRecord) => void;
  onLogExport: (detail: string) => void;
}

const TYPES: Array<'ALL' | RewardDisciplineType> = ['ALL', 'Khen thưởng', 'Hỗ trợ Quỹ Đội', 'Nhắc nhở'];

export const RewardsView: React.FC<RewardsViewProps> = ({
  rewards,
  allRewards,
  campuses,
  classes,
  currentUser,
  defaultSchoolYear,
  onSaveReward,
  onDeleteReward,
  onApproveReward,
  onLogExport,
}) => {
  const [typeFilter, setTypeFilter] = useState<'ALL' | RewardDisciplineType>('ALL');
  const [editing, setEditing] = useState<RewardDisciplineRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'approve';
    record: RewardDisciplineRecord;
  } | null>(null);

  const allowedCampuses = campuses.filter((c) => canCreateInCampus(currentUser, c.campus_id));
  const campusLabel = (id: string) => campuses.find((c) => c.campus_id === id)?.short_name || id;
  const classLabel = (id: string) => classes.find((c) => c.class_id === id)?.class_name || id;

  const filtered = useMemo(() => {
    const list = typeFilter === 'ALL' ? rewards : rewards.filter((r) => r.type === typeFilter);
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [rewards, typeFilter]);

  const totals = useMemo(() => {
    return {
      commendations: rewards.filter((r) => r.type === 'Khen thưởng').length,
      supportCount: rewards.filter((r) => r.type === 'Hỗ trợ Quỹ Đội').length,
      reminders: rewards.filter((r) => r.type === 'Nhắc nhở').length,
      totalVnd: rewards.reduce((s, r) => s + r.amount_vnd, 0),
    };
  }, [rewards]);

  const openCreate = () => {
    const defaultCampus = allowedCampuses[0]?.campus_id || 'DC';
    const firstClass = classes.find((c) => c.campus_id === defaultCampus);
    setEditing({
      record_id: generateNextId('KT', allRewards.map((r) => r.record_id)),
      school_year: defaultSchoolYear,
      campus_id: defaultCampus,
      class_id: firstClass?.class_id || '',
      student_name: '',
      type: typeFilter === 'ALL' ? 'Khen thưởng' : typeFilter,
      reason: '',
      date: new Date().toISOString().slice(0, 10),
      decision_ref: `QĐ-${String(allRewards.length + 1).padStart(2, '0')}/2026-LĐ`,
      amount_vnd: 0,
      status: 'Nháp',
    });
    setIsNew(true);
    setIsDirty(false);
    setFormError('');
  };

  const openEdit = (rec: RewardDisciplineRecord) => {
    setEditing({ ...rec });
    setIsNew(false);
    setIsDirty(false);
    setFormError('');
  };

  const updateField = <K extends keyof RewardDisciplineRecord>(k: K, v: RewardDisciplineRecord[K]) => {
    if (!editing) return;
    if (k === 'campus_id') {
      const firstClass = classes.find((c) => c.campus_id === v);
      setEditing({ ...editing, campus_id: String(v), class_id: firstClass?.class_id || '' });
    } else {
      setEditing({ ...editing, [k]: v });
    }
    setIsDirty(true);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.student_name.trim()) {
      setFormError('Vui lòng nhập họ tên học sinh hoặc tập thể lớp.');
      return;
    }
    if (!editing.reason.trim()) {
      setFormError('Vui lòng nhập nội dung / lý do ghi nhận.');
      return;
    }
    if (!editing.decision_ref.trim()) {
      setFormError('Vui lòng nhập số Quyết định hoặc Biên bản lưu hồ sơ.');
      return;
    }
    onSaveReward(editing, isNew);
    setEditing(null);
    setIsDirty(false);
  };

  const handleExport = () => {
    exportToExcelCSV(
      `So_KhenThuong_QuyDoi_${defaultSchoolYear}`,
      ['Mã hồ sơ', 'Ngày', 'Điểm trường', 'Lớp', 'Học sinh / Tập thể', 'Loại hình', 'Nội dung / Lý do', 'Số QĐ / Biên bản', 'Kinh phí (VNĐ)', 'Trạng thái'],
      filtered.map((r) => [
        r.record_id,
        formatDateVN(r.date),
        campusLabel(r.campus_id),
        classLabel(r.class_id),
        r.student_name,
        r.type,
        r.reason,
        r.decision_ref,
        r.amount_vnd,
        r.status,
      ])
    );
    onLogExport(`Xuất Excel Sổ Khen thưởng – Kỷ luật & Quỹ Đội (${filtered.length} bản ghi).`);
  };

  const availableStatuses: RecordStatus[] = canApproveRecord(currentUser)
    ? ['Nháp', 'Trình duyệt', 'Đã duyệt', 'Đã nộp']
    : ['Nháp', 'Trình duyệt'];

  const classesForEditingCampus = editing
    ? classes.filter((c) => c.campus_id === editing.campus_id)
    : [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Sổ Khen thưởng, Kỷ luật & Hỗ trợ Quỹ Đội</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {totals.commendations} khen thưởng · {totals.supportCount} suất hỗ trợ Quỹ Đội · {totals.reminders} nhắc nhở · Tổng kinh phí: {formatCurrencyVN(totals.totalVnd)}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            Xuất Excel
          </button>
          {allowedCampuses.length > 0 && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ghi nhận mới
            </button>
          )}
        </div>
      </div>

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              typeFilter === t ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t === 'ALL' ? 'Tất cả' : t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Chưa có bản ghi khen thưởng / hỗ trợ Quỹ Đội"
          description="Ghi nhận các quyết định tuyên dương Đội viên tiêu biểu, hỗ trợ học bổng Khăn quàng đỏ hoặc biên bản nhắc nhở."
          actionLabel={allowedCampuses.length > 0 ? 'Ghi nhận đầu tiên' : undefined}
          onAction={allowedCampuses.length > 0 ? openCreate : undefined}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Số QĐ / Ngày</th>
                  <th className="py-3 px-4">Học sinh / Tập thể</th>
                  <th className="py-3 px-4">Loại hình & Lý do</th>
                  <th className="py-3 px-4 text-right">Kinh phí Quỹ Đội</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((rec) => {
                  const editable = canEditRecord(currentUser, rec.campus_id, rec.status);
                  const deletable = canDeleteRecord(currentUser, rec.campus_id, rec.status);
                  const approvable =
                    canApproveRecord(currentUser) &&
                    (rec.status === 'Nháp' || rec.status === 'Trình duyệt');

                  return (
                    <tr key={rec.record_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-slate-800">{rec.decision_ref}</div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">{formatDateVN(rec.date)}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-medium text-slate-900">{rec.student_name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Lớp {classLabel(rec.class_id)} · {campusLabel(rec.campus_id)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top max-w-md">
                        <div
                          className={`text-xs font-semibold ${
                            rec.type === 'Khen thưởng'
                              ? 'text-emerald-700'
                              : rec.type === 'Hỗ trợ Quỹ Đội'
                                ? 'text-amber-700'
                                : 'text-red-700'
                          }`}
                        >
                          {rec.type}
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">{rec.reason}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap text-xs font-semibold text-slate-800 tabular-nums">
                        {formatCurrencyVN(rec.amount_vnd)}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <StatusText status={rec.status} showLock />
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          {approvable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'approve', record: rec })}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md"
                              title="Phê duyệt"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {editable && (
                            <button
                              type="button"
                              onClick={() => openEdit(rec)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                              title="Sửa"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {deletable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'delete', record: rec })}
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

      <ModalShell
        open={Boolean(editing)}
        title={isNew ? 'Ghi nhận Khen thưởng / Kỷ luật / Quỹ Đội' : `Chỉnh sửa hồ sơ (${editing?.record_id})`}
        subtitle="Gắn số Quyết định hoặc Biên bản để đối chiếu với hồ sơ giấy có dấu đỏ nhà trường"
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Loại hình</label>
                <select
                  value={editing.type}
                  onChange={(e) => updateField('type', e.target.value as RewardDisciplineType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  <option value="Khen thưởng">Khen thưởng</option>
                  <option value="Hỗ trợ Quỹ Đội">Hỗ trợ Quỹ Đội</option>
                  <option value="Nhắc nhở">Nhắc nhở</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ngày ghi nhận</label>
                <input
                  type="date"
                  value={editing.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Số QĐ / Biên bản *</label>
                <input
                  type="text"
                  value={editing.decision_ref}
                  onChange={(e) => updateField('decision_ref', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Chi đội / Lớp</label>
                <select
                  value={editing.class_id}
                  onChange={(e) => updateField('class_id', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {classesForEditingCampus.map((cls) => (
                    <option key={cls.class_id} value={cls.class_id}>
                      Lớp {cls.class_name} ({cls.type})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Họ tên học sinh hoặc Tập thể Chi đội *
              </label>
              <input
                type="text"
                value={editing.student_name}
                onChange={(e) => updateField('student_name', e.target.value)}
                placeholder="VD: Nguyễn Gia Bảo hoặc Tập thể Chi đội 5A1"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Nội dung / Lý do chi tiết *</label>
              <textarea
                rows={3}
                value={editing.reason}
                onChange={(e) => updateField('reason', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Kinh phí Quỹ Đội / Quà (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={editing.amount_vnd}
                  onChange={(e) => updateField('amount_vnd', Number(e.target.value))}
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
                {isNew ? 'Lưu hồ sơ' : 'Cập nhật'}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Xác nhận xóa bản ghi' : 'Xác nhận phê duyệt hồ sơ'}
        message={
          confirmAction?.type === 'delete'
            ? `Bạn có chắc muốn xóa bản ghi "${confirmAction.record.student_name}" (${confirmAction.record.decision_ref})?`
            : `Phê duyệt bản ghi "${confirmAction?.record.student_name}" (${confirmAction?.record.type})?`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Xóa bản ghi' : 'Phê duyệt'}
        danger={confirmAction?.type === 'delete'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'delete') onDeleteReward(confirmAction.record);
          else onApproveReward(confirmAction.record);
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
