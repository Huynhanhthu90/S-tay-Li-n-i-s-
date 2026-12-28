import React, { useMemo, useState } from 'react';
import { FileSpreadsheet, Plus } from 'lucide-react';
import {
  Campus,
  ClassUnit,
  UserAccount,
} from '../types/doi';
import {
  canCreateInCampus,
  exportToExcelCSV,
} from '../services/dataService';
import { ModalShell } from './CommonUI';

interface ClassesViewProps {
  classes: ClassUnit[];
  allClasses: ClassUnit[];
  campuses: Campus[];
  currentUser: UserAccount;
  defaultSchoolYear: string;
  onSaveClass: (cls: ClassUnit, isNew: boolean) => void;
  onLogExport: (detail: string) => void;
}

export const ClassesView: React.FC<ClassesViewProps> = ({
  classes,
  allClasses,
  campuses,
  currentUser,
  defaultSchoolYear,
  onSaveClass,
  onLogExport,
}) => {
  const [editing, setEditing] = useState<ClassUnit | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [formError, setFormError] = useState('');

  const allowedCampuses = campuses.filter((c) => canCreateInCampus(currentUser, c.campus_id));
  const campusLabel = (id: string) => campuses.find((c) => c.campus_id === id)?.short_name || id;

  const filtered = classes;

  const campusBreakdown = useMemo(() => {
    return campuses.map((cp) => {
      const list = allClasses.filter((c) => c.campus_id === cp.campus_id);
      return {
        ...cp,
        classCount: list.length,
        studentTotal: list.reduce((s, c) => s + c.student_count, 0),
        doiVienTotal: list.reduce((s, c) => s + c.doi_vien_count, 0),
        nhiDongTotal: list.reduce((s, c) => s + c.nhi_dong_count, 0),
      };
    });
  }, [campuses, allClasses]);

  const filteredTotals = useMemo(() => {
    return {
      classes: filtered.length,
      students: filtered.reduce((s, c) => s + c.student_count, 0),
      doiVien: filtered.reduce((s, c) => s + c.doi_vien_count, 0),
      nhiDong: filtered.reduce((s, c) => s + c.nhi_dong_count, 0),
    };
  }, [filtered]);

  const openCreate = () => {
    const defaultCampus = allowedCampuses[0]?.campus_id || 'DC';
    setEditing({
      class_id: '',
      campus_id: defaultCampus,
      grade: 4,
      class_name: '',
      type: 'Chi đội',
      gvcn: '',
      student_count: 28,
      doi_vien_count: 28,
      nhi_dong_count: 0,
      bch_leader: '',
      title_status: 'Chi đội Mạnh',
      school_year: defaultSchoolYear,
    });
    setIsNew(true);
    setIsDirty(false);
    setFormError('');
  };

  const handleField = <K extends keyof ClassUnit>(key: K, val: ClassUnit[K]) => {
    if (!editing) return;
    const updated = { ...editing, [key]: val };
    if (key === 'grade') {
      const g = Number(val);
      updated.type = g >= 4 ? 'Chi đội' : 'Sao Nhi đồng';
      updated.title_status = g >= 4 ? 'Chi đội Mạnh' : 'Sao Chăm ngoan';
    }
    if (key === 'student_count' || key === 'doi_vien_count') {
      const sc = Math.max(0, Number(updated.student_count));
      const dv = Math.min(sc, Math.max(0, Number(updated.doi_vien_count)));
      updated.student_count = sc;
      updated.doi_vien_count = dv;
      updated.nhi_dong_count = sc - dv;
    }
    setEditing(updated);
    setIsDirty(true);
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanName = editing.class_name.trim().toUpperCase();
    if (!cleanName) {
      setFormError('Vui lòng nhập tên lớp (ví dụ: 4A1, 3B2).');
      return;
    }
    if (!editing.gvcn.trim()) {
      setFormError('Vui lòng nhập họ tên Giáo viên chủ nhiệm.');
      return;
    }
    const finalRecord: ClassUnit = {
      ...editing,
      class_name: cleanName,
      class_id: isNew ? `CLS-${editing.campus_id}-${cleanName}` : editing.class_id,
      nhi_dong_count: Math.max(0, editing.student_count - editing.doi_vien_count),
    };
    onSaveClass(finalRecord, isNew);
    setEditing(null);
    setIsDirty(false);
  };

  const handleExport = () => {
    exportToExcelCSV(
      `So_ChiDoi_SaoNhiDong_${defaultSchoolYear}`,
      ['Mã lớp', 'Điểm trường', 'Khối', 'Tên lớp', 'Loại hình', 'GVCN', 'Sĩ số', 'Đội viên', 'Nhi đồng', 'Chi đội/Sao trưởng', 'Danh hiệu'],
      filtered.map((c) => [
        c.class_id,
        campusLabel(c.campus_id),
        c.grade,
        c.class_name,
        c.type,
        c.gvcn,
        c.student_count,
        c.doi_vien_count,
        c.nhi_dong_count,
        c.bch_leader,
        c.title_status,
      ])
    );
    onLogExport(`Xuất Excel Sổ Chi đội & Sao Nhi đồng (${filtered.length} lớp, ${filteredTotals.students} học sinh).`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Sổ theo dõi Chi đội, Sao Nhi đồng & Phân hiệu</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Đang hiển thị {filteredTotals.classes} lớp · {filteredTotals.students.toLocaleString('vi-VN')} học sinh ({filteredTotals.doiVien.toLocaleString('vi-VN')} Đội viên, {filteredTotals.nhiDong.toLocaleString('vi-VN')} Nhi đồng)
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
          {(currentUser.role === 'ADMIN_BGH' || currentUser.role === 'TPT_DOI') && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Thêm lớp / Chi đội
            </button>
          )}
        </div>
      </div>

      {/* Campus Directory Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {campusBreakdown.map((cp) => (
          <div key={cp.campus_id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">{cp.short_name}</span>
                <span className="font-mono text-[11px] text-slate-400">{cp.campus_id}</span>
              </div>
              <div className="mt-2 text-lg font-bold text-slate-900 tabular-nums">
                {cp.studentTotal.toLocaleString('vi-VN')}{' '}
                <span className="text-xs font-normal text-slate-500">HS</span>
              </div>
              <div className="mt-1 text-xs text-slate-600 tabular-nums">
                {cp.classCount} lớp · {cp.doiVienTotal.toLocaleString('vi-VN')} ĐV
                {cp.campus_id === 'PH2' && ` · ${cp.nhiDongTotal.toLocaleString('vi-VN')} NĐ`}
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-slate-100 text-[11px] leading-snug">
              <span className="text-slate-400">PT: </span>
              <span className="text-slate-700 font-medium">{cp.leader_name}</span>
            </div>
          </div>
        ))}
      </div>

      <ModalShell
        open={Boolean(editing)}
        title={isNew ? 'Thêm Lớp / Chi đội mới' : `Cập nhật Sổ Lớp ${editing?.class_name}`}
        subtitle="Số liệu sĩ số tự động đồng bộ lên KPI toàn Liên đội và Báo cáo tổng hợp"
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
                  disabled={!isNew}
                  onChange={(e) => handleField('campus_id', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                >
                  {campuses.map((c) => (
                    <option key={c.campus_id} value={c.campus_id}>
                      {c.campus_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Khối lớp</label>
                <select
                  value={editing.grade}
                  onChange={(e) => handleField('grade', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {[1, 2, 3, 4, 5].map((g) => (
                    <option key={g} value={g}>
                      Khối {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tên lớp *</label>
                <input
                  type="text"
                  value={editing.class_name}
                  onChange={(e) => handleField('class_name', e.target.value)}
                  placeholder="VD: 4A1"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Giáo viên chủ nhiệm *</label>
                <input
                  type="text"
                  value={editing.gvcn}
                  onChange={(e) => handleField('gvcn', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Chi đội trưởng / Sao trưởng</label>
                <input
                  type="text"
                  value={editing.bch_leader}
                  onChange={(e) => handleField('bch_leader', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tổng sĩ số</label>
                <input
                  type="number"
                  min={0}
                  value={editing.student_count}
                  onChange={(e) => handleField('student_count', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Số Đội viên</label>
                <input
                  type="number"
                  min={0}
                  max={editing.student_count}
                  value={editing.doi_vien_count}
                  onChange={(e) => handleField('doi_vien_count', Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Số Nhi đồng (tự tính)</label>
                <input
                  type="number"
                  value={editing.nhi_dong_count}
                  readOnly
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-600 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Danh hiệu thi đua</label>
              <select
                value={editing.title_status}
                onChange={(e) => handleField('title_status', e.target.value as ClassUnit['title_status'])}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="Chi đội Mạnh">Chi đội Mạnh</option>
                <option value="Sao Chăm ngoan">Sao Chăm ngoan</option>
                <option value="Đạt chuẩn">Đạt chuẩn</option>
                <option value="Đang phấn đấu">Đang phấn đấu</option>
              </select>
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
                Lưu thông tin lớp
              </button>
            </div>
          </form>
        )}
      </ModalShell>
    </div>
  );
};
