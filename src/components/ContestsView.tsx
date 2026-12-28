import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Campus,
  ClassUnit,
  ContestRecord,
  RecordStatus,
  UserAccount,
} from '../types/doi';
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

interface ContestsViewProps {
  contests: ContestRecord[];
  allContests: ContestRecord[];
  campuses: Campus[];
  classes: ClassUnit[];
  currentUser: UserAccount;
  defaultSchoolYear: string;
  onSaveContest: (record: ContestRecord, isNew: boolean) => void;
  onDeleteContest: (record: ContestRecord) => void;
  onApproveContest: (record: ContestRecord) => void;
  onLogExport: (detail: string) => void;
}

const MOVEMENT_GROUPS: Array<'ALL' | ContestRecord['movement_group']> = [
  'ALL',
  'Viết thư UPU',
  'Tem Bưu chính',
  'Đọc sách vì tương lai',
  'Kế hoạch nhỏ',
  'Nghìn việc tốt',
];

export const ContestsView: React.FC<ContestsViewProps> = ({
  contests,
  allContests,
  campuses,
  classes,
  currentUser,
  defaultSchoolYear,
  onSaveContest,
  onDeleteContest,
  onApproveContest,
  onLogExport,
}) => {
  const [groupFilter, setGroupFilter] = useState<'ALL' | ContestRecord['movement_group']>('ALL');
  const [editing, setEditing] = useState<ContestRecord | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'approve';
    record: ContestRecord;
  } | null>(null);

  const allowedCampuses = campuses.filter((c) => canCreateInCampus(currentUser, c.campus_id));
  const campusLabel = (id: string) => campuses.find((c) => c.campus_id === id)?.short_name || id;
  const classLabel = (id: string) => classes.find((c) => c.class_id === id)?.class_name || id;

  const filtered = useMemo(() => {
    if (groupFilter === 'ALL') return contests;
    return contests.filter((c) => c.movement_group === groupFilter);
  }, [contests, groupFilter]);

  const summaryMetrics = useMemo(() => {
    const target = filtered.reduce((s, c) => s + c.target_count, 0);
    const submitted = filtered.reduce((s, c) => s + c.submitted_count, 0);
    const rate = target > 0 ? Math.round((submitted / target) * 1000) / 10 : 0;
    return { target, submitted, rate };
  }, [filtered]);

  const openCreate = () => {
    const defaultCampus = allowedCampuses[0]?.campus_id || 'DC';
    const firstClass = classes.find((c) => c.campus_id === defaultCampus);
    setEditing({
      contest_id: generateNextId('CT', allContests.map((c) => c.contest_id)),
      school_year: defaultSchoolYear,
      name: '',
      movement_group: groupFilter === 'ALL' ? 'Viết thư UPU' : groupFilter,
      campus_id: defaultCampus,
      class_id: firstClass?.class_id || '',
      target_count: 100,
      submitted_count: 0,
      unit_label: 'bài dự thi',
      deadline: '2026-03-30',
      status: 'Nháp',
      evidence_url: '',
    });
    setIsNew(true);
    setIsDirty(false);
    setFormError('');
  };

  const openEdit = (rec: ContestRecord) => {
    setEditing({ ...rec });
    setIsNew(false);
    setIsDirty(false);
    setFormError('');
  };

  const updateField = <K extends keyof ContestRecord>(k: K, v: ContestRecord[K]) => {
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
    if (!editing.name.trim()) {
      setFormError('Vui lòng nhập tên cuộc thi / phong trào.');
      return;
    }
    if (editing.target_count <= 0) {
      setFormError('Chỉ tiêu phải lớn hơn 0.');
      return;
    }
    if (!isValidDriveOrHttpUrl(editing.evidence_url)) {
      setFormError('Link minh chứng phải bắt đầu bằng https:// hoặc http://.');
      return;
    }
    onSaveContest(editing, isNew);
    setEditing(null);
    setIsDirty(false);
  };

  const handleExport = () => {
    exportToExcelCSV(
      `CuocThi_PhongTrao_${defaultSchoolYear}`,
      ['Mã', 'Phong trào', 'Tên cuộc thi', 'Điểm trường', 'Lớp đại diện', 'Chỉ tiêu', 'Đã nộp', 'Đơn vị', 'Tỷ lệ (%)', 'Hạn nộp', 'Trạng thái'],
      filtered.map((c) => [
        c.contest_id,
        c.movement_group,
        c.name,
        campusLabel(c.campus_id),
        classLabel(c.class_id),
        c.target_count,
        c.submitted_count,
        c.unit_label,
        c.target_count > 0 ? Math.round((c.submitted_count / c.target_count) * 1000) / 10 : 0,
        formatDateVN(c.deadline),
        c.status,
      ])
    );
    onLogExport(`Xuất Excel tiến độ Cuộc thi & Phong trào (${filtered.length} bản ghi).`);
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
          <h2 className="text-lg font-semibold text-slate-900">Theo dõi Cuộc thi & Phong trào Thi đua</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Tổng tiến độ hiện tại: {summaryMetrics.submitted.toLocaleString('vi-VN')}/
            {summaryMetrics.target.toLocaleString('vi-VN')} ({summaryMetrics.rate}%) · {filtered.length} đợt phát động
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
              Thêm cuộc thi / chỉ tiêu
            </button>
          )}
        </div>
      </div>

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {MOVEMENT_GROUPS.map((grp) => (
          <button
            key={grp}
            type="button"
            onClick={() => setGroupFilter(grp)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              groupFilter === grp
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {grp === 'ALL' ? 'Tất cả phong trào' : grp}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Chưa có cuộc thi hoặc chỉ tiêu phong trào"
          description="Thêm chỉ tiêu cho các cuộc thi Viết thư UPU, Tem Bưu chính, Kế hoạch nhỏ, Đọc sách vì tương lai..."
          actionLabel={allowedCampuses.length > 0 ? 'Tạo chỉ tiêu mới' : undefined}
          onAction={allowedCampuses.length > 0 ? openCreate : undefined}
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Cuộc thi / Phong trào</th>
                  <th className="py-3 px-4">Điểm trường / Đại diện</th>
                  <th className="py-3 px-4">Tiến độ nộp bài</th>
                  <th className="py-3 px-4">Hạn nộp</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((item) => {
                  const pct =
                    item.target_count > 0
                      ? Math.round((item.submitted_count / item.target_count) * 1000) / 10
                      : 0;
                  const editable = canEditRecord(currentUser, item.campus_id, item.status);
                  const deletable = canDeleteRecord(currentUser, item.campus_id, item.status);
                  const approvable =
                    canApproveRecord(currentUser) &&
                    (item.status === 'Nháp' || item.status === 'Trình duyệt');

                  return (
                    <tr key={item.contest_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 align-top max-w-md">
                        <div className="font-medium text-slate-900 leading-snug">{item.name}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          <span className="font-medium text-slate-700">{item.movement_group}</span>
                          <span className="mx-1.5 text-slate-300">·</span>
                          <span className="font-mono">{item.contest_id}</span>
                          {item.evidence_url && (
                            <>
                              <span className="mx-1.5 text-slate-300">·</span>
                              <a
                                href={item.evidence_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-[#C81E1E] hover:underline"
                              >
                                Minh chứng
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="text-xs font-medium text-slate-800">{campusLabel(item.campus_id)}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Lớp {classLabel(item.class_id)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top min-w-[180px]">
                        <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
                          <span className="font-semibold text-slate-900">
                            {item.submitted_count.toLocaleString('vi-VN')} / {item.target_count.toLocaleString('vi-VN')}{' '}
                            <span className="font-normal text-slate-500">{item.unit_label}</span>
                          </span>
                          <span
                            className={`font-semibold ${
                              pct >= 90 ? 'text-emerald-700' : pct >= 70 ? 'text-amber-700' : 'text-[#C81E1E]'
                            }`}
                          >
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1.5">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 90 ? 'bg-emerald-600' : pct >= 70 ? 'bg-amber-500' : 'bg-[#C81E1E]'
                            }`}
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs text-slate-600 tabular-nums">
                        {formatDateVN(item.deadline)}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <StatusText status={item.status} showLock />
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          {approvable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'approve', record: item })}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-md"
                              title="Phê duyệt kết quả"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {editable && (
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                              title="Cập nhật tiến độ"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {deletable && (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ type: 'delete', record: item })}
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

      {/* Modal Form */}
      <ModalShell
        open={Boolean(editing)}
        title={isNew ? 'Thêm chỉ tiêu Cuộc thi / Phong trào' : `Cập nhật tiến độ (${editing?.contest_id})`}
        subtitle="Cập nhật số bài dự thi, kg giấy vụn Kế hoạch nhỏ hoặc số việc tốt đạt được"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nhóm phong trào</label>
                <select
                  value={editing.movement_group}
                  onChange={(e) =>
                    updateField('movement_group', e.target.value as ContestRecord['movement_group'])
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {MOVEMENT_GROUPS.filter((g) => g !== 'ALL').map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hạn nộp</label>
                <input
                  type="date"
                  value={editing.deadline}
                  onChange={(e) => updateField('deadline', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tên cuộc thi / đợt phát động *</label>
              <input
                type="text"
                value={editing.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="VD: Cuộc thi Viết thư Quốc tế UPU lần thứ 55"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                required
              />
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Lớp / Chi đội đại diện</label>
                <select
                  value={editing.class_id}
                  onChange={(e) => updateField('class_id', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {classesForEditingCampus.map((cls) => (
                    <option key={cls.class_id} value={cls.class_id}>
                      Lớp {cls.class_name} ({cls.type} · {cls.student_count} HS)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Chỉ tiêu giao</label>
                <input
                  type="number"
                  min={1}
                  value={editing.target_count}
                  onChange={(e) => updateField('target_count', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Số lượng đã nộp</label>
                <input
                  type="number"
                  min={0}
                  value={editing.submitted_count}
                  onChange={(e) => updateField('submitted_count', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Đơn vị tính</label>
                <input
                  type="text"
                  value={editing.unit_label}
                  onChange={(e) => updateField('unit_label', e.target.value)}
                  placeholder="bài dự thi, kg giấy..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Link Drive bài nộp</label>
                <input
                  type="url"
                  value={editing.evidence_url}
                  onChange={(e) => updateField('evidence_url', e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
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
                {isNew ? 'Lưu chỉ tiêu' : 'Cập nhật tiến độ'}
              </button>
            </div>
          </form>
        )}
      </ModalShell>

      <ConfirmModal
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Xác nhận xóa chỉ tiêu cuộc thi' : 'Xác nhận phê duyệt kết quả'}
        message={
          confirmAction?.type === 'delete'
            ? `Xóa bản ghi "${confirmAction.record.name}"?`
            : `Phê duyệt kết quả "${confirmAction?.record.name}" (${confirmAction?.record.submitted_count}/${confirmAction?.record.target_count} ${confirmAction?.record.unit_label})?`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Xóa' : 'Phê duyệt'}
        danger={confirmAction?.type === 'delete'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'delete') onDeleteContest(confirmAction.record);
          else onApproveContest(confirmAction.record);
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
