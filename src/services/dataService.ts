import {
  DoiDatabase,
  RecordStatus,
  UserAccount,
} from '../types/doi';
import { createInitialDatabase } from '../data/seedData';

const STORAGE_KEY = 'so_cong_tac_doi_db_v1';

export function formatVietnamTimestamp(date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value || '00';
    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
  } catch {
    return date.toISOString().replace('T', ' ').slice(0, 19);
  }
}

export function formatDateVN(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatCurrencyVN(amount: number): string {
  if (!amount) return '—';
  return `${amount.toLocaleString('vi-VN')} đ`;
}

export function loadLocalDatabase(): DoiDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialDatabase();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as DoiDatabase;
    if (!parsed || !Array.isArray(parsed.campuses) || !Array.isArray(parsed.classes)) {
      const seed = createInitialDatabase();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    let migrated = false;
    if (parsed.config?.school_name === 'Trường Tiểu học Lê Văn Tám') {
      parsed.config.school_name = 'Trường Tiểu học Phương Bình';
      migrated = true;
    }
    if (parsed.config?.lien_doi_name === 'Liên đội Trường Tiểu học Lê Văn Tám') {
      parsed.config.lien_doi_name = 'Liên đội Trường Tiểu học Phương Bình';
      migrated = true;
    }
    if (parsed.config?.tpt_name === 'Cô Trần Thị Thu Hà') {
      parsed.config.tpt_name = 'Cô Huỳnh Anh Thư';
      migrated = true;
    }
    if (parsed.config?.principal_name === 'Thầy Nguyễn Hoàng Minh') {
      parsed.config.principal_name = 'Thầy Nguyễn Hải Triều';
      migrated = true;
    }
    if (Array.isArray(parsed.users)) {
      parsed.users = parsed.users.map((u) => {
        if (u.user_id === 'USR-01' && u.full_name === 'Cô Trần Thị Thu Hà') {
          migrated = true;
          return { ...u, full_name: 'Cô Huỳnh Anh Thư' };
        }
        if (u.user_id === 'USR-02' && u.full_name === 'Thầy Nguyễn Hoàng Minh') {
          migrated = true;
          return { ...u, full_name: 'Thầy Nguyễn Hải Triều' };
        }
        if (u.user_id === 'USR-03' && u.full_name === 'Thầy Lê Quang Vinh') {
          migrated = true;
          return { ...u, full_name: 'Thầy Trần Quốc Kết' };
        }
        return u;
      });
    }
    if (parsed.config?.school_year === '2025-2026') {
      parsed.config.school_year = '2026-2027';
      parsed.plans = (parsed.plans || []).map((p) =>
        p.school_year === '2025-2026' ? { ...p, school_year: '2026-2027' } : p
      );
      parsed.activities = (parsed.activities || []).map((a) =>
        a.school_year === '2025-2026' ? { ...a, school_year: '2026-2027' } : a
      );
      parsed.contests = (parsed.contests || []).map((c) =>
        c.school_year === '2025-2026' ? { ...c, school_year: '2026-2027' } : c
      );
      parsed.rewards = (parsed.rewards || []).map((r) =>
        r.school_year === '2025-2026' ? { ...r, school_year: '2026-2027' } : r
      );
      parsed.classes = (parsed.classes || []).map((c) =>
        c.school_year === '2025-2026' ? { ...c, school_year: '2026-2027' } : c
      );
      migrated = true;
    }
    const oldChiDoiCount = parsed.classes.filter((c) => c.type === 'Chi đội').length;
    if (parsed.classes.length === 71 && oldChiDoiCount === 26) {
      parsed.classes = createInitialDatabase().classes;
      migrated = true;
    }
    const ph1Classes = parsed.classes.filter((c) => c.campus_id === 'PH1');
    if (ph1Classes.length === 12) {
      const freshPh1 = createInitialDatabase().classes.filter((c) => c.campus_id === 'PH1');
      parsed.classes = [
        ...parsed.classes.filter((c) => c.campus_id !== 'PH1'),
        ...freshPh1,
      ];
      migrated = true;
    }
    const ph2Classes = parsed.classes.filter((c) => c.campus_id === 'PH2');
    if (ph2Classes.length === 11) {
      const freshPh2 = createInitialDatabase().classes.filter((c) => c.campus_id === 'PH2');
      parsed.classes = [
        ...parsed.classes.filter((c) => c.campus_id !== 'PH2'),
        ...freshPh2,
      ];
      migrated = true;
    }
    if (Array.isArray(parsed.campuses)) {
      parsed.campuses = parsed.campuses.map((c) => {
        if (c.campus_id === 'DC' && c.leader_name === 'Cô Trần Thị Thu Hà') {
          migrated = true;
          return { ...c, leader_name: 'Cô Huỳnh Anh Thư' };
        }
        if (c.campus_id === 'PH1' && c.leader_name === 'Thầy Lê Quang Vinh') {
          migrated = true;
          return { ...c, leader_name: 'Thầy Trần Quốc Kết' };
        }
        if (c.campus_id === 'PH2' && c.leader_name === 'Cô Võ Thị Thanh Tuyền') {
          migrated = true;
          return { ...c, leader_name: 'Cô Nguyễn Hiền Lê' };
        }
        if (c.campus_id === 'PH3' && c.leader_name === 'Thầy Đặng Hữu Phước') {
          migrated = true;
          return { ...c, leader_name: 'Cô Nguyễn Thị Anh Đào' };
        }
        if (c.campus_id === 'PH4' && c.leader_name === 'Cô Huỳnh Mỹ Duyên') {
          migrated = true;
          return { ...c, leader_name: 'Thầy Nguyễn Văn Hiệu' };
        }
        return c;
      });
    }
    if (Array.isArray(parsed.plans)) {
      parsed.plans = parsed.plans.map((p) => {
        if (p.owner === 'Cô Trần Thị Thu Hà') {
          migrated = true;
          return { ...p, owner: 'Cô Huỳnh Anh Thư' };
        }
        if (p.owner === 'Thầy Lê Quang Vinh') {
          migrated = true;
          return { ...p, owner: 'Thầy Trần Quốc Kết' };
        }
        if (p.owner === 'Cô Võ Thị Thanh Tuyền') {
          migrated = true;
          return { ...p, owner: 'Cô Nguyễn Hiền Lê' };
        }
        if (p.owner === 'Thầy Đặng Hữu Phước') {
          migrated = true;
          return { ...p, owner: 'Cô Nguyễn Thị Anh Đào' };
        }
        if (p.owner === 'Cô Huỳnh Mỹ Duyên') {
          migrated = true;
          return { ...p, owner: 'Thầy Nguyễn Văn Hiệu' };
        }
        return p;
      });
    }
    if (Array.isArray(parsed.activities)) {
      parsed.activities = parsed.activities.map((a) => {
        if (a.created_by === 'Cô Trần Thị Thu Hà') {
          migrated = true;
          return { ...a, created_by: 'Cô Huỳnh Anh Thư' };
        }
        if (a.created_by === 'Thầy Lê Quang Vinh') {
          migrated = true;
          return { ...a, created_by: 'Thầy Trần Quốc Kết' };
        }
        if (a.created_by === 'Cô Võ Thị Thanh Tuyền') {
          migrated = true;
          return { ...a, created_by: 'Cô Nguyễn Hiền Lê' };
        }
        if (a.created_by === 'Thầy Đặng Hữu Phước') {
          migrated = true;
          return { ...a, created_by: 'Cô Nguyễn Thị Anh Đào' };
        }
        if (a.created_by === 'Cô Huỳnh Mỹ Duyên') {
          migrated = true;
          return { ...a, created_by: 'Thầy Nguyễn Văn Hiệu' };
        }
        return a;
      });
    }
    if (Array.isArray(parsed.users) && !parsed.users.some((u) => u.user_id === 'USR-05')) {
      parsed.users.push({
        user_id: 'USR-05',
        email: 'phanhieu2@thlevantam.edu.vn',
        full_name: 'Cô Nguyễn Hiền Lê',
        role: 'PHAN_HIEU',
        role_label: 'Phụ trách Phân hiệu 2',
        campus_id: 'PH2',
        active: true,
      });
      migrated = true;
    }
    if (Array.isArray(parsed.users) && !parsed.users.some((u) => u.user_id === 'USR-06')) {
      parsed.users.push({
        user_id: 'USR-06',
        email: 'phanhieu4@thlevantam.edu.vn',
        full_name: 'Thầy Nguyễn Văn Hiệu',
        role: 'PHAN_HIEU',
        role_label: 'Phụ trách Phân hiệu 4',
        campus_id: 'PH4',
        active: true,
      });
      migrated = true;
    }
    if (Array.isArray(parsed.users) && !parsed.users.some((u) => u.user_id === 'USR-07')) {
      parsed.users.push({
        user_id: 'USR-07',
        email: 'phanhieu3@thlevantam.edu.vn',
        full_name: 'Cô Nguyễn Thị Anh Đào',
        role: 'PHAN_HIEU',
        role_label: 'Phụ trách Phân hiệu 3',
        campus_id: 'PH3',
        active: true,
      });
      migrated = true;
    }
    if (migrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return createInitialDatabase();
  }
}

export function saveLocalDatabase(db: DoiDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Storage quota fallback silently ignored
  }
}

export function resetLocalDatabase(): DoiDatabase {
  const seed = createInitialDatabase();
  saveLocalDatabase(seed);
  return seed;
}

// RBAC Permission Helpers matching Code.gs server rules
export function canApproveRecord(user: UserAccount): boolean {
  return user.role === 'ADMIN_BGH' || user.role === 'TPT_DOI';
}

export function canEditRecord(
  user: UserAccount,
  recordCampusId: string,
  status?: RecordStatus
): boolean {
  const isLocked = status === 'Đã duyệt' || status === 'Đã nộp';
  if (user.role === 'ADMIN_BGH') return true;
  if (user.role === 'TPT_DOI') return true;
  if (user.role === 'PHAN_HIEU') {
    if (isLocked) return false;
    return user.campus_id === recordCampusId;
  }
  if (user.role === 'GVCN') {
    if (isLocked) return false;
    return user.campus_id === recordCampusId;
  }
  return false;
}

export function canDeleteRecord(
  user: UserAccount,
  recordCampusId: string,
  status?: RecordStatus
): boolean {
  const isLocked = status === 'Đã duyệt' || status === 'Đã nộp';
  if (user.role === 'ADMIN_BGH') return true;
  if (user.role === 'TPT_DOI') return !isLocked || true;
  if (user.role === 'PHAN_HIEU') {
    return !isLocked && user.campus_id === recordCampusId;
  }
  return false;
}

export function canCreateInCampus(user: UserAccount, campusId: string): boolean {
  if (user.role === 'ADMIN_BGH' || user.role === 'TPT_DOI') return true;
  return user.campus_id === campusId;
}

export function generateNextId(prefix: string, existingIds: string[]): string {
  const year = new Date().getFullYear();
  let maxNum = 0;
  for (const id of existingIds) {
    const match = id.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${year}-${String(maxNum + 1).padStart(3, '0')}`;
}

export function isValidDriveOrHttpUrl(url: string): boolean {
  if (!url.trim()) return true;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Live Apps Script Web App Bridge (when URL is configured)
export interface AppsScriptResponse<T = unknown> {
  ok: boolean;
  data?: T;
  message?: string;
}

export async function callAppsScriptApi<T = unknown>(
  webAppUrl: string,
  action: string,
  payload: Record<string, unknown>,
  userEmail: string
): Promise<AppsScriptResponse<T>> {
  if (!webAppUrl || !webAppUrl.trim().startsWith('https://script.google.com/')) {
    return {
      ok: false,
      message: 'URL Web App Google Apps Script chưa hợp lệ (phải bắt đầu bằng https://script.google.com/).',
    };
  }
  try {
    const response = await fetch(webAppUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, payload, userEmail }),
    });
    if (!response.ok) {
      return { ok: false, message: `Lỗi HTTP ${response.status} từ Apps Script.` };
    }
    const json = (await response.json()) as AppsScriptResponse<T>;
    return json;
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? `Không thể kết nối Apps Script: ${err.message}`
          : 'Không thể kết nối tới Google Apps Script Web App.',
    };
  }
}

// Export Excel-compatible CSV (UTF-8 BOM so Vietnamese diacritics open cleanly in Microsoft Excel)
export function exportToExcelCSV(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

// Export Word-ready .doc file preserving Vietnamese A4 administrative formatting
export function exportToWordDoc(filename: string, htmlBody: string): void {
  const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40" lang="vi">
<head>
  <meta charset="utf-8" />
  <title>${filename}</title>
  <style>
    @page { size: A4; margin: 2cm 2cm 2cm 2.5cm; }
    body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.45; color: #000; }
    table { width: 100%; border-collapse: collapse; margin: 10pt 0; }
    th, td { border: 1px solid #000; padding: 5pt 6pt; font-size: 12pt; vertical-align: top; }
    th { background: #f3f4f6; font-weight: bold; text-align: center; }
    .no-border, .no-border td { border: none !important; padding: 2pt 4pt; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .font-bold { font-weight: bold; }
    .italic { font-style: italic; }
  </style>
</head>
<body>${htmlBody}</body>
</html>`;
  const blob = new Blob(['\uFEFF' + docHtml], { type: 'application/msword;charset=utf-8' });
  triggerDownload(blob, filename.endsWith('.doc') ? filename : `${filename}.doc`);
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  triggerDownload(blob, filename);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
