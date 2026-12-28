import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { SchoolConfig, UserAccount } from '../types/doi';
import {
  APPS_SCRIPT_CODE,
  DEPLOYMENT_STEPS,
  GOOGLE_SHEETS_SCHEMA,
  QA_CHECKLIST,
} from '../data/appsScriptTemplate';
import { callAppsScriptApi, downloadTextFile } from '../services/dataService';
import { ConfirmModal } from './CommonUI';

interface SettingsAndAppsScriptViewProps {
  config: SchoolConfig;
  currentUser: UserAccount;
  onSaveConfig: (next: SchoolConfig) => void;
  onResetDatabase: () => void;
}

type SettingsTab = 'config' | 'apps_script' | 'schema' | 'deploy';

export const SettingsAndAppsScriptView: React.FC<SettingsAndAppsScriptViewProps> = ({
  config,
  currentUser,
  onSaveConfig,
  onResetDatabase,
}) => {
  const [tab, setTab] = useState<SettingsTab>('config');
  const [draft, setDraft] = useState<SchoolConfig>({ ...config });
  const [savedNotice, setSavedNotice] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [testingApi, setTestingApi] = useState(false);
  const [apiTestResult, setApiTestResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkedQa, setCheckedQa] = useState<Record<number, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeSchemaSheet, setActiveSchemaSheet] = useState(GOOGLE_SHEETS_SCHEMA[0].sheetName);

  const canModifyConfig = currentUser.role === 'ADMIN_BGH' || currentUser.role === 'TPT_DOI';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(draft);
    setSavedNotice('Đã lưu cấu hình Liên đội và đồng bộ biểu mẫu A4.');
    setTimeout(() => setSavedNotice(''), 3500);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      downloadTextFile('AppsScript_Setup_And_API.gs', APPS_SCRIPT_CODE);
    }
  };

  const handleDownloadGs = () => {
    downloadTextFile('AppsScript_Setup_And_API.gs', APPS_SCRIPT_CODE);
  };

  const handleTestConnection = async () => {
    setTestingApi(true);
    setApiTestResult(null);
    const res = await callAppsScriptApi(draft.apps_script_url, 'ping', {}, currentUser.email);
    setTestingApi(false);
    setApiTestResult({
      ok: res.ok,
      text: res.ok
        ? 'Kết nối Google Apps Script Web App thành công! Bạn có thể bật chế độ đồng bộ trực tiếp.'
        : res.message || 'Không kết nối được tới Apps Script Web App.',
    });
  };

  const currentSchema =
    GOOGLE_SHEETS_SCHEMA.find((s) => s.sheetName === activeSchemaSheet) || GOOGLE_SHEETS_SCHEMA[0];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Cấu hình Liên đội, CSDL Google Sheets & Google Apps Script
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Thiết lập thông tin trường, kết nối Web App URL (mặc định dùng dữ liệu mẫu nội bộ khi chưa gắn URL) và tải trọn bộ mã nguồn backend Code.gs
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
        <button
          type="button"
          onClick={() => setTab('config')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'config' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Cấu hình & Kết nối API
        </button>
        <button
          type="button"
          onClick={() => setTab('apps_script')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'apps_script' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Mã nguồn Code.gs (Apps Script)
        </button>
        <button
          type="button"
          onClick={() => setTab('schema')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'schema' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Cấu trúc 10 Sheet Google Sheets
        </button>
        <button
          type="button"
          onClick={() => setTab('deploy')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'deploy' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Hướng dẫn Triển khai & Kiểm thử
        </button>
      </div>

      {/* TAB 1: CONFIG & API BRIDGE */}
      {tab === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSave} className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Thông tin Hồ sơ Liên đội (Sheet CONFIG)</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Hiển thị trực tiếp trên tiêu đề Báo cáo A4, Biên bản kiểm tra và file Word xuất ra
                </p>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Đã lưu
                </span>
              )}
            </div>

            {!canModifyConfig && (
              <div className="p-3 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg">
                Vai trò hiện tại ({currentUser.role_label}) chỉ có quyền xem cấu hình. Chuyển sang vai trò Hiệu trưởng hoặc TPT Đội để chỉnh sửa.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hội đồng Đội cấp trên</label>
                <input
                  type="text"
                  disabled={!canModifyConfig}
                  value={draft.superior_council}
                  onChange={(e) => setDraft({ ...draft, superior_council: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tên Liên đội</label>
                <input
                  type="text"
                  disabled={!canModifyConfig}
                  value={draft.lien_doi_name}
                  onChange={(e) => setDraft({ ...draft, lien_doi_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tên trường Tiểu học</label>
                <input
                  type="text"
                  disabled={!canModifyConfig}
                  value={draft.school_name}
                  onChange={(e) => setDraft({ ...draft, school_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Địa danh ban hành văn bản</label>
                <input
                  type="text"
                  disabled={!canModifyConfig}
                  value={draft.district_name}
                  onChange={(e) => setDraft({ ...draft, district_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Hiệu trưởng (Ký duyệt)</label>
                <input
                  type="text"
                  disabled={!canModifyConfig}
                  value={draft.principal_name}
                  onChange={(e) => setDraft({ ...draft, principal_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Giáo viên TPT Đội</label>
                <input
                  type="text"
                  disabled={!canModifyConfig}
                  value={draft.tpt_name}
                  onChange={(e) => setDraft({ ...draft, tpt_name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Chủ đề năm học</label>
              <input
                type="text"
                disabled={!canModifyConfig}
                value={draft.motto_year}
                onChange={(e) => setDraft({ ...draft, motto_year: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
              />
            </div>

            <div className="pt-3 border-t border-slate-100">
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Google Apps Script Web App URL (tùy chọn khi triển khai thực tế)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  disabled={!canModifyConfig}
                  value={draft.apps_script_url}
                  onChange={(e) => setDraft({ ...draft, apps_script_url: e.target.value })}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="flex-1 px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testingApi || !draft.apps_script_url.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingApi ? 'animate-spin' : ''}`} />
                  Kiểm tra kết nối
                </button>
              </div>
              {apiTestResult && (
                <p
                  className={`mt-2 text-xs font-medium ${
                    apiTestResult.ok ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {apiTestResult.text}
                </p>
              )}
              <label className="mt-3 inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!canModifyConfig || !draft.apps_script_url.trim()}
                  checked={draft.use_live_api}
                  onChange={(e) => setDraft({ ...draft, use_live_api: e.target.checked })}
                  className="rounded border-slate-300 text-[#C81E1E]"
                />
                <span>
                  Bật đồng bộ trực tiếp Google Sheets (nếu bỏ chọn, ứng dụng chạy chế độ dữ liệu cục bộ để xem trước & thử nghiệm)
                </span>
              </label>
            </div>

            {canModifyConfig && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg"
                >
                  Lưu cấu hình
                </button>
              </div>
            )}
          </form>

          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">Chế độ Dữ liệu Hiện tại</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {config.use_live_api && config.apps_script_url
                  ? 'Đang kết nối trực tiếp tới Google Apps Script Web App.'
                  : 'Đang chạy chế độ dữ liệu mẫu đầy đủ (71 lớp, 1.894 học sinh across Điểm chính & 4 Phân hiệu) và lưu tự động trên trình duyệt.'}
              </p>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Khôi phục dữ liệu mẫu ban đầu
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900">Nguyên tắc Bảo mật & Lưu trữ</h3>
              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc pl-4">
                <li>Phân quyền hai lớp tại giao diện và Apps Script đối chiếu sheet USERS.</li>
                <li>Không lưu số CCCD, địa chỉ nhà riêng hay số điện thoại phụ huynh trong bảng tính dùng chung.</li>
                <li>Không chia sẻ công khai Google Sheet gốc; chỉ chia sẻ qua Web App nội bộ.</li>
                <li>Luôn lưu bản in giấy có chữ ký sống và con dấu đỏ theo quy định nhà trường.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPS SCRIPT CODE */}
      {tab === 'apps_script' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 font-mono">AppsScript_Setup_And_API.gs</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Gồm đầy đủ setupDatabase(), doGet/doPost, apiRouter(), getDashboardSummary(), upsertRecord(), exportSummaryDoc(), LockService & AUDIT_LOGS
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                {copiedCode ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                {copiedCode ? 'Đã sao chép' : 'Sao chép Code.gs'}
              </button>
              <button
                type="button"
                onClick={handleDownloadGs}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Tải file .gs
              </button>
            </div>
          </div>
          <pre className="p-5 bg-slate-950 text-slate-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-[600px]">
            <code>{APPS_SCRIPT_CODE}</code>
          </pre>
        </div>
      )}

      {/* TAB 3: GOOGLE SHEETS SCHEMA */}
      {tab === 'schema' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
          <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-1">
            {GOOGLE_SHEETS_SCHEMA.map((s) => (
              <button
                key={s.sheetName}
                type="button"
                onClick={() => setActiveSchemaSheet(s.sheetName)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                  activeSchemaSheet === s.sheetName
                    ? 'bg-red-50 text-[#C81E1E] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="font-mono text-xs">{s.sheetName}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 truncate">{s.vietnameseTitle}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  <span className="font-mono text-[#C81E1E] mr-2">{currentSchema.sheetName}</span>
                  {currentSchema.vietnameseTitle}
                </h3>
                <span className="font-mono text-xs text-slate-500">
                  PK: {currentSchema.primaryKey}
                  {currentSchema.foreignKeys.length > 0 && ` · FK: ${currentSchema.foreignKeys.join(', ')}`}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{currentSchema.validationNote}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Tên cột</th>
                    <th className="py-2.5 px-4">Kiểu dữ liệu</th>
                    <th className="py-2.5 px-4">Khóa / Quy tắc hợp lệ</th>
                    <th className="py-2.5 px-4">Mô tả nghiệp vụ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {currentSchema.columns.map((col) => (
                    <tr key={col.name}>
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {col.name}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">{col.type}</td>
                      <td className="py-2.5 px-4 font-mono text-emerald-700">{col.keyOrRule}</td>
                      <td className="py-2.5 px-4 text-slate-700">{col.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DEPLOYMENT & QA GUIDE */}
      {tab === 'deploy' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-slate-900">
              Quy trình Triển khai Thực tế trên Google Sheets & Apps Script
            </h3>
            <div className="divide-y divide-slate-100">
              {DEPLOYMENT_STEPS.map((item) => (
                <div key={item.step} className="py-4 first:pt-0 last:pb-0">
                  <div className="text-sm font-semibold text-slate-900">
                    <span className="font-mono text-[#C81E1E] mr-2">{item.step}.</span>
                    {item.title}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.details}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Checklist Kiểm thử Trước khi Vận hành</h3>
            <div className="space-y-3">
              {QA_CHECKLIST.map((item, idx) => (
                <label key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer leading-relaxed">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedQa[idx])}
                    onChange={(e) => setCheckedQa({ ...checkedQa, [idx]: e.target.checked })}
                    className="mt-0.5 rounded border-slate-300 text-emerald-700"
                  />
                  <span className={checkedQa[idx] ? 'line-through text-slate-400' : ''}>{item}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmReset}
        title="Khôi phục dữ liệu mẫu ban đầu?"
        message="Mọi bản ghi bạn vừa thêm hoặc chỉnh sửa trên trình duyệt sẽ được đưa về bộ dữ liệu mẫu chuẩn 71 lớp và 1.894 học sinh."
        confirmLabel="Khôi phục dữ liệu"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          onResetDatabase();
          setConfirmReset(false);
        }}
      />
    </div>
  );
};
