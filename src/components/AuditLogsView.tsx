import React, { useMemo, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { AuditAction, AuditLogRecord } from '../types/doi';
import { exportToExcelCSV } from '../services/dataService';
import { EmptyState } from './CommonUI';

interface AuditLogsViewProps {
  logs: AuditLogRecord[];
  onLogExport: (detail: string) => void;
}

const ACTIONS: Array<'ALL' | AuditAction> = ['ALL', 'CREATE', 'UPDATE', 'APPROVE', 'DELETE', 'EXPORT', 'CONFIG'];

const ACTION_LABELS: Record<AuditAction, { label: string; color: string }> = {
  CREATE: { label: 'Tạo mới', color: 'text-emerald-700' },
  UPDATE: { label: 'Cập nhật', color: 'text-sky-700' },
  APPROVE: { label: 'Phê duyệt', color: 'text-emerald-800' },
  DELETE: { label: 'Xóa bản ghi', color: 'text-red-700' },
  EXPORT: { label: 'Xuất báo cáo', color: 'text-amber-700' },
  CONFIG: { label: 'Cấu hình', color: 'text-slate-700' },
};

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ logs, onLogExport }) => {
  const [actionFilter, setActionFilter] = useState<'ALL' | AuditAction>('ALL');

  const filtered = useMemo(() => {
    if (actionFilter === 'ALL') return logs;
    return logs.filter((l) => l.action === actionFilter);
  }, [logs, actionFilter]);

  const handleExport = () => {
    exportToExcelCSV(
      `NhatKy_HeThong_AUDIT_LOGS`,
      ['Mã Log', 'Thời gian (GMT+7)', 'Email người dùng', 'Vai trò', 'Thao tác', 'Bảng dữ liệu', 'Mã bản ghi', 'Chi tiết'],
      filtered.map((l) => [
        l.log_id,
        l.timestamp,
        l.user_email,
        l.role,
        l.action,
        l.entity,
        l.record_id,
        l.detail,
      ])
    );
    onLogExport(`Xuất Nhật ký hệ thống AUDIT_LOGS (${filtered.length} dòng).`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Nhật ký Thao tác Hệ thống (AUDIT_LOGS)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Ghi nhận không thể chỉnh sửa mọi thao tác thêm, sửa, xóa, phê duyệt và xuất báo cáo theo múi giờ Asia/Ho_Chi_Minh
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
          Xuất nhật ký Excel
        </button>
      </div>

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        {ACTIONS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setActionFilter(a)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              actionFilter === a ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {a === 'ALL' ? 'Tất cả thao tác' : ACTION_LABELS[a].label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Chưa có dòng nhật ký phù hợp"
          description="Mọi thay đổi dữ liệu trong ứng dụng sẽ tự động được ghi nhận tại đây."
        />
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Thời gian (GMT+7)</th>
                  <th className="py-3 px-4">Tài khoản & Vai trò</th>
                  <th className="py-3 px-4">Thao tác</th>
                  <th className="py-3 px-4">Bảng / Mã</th>
                  <th className="py-3 px-4">Chi tiết thay đổi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((log) => {
                  const meta = ACTION_LABELS[log.action];
                  return (
                    <tr key={log.log_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-slate-600 tabular-nums">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-xs font-medium text-slate-900">{log.user_email}</div>
                        <div className="font-mono text-[11px] text-slate-400">{log.role}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold">
                        <span className={meta.color}>{meta.label}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="font-mono text-xs text-slate-800">{log.entity}</div>
                        <div className="font-mono text-[11px] text-slate-400">{log.record_id}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700 leading-relaxed max-w-md">
                        {log.detail}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
