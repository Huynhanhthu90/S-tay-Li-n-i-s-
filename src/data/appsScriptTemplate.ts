export interface SheetColumnSpec {
  name: string;
  type: string;
  keyOrRule: string;
  description: string;
}

export interface SheetSchemaSpec {
  sheetName: string;
  vietnameseTitle: string;
  primaryKey: string;
  foreignKeys: string[];
  validationNote: string;
  columns: SheetColumnSpec[];
}

export const GOOGLE_SHEETS_SCHEMA: SheetSchemaSpec[] = [
  {
    sheetName: 'CONFIG',
    vietnameseTitle: 'Cấu hình Liên đội & Năm học',
    primaryKey: 'key',
    foreignKeys: [],
    validationNote: 'Chỉ ADMIN_BGH và TPT_DOI được sửa; khóa cột A để bảo toàn tên khóa cấu hình.',
    columns: [
      { name: 'key', type: 'TEXT', keyOrRule: 'PK (Unique)', description: 'Mã khóa (school_year, school_name, lien_doi_name, principal_name, tpt_name...)' },
      { name: 'value', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Giá trị cấu hình hiện hành' },
      { name: 'note', type: 'TEXT', keyOrRule: 'Optional', description: 'Ghi chú giải thích sử dụng trong biểu mẫu A4' },
    ],
  },
  {
    sheetName: 'USERS',
    vietnameseTitle: 'Phân quyền Người dùng (RBAC)',
    primaryKey: 'user_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id'],
    validationNote: 'Data Validation cột role ∈ {ADMIN_BGH, TPT_DOI, PHAN_HIEU, GVCN}; cột active ∈ {TRUE, FALSE}.',
    columns: [
      { name: 'user_id', type: 'TEXT', keyOrRule: 'PK', description: 'Mã người dùng (USR-01...)' },
      { name: 'email', type: 'EMAIL', keyOrRule: 'UNIQUE, NOT NULL', description: 'Email Google đối chiếu Session.getActiveUser().getEmail()' },
      { name: 'full_name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Họ và tên cán bộ / giáo viên' },
      { name: 'role', type: 'ENUM', keyOrRule: 'ADMIN_BGH | TPT_DOI | PHAN_HIEU | GVCN', description: 'Vai trò phân quyền nghiệp vụ' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK / ALL', description: 'Phạm vi điểm trường được phép thao tác' },
      { name: 'class_id', type: 'TEXT', keyOrRule: 'Optional FK', description: 'Mã lớp chủ nhiệm (nếu là GVCN)' },
      { name: 'active', type: 'BOOLEAN', keyOrRule: 'TRUE | FALSE', description: 'Trạng thái kích hoạt tài khoản' },
    ],
  },
  {
    sheetName: 'CAMPUSES',
    vietnameseTitle: 'Danh mục Điểm chính & Các Phân hiệu',
    primaryKey: 'campus_id',
    foreignKeys: [],
    validationNote: 'Chuẩn hóa mã DC (Điểm chính), PH1..PH4 (Phân hiệu 1..4).',
    columns: [
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'PK', description: 'Mã điểm trường (DC, PH1, PH2, PH3, PH4)' },
      { name: 'campus_name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Tên đầy đủ điểm trường' },
      { name: 'leader_name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Giáo viên phụ trách công tác Đội tại điểm trường' },
      { name: 'phone', type: 'TEXT', keyOrRule: 'Optional', description: 'Số điện thoại liên hệ' },
      { name: 'address', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Địa chỉ điểm trường / phân hiệu' },
    ],
  },
  {
    sheetName: 'CLASSES',
    vietnameseTitle: 'Sổ Chi đội & Sao Nhi đồng (71 lớp)',
    primaryKey: 'class_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id'],
    validationNote: 'Data Validation cột type ∈ {Chi đội, Sao Nhi đồng}; grade ∈ {1,2,3,4,5}; công thức đối chiếu sĩ số: =doi_vien_count + nhi_dong_count.',
    columns: [
      { name: 'class_id', type: 'TEXT', keyOrRule: 'PK', description: 'Mã lớp chuẩn hóa (CLS-DC-4A1...)' },
      { name: 'school_year', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Năm học (2025-2026)' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK -> CAMPUSES', description: 'Điểm chính hoặc Phân hiệu trực thuộc' },
      { name: 'grade', type: 'NUMBER', keyOrRule: '1..5', description: 'Khối lớp Tiểu học' },
      { name: 'class_name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Tên lớp (1A1..5E1)' },
      { name: 'type', type: 'ENUM', keyOrRule: 'Chi đội | Sao Nhi đồng', description: 'Khối 4-5: Chi đội; Khối 1-3: Sao Nhi đồng' },
      { name: 'gvcn', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Giáo viên chủ nhiệm / Phụ trách Sao' },
      { name: 'student_count', type: 'NUMBER', keyOrRule: '>= 0', description: 'Tổng sĩ số học sinh' },
      { name: 'doi_vien_count', type: 'NUMBER', keyOrRule: '<= student_count', description: 'Số lượng Đội viên TNTP Hồ Chí Minh' },
      { name: 'nhi_dong_count', type: 'NUMBER', keyOrRule: '= student_count - doi_vien_count', description: 'Số lượng Nhi đồng' },
      { name: 'bch_leader', type: 'TEXT', keyOrRule: 'Optional', description: 'Chi đội trưởng / Sao trưởng tiêu biểu' },
      { name: 'title_status', type: 'ENUM', keyOrRule: 'Chi đội Mạnh | Sao Chăm ngoan | Đạt chuẩn | Đang phấn đấu', description: 'Danh hiệu thi đua đăng ký / đạt được' },
    ],
  },
  {
    sheetName: 'STUDENTS',
    vietnameseTitle: 'Danh sách Ban Chỉ huy & Đội viên nòng cốt',
    primaryKey: 'student_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id', 'class_id -> CLASSES.class_id'],
    validationNote: 'Tuân thủ tối giản dữ liệu cá nhân: không lưu CCCD/địa chỉ nhà/SĐT riêng phụ huynh trong Sheet dùng chung.',
    columns: [
      { name: 'student_id', type: 'TEXT', keyOrRule: 'PK', description: 'Mã nội bộ (HS-2025-001)' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK -> CAMPUSES', description: 'Điểm trường' },
      { name: 'class_id', type: 'TEXT', keyOrRule: 'FK -> CLASSES', description: 'Chi đội / Lớp' },
      { name: 'full_name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Họ và tên học sinh' },
      { name: 'role_in_team', type: 'ENUM', keyOrRule: 'Liên đội trưởng | Liên đội phó | Chi đội trưởng | Đội viên | Nhi đồng', description: 'Chức vụ trong Đội' },
      { name: 'admission_date', type: 'DATE', keyOrRule: 'YYYY-MM-DD', description: 'Ngày kết nạp Đội (nếu là Đội viên)' },
    ],
  },
  {
    sheetName: 'PLANS',
    vietnameseTitle: 'Kế hoạch Năm học & Chủ điểm Tháng',
    primaryKey: 'plan_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id'],
    validationNote: 'Data Validation cột status ∈ {Nháp, Trình duyệt, Đã duyệt, Đã nộp}; bản ghi Đã duyệt/Đã nộp tự động khóa với vai trò PHAN_HIEU/GVCN.',
    columns: [
      { name: 'plan_id', type: 'TEXT', keyOrRule: 'PK (Auto)', description: 'Mã hồ sơ kế hoạch tự sinh (KH-2025-001)' },
      { name: 'school_year', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Năm học' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK -> CAMPUSES', description: 'Điểm triển khai' },
      { name: 'month_topic', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Chủ điểm tháng theo năm học' },
      { name: 'doc_number', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Số hiệu văn bản hành chính (01/KH-LĐ)' },
      { name: 'title', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Tên kế hoạch' },
      { name: 'start_date', type: 'DATE', keyOrRule: 'YYYY-MM-DD', description: 'Ngày bắt đầu' },
      { name: 'end_date', type: 'DATE', keyOrRule: '>= start_date', description: 'Ngày kết thúc' },
      { name: 'owner', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Người phụ trách triển khai' },
      { name: 'status', type: 'ENUM', keyOrRule: 'Nháp | Trình duyệt | Đã duyệt | Đã nộp', description: 'Trạng thái phê duyệt' },
      { name: 'progress_pct', type: 'NUMBER', keyOrRule: '0..100', description: 'Tỷ lệ hoàn thành (%)' },
      { name: 'drive_link', type: 'URL', keyOrRule: 'https://...', description: 'Đường dẫn hồ sơ ký duyệt / minh chứng Drive' },
      { name: 'notes', type: 'TEXT', keyOrRule: 'Optional', description: 'Ghi chú triển khai' },
    ],
  },
  {
    sheetName: 'ACTIVITIES',
    vietnameseTitle: 'Nhật ký Hoạt động (SHDC / Phát thanh / Phong trào)',
    primaryKey: 'act_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id'],
    validationNote: 'Data Validation cột category ∈ {SHDC, Phát thanh, Phong trào, Cuộc thi}; status ∈ {Nháp, Trình duyệt, Đã duyệt, Đã nộp}.',
    columns: [
      { name: 'act_id', type: 'TEXT', keyOrRule: 'PK (Auto)', description: 'Mã hoạt động (HD-2025-001)' },
      { name: 'school_year', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Năm học' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK -> CAMPUSES', description: 'Điểm trường thực hiện' },
      { name: 'date', type: 'DATE', keyOrRule: 'YYYY-MM-DD', description: 'Ngày tổ chức' },
      { name: 'month_topic', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Chủ điểm tháng' },
      { name: 'category', type: 'ENUM', keyOrRule: 'SHDC | Phát thanh | Phong trào | Cuộc thi', description: 'Phân loại hoạt động Đội' },
      { name: 'title', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Tên hoạt động / Nội dung SHDC' },
      { name: 'summary', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Tóm tắt kết quả thực hiện' },
      { name: 'participants', type: 'NUMBER', keyOrRule: '>= 0', description: 'Số lượng học sinh tham gia' },
      { name: 'evidence_url', type: 'URL', keyOrRule: 'https://...', description: 'Link ảnh / biên bản minh chứng Google Drive' },
      { name: 'status', type: 'ENUM', keyOrRule: 'Nháp | Trình duyệt | Đã duyệt | Đã nộp', description: 'Trạng thái duyệt' },
    ],
  },
  {
    sheetName: 'CONTESTS',
    vietnameseTitle: 'Theo dõi Cuộc thi & Phong trào Thi đua',
    primaryKey: 'contest_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id', 'class_id -> CLASSES.class_id'],
    validationNote: 'Tự động tính tỷ lệ hoàn thành = ROUND(submitted_count / target_count * 100, 1).',
    columns: [
      { name: 'contest_id', type: 'TEXT', keyOrRule: 'PK (Auto)', description: 'Mã theo dõi cuộc thi (CT-2025-001)' },
      { name: 'school_year', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Năm học' },
      { name: 'name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Tên cuộc thi / phong trào (UPU, Tem, Kế hoạch nhỏ...)' },
      { name: 'movement_group', type: 'ENUM', keyOrRule: 'Viết thư UPU | Tem Bưu chính | Đọc sách vì tương lai | Kế hoạch nhỏ | Nghìn việc tốt', description: 'Nhóm phong trào trọng tâm' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK -> CAMPUSES', description: 'Điểm trường' },
      { name: 'class_id', type: 'TEXT', keyOrRule: 'FK -> CLASSES', description: 'Lớp / Chi đội đại diện' },
      { name: 'target_count', type: 'NUMBER', keyOrRule: '> 0', description: 'Chỉ tiêu giao' },
      { name: 'submitted_count', type: 'NUMBER', keyOrRule: '>= 0', description: 'Số lượng đã nộp / đạt được' },
      { name: 'unit_label', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Đơn vị tính (bài dự thi, kg giấy vụn, việc tốt...)' },
      { name: 'deadline', type: 'DATE', keyOrRule: 'YYYY-MM-DD', description: 'Hạn nộp cấp Liên đội / Huyện' },
      { name: 'status', type: 'ENUM', keyOrRule: 'Nháp | Trình duyệt | Đã duyệt | Đã nộp', description: 'Trạng thái nộp' },
    ],
  },
  {
    sheetName: 'REWARDS_DISCIPLINE',
    vietnameseTitle: 'Sổ Khen thưởng, Kỷ luật & Hỗ trợ Quỹ Đội',
    primaryKey: 'record_id',
    foreignKeys: ['campus_id -> CAMPUSES.campus_id', 'class_id -> CLASSES.class_id'],
    validationNote: 'Data Validation cột type ∈ {Khen thưởng, Nhắc nhở, Hỗ trợ Quỹ Đội}; lưu số Quyết định / Biên bản đối chiếu bản giấy có dấu đỏ.',
    columns: [
      { name: 'record_id', type: 'TEXT', keyOrRule: 'PK (Auto)', description: 'Mã bản ghi (KT-2025-001)' },
      { name: 'school_year', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Năm học' },
      { name: 'campus_id', type: 'TEXT', keyOrRule: 'FK -> CAMPUSES', description: 'Điểm trường' },
      { name: 'class_id', type: 'TEXT', keyOrRule: 'FK -> CLASSES', description: 'Chi đội / Lớp' },
      { name: 'student_name', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Họ tên học sinh hoặc tập thể lớp' },
      { name: 'type', type: 'ENUM', keyOrRule: 'Khen thưởng | Nhắc nhở | Hỗ trợ Quỹ Đội', description: 'Loại hình ghi nhận' },
      { name: 'reason', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Lý do khen thưởng / nhắc nhở / hỗ trợ' },
      { name: 'date', type: 'DATE', keyOrRule: 'YYYY-MM-DD', description: 'Ngày quyết định' },
      { name: 'decision_ref', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Số Quyết định / Biên bản lưu bản giấy' },
      { name: 'amount_vnd', type: 'NUMBER', keyOrRule: '>= 0', description: 'Kinh phí khen thưởng / hỗ trợ Quỹ Đội (VNĐ)' },
      { name: 'status', type: 'ENUM', keyOrRule: 'Nháp | Trình duyệt | Đã duyệt | Đã nộp', description: 'Trạng thái duyệt' },
    ],
  },
  {
    sheetName: 'AUDIT_LOGS',
    vietnameseTitle: 'Nhật ký Thao tác Hệ thống (Chỉ ghi thêm)',
    primaryKey: 'log_id',
    foreignKeys: [],
    validationNote: 'Bảo vệ Sheet (Protect Sheet): chỉ Apps Script được phép appendRow; không cho sửa hoặc xóa thủ công.',
    columns: [
      { name: 'log_id', type: 'TEXT', keyOrRule: 'PK (Auto)', description: 'Mã nhật ký (LOG-...)' },
      { name: 'timestamp', type: 'DATETIME', keyOrRule: 'Asia/Ho_Chi_Minh', description: 'Thời điểm thao tác chuẩn giờ Việt Nam' },
      { name: 'user_email', type: 'EMAIL', keyOrRule: 'NOT NULL', description: 'Email người thực hiện' },
      { name: 'role', type: 'ENUM', keyOrRule: 'USER ROLE', description: 'Vai trò tại thời điểm thao tác' },
      { name: 'action', type: 'ENUM', keyOrRule: 'CREATE | UPDATE | DELETE | APPROVE | EXPORT | CONFIG', description: 'Loại thao tác' },
      { name: 'entity', type: 'TEXT', keyOrRule: 'SHEET NAME', description: 'Bảng dữ liệu bị tác động' },
      { name: 'record_id', type: 'TEXT', keyOrRule: 'ID', description: 'Mã bản ghi liên quan' },
      { name: 'detail', type: 'TEXT', keyOrRule: 'NOT NULL', description: 'Mô tả chi tiết thay đổi' },
    ],
  },
];

export const APPS_SCRIPT_CODE = `/**
 * ============================================================================
 * SỔ CÔNG TÁC ĐỘI SỐ HÓA — LIÊN ĐỘI TRƯỜNG TIỂU HỌC ĐA ĐIỂM TRƯỜNG
 * File: AppsScript_Setup_And_API.gs (dán vào Extensions > Apps Script)
 * ============================================================================
 * Chức năng:
 *  1. setupDatabase(): Tự động khởi tạo đủ 10 sheet chuẩn quan hệ, định dạng,
 *     đóng băng dòng tiêu đề, Data Validation và dữ liệu mẫu Điểm chính + 4 Phân hiệu.
 *  2. doGet(e) & doPost(e): Phục vụ HTML Web App hoặc JSON API an toàn.
 *  3. apiRouter(action, payload, userEmail): Điều tuyến API kèm RBAC từ sheet USERS.
 *  4. getDashboardSummary(filters, userEmail): Tổng hợp KPI & tiến độ từng Phân hiệu.
 *  5. upsertRecord(sheetName, record, userEmail) & deleteRecord(...): CRUD có LockService.
 *  6. exportSummaryDoc(filters, userEmail): Xuất Google Docs chuẩn thể thức hành chính VN.
 * ============================================================================
 */

const TZ = 'Asia/Ho_Chi_Minh';
const ALLOWED_ROLES = ['ADMIN_BGH', 'TPT_DOI', 'PHAN_HIEU', 'GVCN'];
const STATUS_LIST = ['Nháp', 'Trình duyệt', 'Đã duyệt', 'Đã nộp'];
const LOCKED_STATUSES = ['Đã duyệt', 'Đã nộp'];

const SHEET_DEFINITIONS = {
  CONFIG: ['key', 'value', 'note'],
  USERS: ['user_id', 'email', 'full_name', 'role', 'campus_id', 'class_id', 'active'],
  CAMPUSES: ['campus_id', 'campus_name', 'short_name', 'is_main', 'leader_name', 'phone', 'address'],
  CLASSES: [
    'class_id', 'school_year', 'campus_id', 'grade', 'class_name', 'type',
    'gvcn', 'student_count', 'doi_vien_count', 'nhi_dong_count', 'bch_leader', 'title_status'
  ],
  STUDENTS: ['student_id', 'campus_id', 'class_id', 'full_name', 'role_in_team', 'admission_date'],
  PLANS: [
    'plan_id', 'school_year', 'campus_id', 'month_topic', 'doc_number', 'title',
    'start_date', 'end_date', 'owner', 'status', 'progress_pct', 'drive_link', 'notes'
  ],
  ACTIVITIES: [
    'act_id', 'school_year', 'campus_id', 'date', 'month_topic', 'category',
    'title', 'summary', 'participants', 'evidence_url', 'status', 'created_by'
  ],
  CONTESTS: [
    'contest_id', 'school_year', 'name', 'movement_group', 'campus_id', 'class_id',
    'target_count', 'submitted_count', 'unit_label', 'deadline', 'status', 'evidence_url'
  ],
  REWARDS_DISCIPLINE: [
    'record_id', 'school_year', 'campus_id', 'class_id', 'student_name', 'type',
    'reason', 'date', 'decision_ref', 'amount_vnd', 'status'
  ],
  AUDIT_LOGS: ['log_id', 'timestamp', 'user_email', 'role', 'action', 'entity', 'record_id', 'detail']
};

const PRIMARY_KEY_BY_SHEET = {
  CONFIG: 'key',
  USERS: 'user_id',
  CAMPUSES: 'campus_id',
  CLASSES: 'class_id',
  STUDENTS: 'student_id',
  PLANS: 'plan_id',
  ACTIVITIES: 'act_id',
  CONTESTS: 'contest_id',
  REWARDS_DISCIPLINE: 'record_id',
  AUDIT_LOGS: 'log_id'
};

/**
 * 1. KHỞI TẠO CSDL GOOGLE SHEETS TỰ ĐỘNG
 * Chạy hàm này 1 lần từ trình soạn thảo Apps Script (Run > setupDatabase).
 */
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const activeEmail = getSafeActiveUserEmail() || 'tpt.doi@thlevantam.edu.vn';

  Object.keys(SHEET_DEFINITIONS).forEach(function (sheetName) {
    const headers = SHEET_DEFINITIONS[sheetName];
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }

    // Ghi header nếu sheet trống
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }

    // Định dạng tiêu đề chuẩn hành chính & đóng băng dòng 1
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setBackground('#9B1C1C')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setFontFamily('Arial')
      .setFontSize(10)
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 30);
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  });

  // Thiết lập Data Validation cho các cột danh mục
  applyValidationRule_(ss, 'USERS', 4, ALLOWED_ROLES);
  applyValidationRule_(ss, 'CLASSES', 6, ['Chi đội', 'Sao Nhi đồng']);
  applyValidationRule_(ss, 'CLASSES', 12, ['Chi đội Mạnh', 'Sao Chăm ngoan', 'Đạt chuẩn', 'Đang phấn đấu']);
  applyValidationRule_(ss, 'PLANS', 10, STATUS_LIST);
  applyValidationRule_(ss, 'ACTIVITIES', 6, ['SHDC', 'Phát thanh', 'Phong trào', 'Cuộc thi']);
  applyValidationRule_(ss, 'ACTIVITIES', 11, STATUS_LIST);
  applyValidationRule_(ss, 'CONTESTS', 4, [
    'Viết thư UPU', 'Tem Bưu chính', 'Đọc sách vì tương lai', 'Kế hoạch nhỏ', 'Nghìn việc tốt'
  ]);
  applyValidationRule_(ss, 'CONTESTS', 11, STATUS_LIST);
  applyValidationRule_(ss, 'REWARDS_DISCIPLINE', 6, ['Khen thưởng', 'Nhắc nhở', 'Hỗ trợ Quỹ Đội']);
  applyValidationRule_(ss, 'REWARDS_DISCIPLINE', 11, STATUS_LIST);

  // Nạp dữ liệu mẫu nếu các bảng chưa có dữ liệu
  seedInitialDataIfEmpty_(ss, activeEmail);

  writeAuditLog_(activeEmail, 'ADMIN_BGH', 'CONFIG', 'DATABASE', 'SETUP', 'Khởi tạo cấu trúc 10 bảng Sổ Công Tác Đội Số Hóa.');
  return { ok: true, message: 'Khởi tạo CSDL Google Sheets thành công (10 bảng chuẩn hóa).' };
}

function applyValidationRule_(ss, sheetName, colIndex, values) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, colIndex, 500, 1).setDataValidation(rule);
}

function seedInitialDataIfEmpty_(ss, activeEmail) {
  // CONFIG
  const cfgSheet = ss.getSheetByName('CONFIG');
  if (cfgSheet.getLastRow() <= 1) {
    cfgSheet.getRange(2, 1, 7, 3).setValues([
      ['school_year', '2025-2026', 'Năm học hiện hành'],
      ['school_name', 'Trường Tiểu học Lê Văn Tám', 'Tên trường trên biểu mẫu'],
      ['lien_doi_name', 'Liên đội Trường Tiểu học Lê Văn Tám', 'Tên Liên đội'],
      ['superior_council', 'Hội đồng Đội huyện Bình Chánh', 'Hội đồng Đội cấp trên'],
      ['district_name', 'Bình Chánh, TP. Hồ Chí Minh', 'Địa danh ban hành văn bản'],
      ['principal_name', 'Thầy Nguyễn Hoàng Minh', 'Hiệu trưởng ký duyệt'],
      ['tpt_name', 'Cô Trần Thị Thu Hà', 'Giáo viên Tổng phụ trách Đội']
    ]);
  }

  // USERS (tự động cấp quyền ADMIN_BGH cho email đang chạy setup)
  const userSheet = ss.getSheetByName('USERS');
  if (userSheet.getLastRow() <= 1) {
    userSheet.getRange(2, 1, 4, 7).setValues([
      ['USR-01', activeEmail, 'Quản trị viên / TPT Đội', 'TPT_DOI', 'ALL', '', true],
      ['USR-02', 'hieutruong@thlevantam.edu.vn', 'Thầy Nguyễn Hoàng Minh', 'ADMIN_BGH', 'ALL', '', true],
      ['USR-03', 'phanhieu1@thlevantam.edu.vn', 'Thầy Trần Quốc Kết', 'PHAN_HIEU', 'PH1', '', true],
      ['USR-04', 'gvcn.4a1@thlevantam.edu.vn', 'Cô Phạm Ngọc Lan', 'GVCN', 'DC', 'CLS-DC-4A1', true]
    ]);
  }

  // CAMPUSES (Điểm chính + 4 Phân hiệu)
  const campusSheet = ss.getSheetByName('CAMPUSES');
  if (campusSheet.getLastRow() <= 1) {
    campusSheet.getRange(2, 1, 5, 7).setValues([
      ['DC', 'Điểm chính (Khu Trung tâm)', 'Điểm chính', true, 'Cô Huỳnh Anh Thư', '028 3760 1122', 'Số 18 Đường Nguyễn Văn Linh'],
      ['PH1', 'Phân hiệu 1 (Khu Đông)', 'Phân hiệu 1', false, 'Thầy Trần Quốc Kết', '028 3760 2231', 'Ấp 2, Đường Liên xã Khu Đông'],
      ['PH2', 'Phân hiệu 2 (Khu Tây)', 'Phân hiệu 2', false, 'Cô Nguyễn Hiền Lê', '028 3760 2245', 'Ấp 4, Đường Kênh Tây'],
      ['PH3', 'Phân hiệu 3 (Khu Nam)', 'Phân hiệu 3', false, 'Cô Nguyễn Thị Anh Đào', '028 3760 2268', 'Ấp 6, Khu dân cư Nam Sông'],
      ['PH4', 'Phân hiệu 4 (Khu Bắc)', 'Phân hiệu 4', false, 'Thầy Nguyễn Văn Hiệu', '028 3760 2290', 'Ấp 8, Đường Trường Học Khu Bắc']
    ]);
  }

  // PLANS mẫu
  const planSheet = ss.getSheetByName('PLANS');
  if (planSheet.getLastRow() <= 1) {
    planSheet.getRange(2, 1, 2, 13).setValues([
      ['KH-2025-001', '2025-2026', 'DC', 'Tháng 9: Vui bước đến trường', '01/KH-LĐ', 'Chương trình Công tác Đội năm học 2025-2026 toàn Liên đội', '2025-09-05', '2026-05-25', 'Cô Trần Thị Thu Hà', 'Đã duyệt', 100, '', 'Triển khai đồng bộ Điểm chính & 4 Phân hiệu'],
      ['KH-2025-002', '2025-2026', 'PH1', 'Tháng 11: Tôn sư trọng đạo', '07/KH-LĐ-PH1', 'Kế hoạch Hội thi làm báo tường, thiệp tri ân 20/11 Phân hiệu 1', '2025-11-01', '2025-11-20', 'Thầy Trần Quốc Kết', 'Đã duyệt', 100, '', '12/12 lớp tham gia']
    ]);
  }
}

/**
 * 2. ĐIỂM VÀO WEB APP (doGet & doPost)
 */
function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.action) {
    const email = params.userEmail || getSafeActiveUserEmail();
    const res = apiRouter(params.action, params, email);
    return jsonResponse_(res);
  }
  // Trả về JSON kiểm tra trạng thái nếu không có Index.html nhúng
  return jsonResponse_({
    ok: true,
    message: 'Sổ Công Tác Đội Số Hóa API đang hoạt động.',
    timestamp: formatNowVN_()
  });
}

function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {};
    const action = body.action || '';
    const payload = body.payload || {};
    const email = getSafeActiveUserEmail() || body.userEmail || '';
    const res = apiRouter(action, payload, email);
    return jsonResponse_(res);
  } catch (err) {
    return jsonResponse_({ ok: false, message: 'Lỗi phân tích JSON yêu cầu: ' + err.message });
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * 3. BỘ ĐIỀU TUYẾN API TRUNG TÂM CÓ PHÂN QUYỀN (RBAC)
 */
function apiRouter(action, payload, userEmail) {
  try {
    const resolvedEmail = (userEmail || getSafeActiveUserEmail() || '').trim().toLowerCase();
    const user = getAuthorizedUser_(resolvedEmail);

    if (action === 'ping') {
      return { ok: true, data: { timestamp: formatNowVN_(), user: user || null } };
    }

    if (!user) {
      return { ok: false, message: 'Tài khoản "' + resolvedEmail + '" chưa được cấp quyền trong sheet USERS.' };
    }

    switch (action) {
      case 'getAllData':
        return getAllDatabaseData_(user);
      case 'getDashboardSummary':
        return getDashboardSummary(payload || {}, user.email);
      case 'listRecords':
        return listRecords_(payload.sheetName, payload.filters || {}, user);
      case 'upsertRecord':
        return upsertRecord(payload.sheetName, payload.record || {}, user.email);
      case 'deleteRecord':
        return deleteRecord_(payload.sheetName, payload.recordId, user);
      case 'exportSummaryDoc':
        return exportSummaryDoc(payload || {}, user.email);
      default:
        return { ok: false, message: 'Hành động API không được hỗ trợ: ' + action };
    }
  } catch (err) {
    return { ok: false, message: 'Lỗi hệ thống Apps Script: ' + err.message };
  }
}

/**
 * 4. TỔNG HỢP KPI DASHBOARD THEO ĐIỂM CHÍNH & PHÂN HIỆU
 */
function getDashboardSummary(filters, userEmail) {
  const user = getAuthorizedUser_(userEmail);
  if (!user) return { ok: false, message: 'Không có quyền truy cập.' };

  const campuses = readSheetAsObjects_('CAMPUSES');
  const classes = applyFilters_(readSheetAsObjects_('CLASSES'), filters, user);
  const plans = applyFilters_(readSheetAsObjects_('PLANS'), filters, user);
  const activities = applyFilters_(readSheetAsObjects_('ACTIVITIES'), filters, user);
  const contests = applyFilters_(readSheetAsObjects_('CONTESTS'), filters, user);

  const totalStudents = classes.reduce(function (s, c) { return s + Number(c.student_count || 0); }, 0);
  const totalDoiVien = classes.reduce(function (s, c) { return s + Number(c.doi_vien_count || 0); }, 0);
  const approvedPlans = plans.filter(function (p) { return p.status === 'Đã duyệt' || p.status === 'Đã nộp'; }).length;

  const byCampus = campuses.map(function (cp) {
    const cpClasses = classes.filter(function (c) { return c.campus_id === cp.campus_id; });
    const cpContests = contests.filter(function (c) { return c.campus_id === cp.campus_id; });
    const targetSum = cpContests.reduce(function (s, c) { return s + Number(c.target_count || 0); }, 0);
    const submitSum = cpContests.reduce(function (s, c) { return s + Number(c.submitted_count || 0); }, 0);
    return {
      campus_id: cp.campus_id,
      campus_name: cp.campus_name,
      class_count: cpClasses.length,
      student_count: cpClasses.reduce(function (s, c) { return s + Number(c.student_count || 0); }, 0),
      activity_count: activities.filter(function (a) { return a.campus_id === cp.campus_id; }).length,
      contest_rate_pct: targetSum > 0 ? Math.round((submitSum / targetSum) * 1000) / 10 : 0
    };
  });

  return {
    ok: true,
    data: {
      total_classes: classes.length,
      total_students: totalStudents,
      total_doi_vien: totalDoiVien,
      total_plans: plans.length,
      approved_plans: approvedPlans,
      total_activities: activities.length,
      by_campus: byCampus,
      generated_at: formatNowVN_()
    }
  };
}

/**
 * 5. THÊM / CẬP NHẬT BẢN GHI AN TOÀN VỚI LOCKSERVICE & AUDIT_LOGS
 */
function upsertRecord(sheetName, record, userEmail) {
  const user = getAuthorizedUser_(userEmail);
  if (!user) return { ok: false, message: 'Người dùng không có quyền ghi dữ liệu.' };
  if (!SHEET_DEFINITIONS[sheetName] || sheetName === 'AUDIT_LOGS') {
    return { ok: false, message: 'Tên bảng không hợp lệ hoặc bị khóa ghi trực tiếp: ' + sheetName };
  }

  // Kiểm tra quyền phạm vi điểm trường
  const recordCampus = record.campus_id || user.campus_id;
  if ((user.role === 'PHAN_HIEU' || user.role === 'GVCN') && recordCampus !== user.campus_id) {
    return { ok: false, message: 'Bạn chỉ được phép cập nhật hồ sơ thuộc phân hiệu/đơn vị phụ trách (' + user.campus_id + ').' };
  }

  // Không cho PHAN_HIEU / GVCN tự phê duyệt hồ sơ
  if ((user.role === 'PHAN_HIEU' || user.role === 'GVCN') && LOCKED_STATUSES.indexOf(record.status) !== -1) {
    return { ok: false, message: 'Chỉ Hiệu trưởng (ADMIN_BGH) hoặc TPT Đội mới có quyền chuyển trạng thái Đã duyệt / Đã nộp.' };
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { ok: false, message: 'Hệ thống đang bận xử lý yêu cầu đồng thời. Vui lòng thử lại sau vài giây.' };
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(sheetName);
    const headers = SHEET_DEFINITIONS[sheetName];
    const pkField = PRIMARY_KEY_BY_SHEET[sheetName];
    const data = sheet.getDataRange().getValues();
    const pkCol = headers.indexOf(pkField);
    const statusCol = headers.indexOf('status');

    let rowIndexToUpdate = -1;
    let existingStatus = '';
    const incomingId = record[pkField];

    if (incomingId) {
      for (let r = 1; r < data.length; r++) {
        if (String(data[r][pkCol]) === String(incomingId)) {
          rowIndexToUpdate = r + 1;
          existingStatus = statusCol >= 0 ? String(data[r][statusCol]) : '';
          break;
        }
      }
    }

    // Chặn sửa bản ghi đã khóa sổ nếu không phải BGH/TPT
    if (rowIndexToUpdate > 0 && LOCKED_STATUSES.indexOf(existingStatus) !== -1) {
      if (user.role !== 'ADMIN_BGH' && user.role !== 'TPT_DOI') {
        return { ok: false, message: 'Bản ghi đã ở trạng thái "' + existingStatus + '" (đã khóa sổ), không thể chỉnh sửa.' };
      }
    }

    // Tự sinh mã hồ sơ nếu tạo mới
    const isCreate = rowIndexToUpdate === -1;
    if (isCreate && !record[pkField]) {
      const prefixMap = { PLANS: 'KH', ACTIVITIES: 'HD', CONTESTS: 'CT', REWARDS_DISCIPLINE: 'KT', CLASSES: 'CLS' };
      const prefix = prefixMap[sheetName] || 'REC';
      const year = Utilities.formatDate(new Date(), TZ, 'yyyy');
      record[pkField] = prefix + '-' + year + '-' + String(data.length).padStart(3, '0');
    }

    const rowValues = headers.map(function (col) {
      return record[col] !== undefined && record[col] !== null ? record[col] : '';
    });

    if (isCreate) {
      sheet.appendRow(rowValues);
    } else {
      sheet.getRange(rowIndexToUpdate, 1, 1, headers.length).setValues([rowValues]);
    }

    const actionType = !isCreate && record.status === 'Đã duyệt' && existingStatus !== 'Đã duyệt'
      ? 'APPROVE'
      : isCreate ? 'CREATE' : 'UPDATE';

    writeAuditLog_(
      user.email,
      user.role,
      actionType,
      sheetName,
      String(record[pkField]),
      (isCreate ? 'Tạo mới' : 'Cập nhật') + ' bản ghi ' + record[pkField] + (record.title ? ': ' + record.title : '')
    );

    return { ok: true, data: record, message: isCreate ? 'Đã thêm bản ghi thành công.' : 'Đã cập nhật bản ghi.' };
  } finally {
    lock.releaseLock();
  }
}

function deleteRecord_(sheetName, recordId, user) {
  if (user.role !== 'ADMIN_BGH' && user.role !== 'TPT_DOI' && user.role !== 'PHAN_HIEU') {
    return { ok: false, message: 'Bạn không có quyền xóa bản ghi.' };
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    return { ok: false, message: 'Hệ thống đang bận. Vui lòng thử lại.' };
  }
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(sheetName);
    const headers = SHEET_DEFINITIONS[sheetName];
    const pkCol = headers.indexOf(PRIMARY_KEY_BY_SHEET[sheetName]);
    const campusCol = headers.indexOf('campus_id');
    const statusCol = headers.indexOf('status');
    const data = sheet.getDataRange().getValues();

    for (let r = 1; r < data.length; r++) {
      if (String(data[r][pkCol]) === String(recordId)) {
        const rowCampus = campusCol >= 0 ? String(data[r][campusCol]) : '';
        const rowStatus = statusCol >= 0 ? String(data[r][statusCol]) : '';
        if (user.role === 'PHAN_HIEU' && (rowCampus !== user.campus_id || LOCKED_STATUSES.indexOf(rowStatus) !== -1)) {
          return { ok: false, message: 'Không thể xóa bản ghi đã khóa sổ hoặc ngoài phân hiệu phụ trách.' };
        }
        sheet.deleteRow(r + 1);
        writeAuditLog_(user.email, user.role, 'DELETE', sheetName, String(recordId), 'Xóa bản ghi ' + recordId);
        return { ok: true, message: 'Đã xóa bản ghi ' + recordId };
      }
    }
    return { ok: false, message: 'Không tìm thấy mã bản ghi: ' + recordId };
  } finally {
    lock.releaseLock();
  }
}

/**
 * 6. XUẤT BÁO CÁO TỔNG HỢP GOOGLE DOCS CHUẨN THỂ THỨC HÀNH CHÍNH VIỆT NAM
 */
function exportSummaryDoc(filters, userEmail) {
  const user = getAuthorizedUser_(userEmail);
  if (!user) return { ok: false, message: 'Không có quyền xuất báo cáo.' };

  const summaryRes = getDashboardSummary(filters || {}, user.email);
  if (!summaryRes.ok) return summaryRes;

  const cfg = getConfigMap_();
  const todayStr = Utilities.formatDate(new Date(), TZ, "'ngày' dd 'tháng' MM 'năm' yyyy");
  const title = 'Báo cáo Công tác Đội ' + (cfg.school_year || '2025-2026') + ' - ' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd_HHmm');
  const doc = DocumentApp.create(title);
  const body = doc.getBody();

  // Quốc hiệu & Tên đơn vị
  body.appendParagraph((cfg.superior_council || 'HỘI ĐỒNG ĐỘI...').toUpperCase() + '  |  CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM').setBold(true);
  body.appendParagraph((cfg.lien_doi_name || 'LIÊN ĐỘI TRƯỜNG TIỂU HỌC').toUpperCase() + '  |  Độc lập - Tự do - Hạnh phúc');
  body.appendParagraph((cfg.district_name || 'TP. Hồ Chí Minh') + ', ' + todayStr).setItalic(true);
  body.appendParagraph('');

  const heading = body.appendParagraph('BÁO CÁO TỔNG HỢP CÔNG TÁC ĐỘI VÀ PHONG TRÀO THIẾU NHI');
  heading.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setBold(true).setFontSize(14);
  body.appendParagraph('Năm học: ' + (cfg.school_year || '2025-2026')).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendParagraph('');

  const d = summaryRes.data;
  body.appendParagraph('I. QUY MÔ LIÊN ĐỘI: ' + d.total_classes + ' lớp — ' + d.total_students + ' học sinh (' + d.total_doi_vien + ' Đội viên).');
  body.appendParagraph('II. KẾT QUẢ TRIỂN KHAI THEO ĐIỂM CHÍNH & CÁC PHÂN HIỆU:');

  const tableRows = [['Điểm trường', 'Số lớp', 'Sĩ số HS', 'Số hoạt động', 'Tỷ lệ cuộc thi (%)']];
  d.by_campus.forEach(function (cp) {
    tableRows.push([cp.campus_name, String(cp.class_count), String(cp.student_count), String(cp.activity_count), cp.contest_rate_pct + '%']);
  });
  body.appendTable(tableRows);

  body.appendParagraph('');
  body.appendParagraph('XÁC NHẬN CỦA HIỆU TRƯỞNG: ' + (cfg.principal_name || '') + '        |        NGƯỜI LẬP BÁO CÁO (TPT ĐỘI): ' + (cfg.tpt_name || ''));
  doc.saveAndClose();

  writeAuditLog_(user.email, user.role, 'EXPORT', 'REPORTS', doc.getId(), 'Xuất báo cáo Google Docs: ' + title);
  return { ok: true, data: { url: doc.getUrl(), docId: doc.getId(), title: title } };
}

/* =========================== HÀM TIỆN ÍCH NỘI BỘ =========================== */

function getSafeActiveUserEmail() {
  try {
    return Session.getActiveUser().getEmail() || '';
  } catch (e) {
    return '';
  }
}

function formatNowVN_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss');
}

function getAuthorizedUser_(email) {
  if (!email) return null;
  const users = readSheetAsObjects_('USERS');
  const norm = email.trim().toLowerCase();
  for (let i = 0; i < users.length; i++) {
    if (String(users[i].email).trim().toLowerCase() === norm && String(users[i].active).toLowerCase() !== 'false') {
      return users[i];
    }
  }
  return null;
}

function getConfigMap_() {
  const rows = readSheetAsObjects_('CONFIG');
  const map = {};
  rows.forEach(function (r) { map[r.key] = r.value; });
  return map;
}

function readSheetAsObjects_(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const result = [];
  for (let r = 1; r < values.length; r++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      const cell = values[r][c];
      obj[headers[c]] = cell instanceof Date ? Utilities.formatDate(cell, TZ, 'yyyy-MM-dd') : cell;
    }
    result.push(obj);
  }
  return result;
}

function applyFilters_(rows, filters, user) {
  const f = filters || {};
  return rows.filter(function (row) {
    if (user && (user.role === 'PHAN_HIEU' || user.role === 'GVCN') && row.campus_id && row.campus_id !== user.campus_id) {
      return false;
    }
    if (f.school_year && f.school_year !== 'ALL' && row.school_year && row.school_year !== f.school_year) return false;
    if (f.campus_id && f.campus_id !== 'ALL' && row.campus_id && row.campus_id !== f.campus_id) return false;
    if (f.status && f.status !== 'ALL' && row.status && row.status !== f.status) return false;
    if (f.month_topic && f.month_topic !== 'ALL' && row.month_topic && row.month_topic !== f.month_topic) return false;
    if (f.search) {
      const q = String(f.search).toLowerCase();
      const hay = JSON.stringify(row).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
}

function listRecords_(sheetName, filters, user) {
  if (!SHEET_DEFINITIONS[sheetName]) return { ok: false, message: 'Sheet không tồn tại: ' + sheetName };
  const rows = applyFilters_(readSheetAsObjects_(sheetName), filters, user);
  return { ok: true, data: rows };
}

function getAllDatabaseData_(user) {
  return {
    ok: true,
    data: {
      config: getConfigMap_(),
      users: readSheetAsObjects_('USERS'),
      campuses: readSheetAsObjects_('CAMPUSES'),
      classes: applyFilters_(readSheetAsObjects_('CLASSES'), {}, user),
      plans: applyFilters_(readSheetAsObjects_('PLANS'), {}, user),
      activities: applyFilters_(readSheetAsObjects_('ACTIVITIES'), {}, user),
      contests: applyFilters_(readSheetAsObjects_('CONTESTS'), {}, user),
      rewards: applyFilters_(readSheetAsObjects_('REWARDS_DISCIPLINE'), {}, user),
      auditLogs: readSheetAsObjects_('AUDIT_LOGS').slice(-100).reverse()
    }
  };
}

function writeAuditLog_(email, role, action, entity, recordId, detail) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('AUDIT_LOGS');
  if (!sheet) return;
  const logId = 'LOG-' + Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss');
  sheet.appendRow([logId, formatNowVN_(), email, role, action, entity, recordId, detail]);
}
`;

export const DEPLOYMENT_STEPS = [
  {
    step: '01',
    title: 'Tạo Google Sheet gốc và mở trình soạn thảo Apps Script',
    details:
      'Tạo một bảng tính mới trên Google Drive với tên "CSDL_SoCongTacDoi_2025_2026". Không chia sẻ công khai tệp này (chỉ cấp quyền Editor cho tài khoản nhà trường/TPT Đội). Vào menu Tiện ích mở rộng (Extensions) → Apps Script.',
  },
  {
    step: '02',
    title: 'Dán mã nguồn AppsScript_Setup_And_API.gs và khởi tạo CSDL',
    details:
      'Xóa mã mặc định trong Code.gs, dán toàn bộ nội dung tệp AppsScript_Setup_And_API.gs ở khung bên dưới rồi bấm Lưu (Ctrl+S). Chọn hàm setupDatabase trên thanh công cụ và bấm Chạy (Run), cấp quyền truy cập Google Sheets và Google Docs. Kiểm tra bảng tính đã tự sinh đủ 10 sheet chuẩn hóa.',
  },
  {
    step: '03',
    title: 'Khai báo danh sách tài khoản phân quyền tại sheet USERS',
    details:
      'Mở sheet USERS và nhập email Google của Hiệu trưởng (ADMIN_BGH), TPT Đội (TPT_DOI), Giáo viên phụ trách từng Phân hiệu (PHAN_HIEU, điền đúng campus_id PH1..PH4) và GVCN (GVCN). Khóa bảo vệ sheet AUDIT_LOGS để tránh chỉnh sửa thủ công.',
  },
  {
    step: '04',
    title: 'Triển khai Web App (Deploy > New deployment)',
    details:
      'Trong Apps Script chọn Deploy → New deployment → Loại: Web app. Nếu dùng nội bộ cùng tên miền Google Workspace giáo dục: chọn Execute as "Me" và Who has access "Anyone with Google Account" (hoặc nội bộ tổ chức). Sao chép Web App URL (https://script.google.com/macros/s/.../exec) và dán vào mục Kết nối API trên giao diện này.',
  },
];

export const QA_CHECKLIST = [
  'Kiểm tra hàm setupDatabase() tạo đủ 10 tab, đóng băng dòng tiêu đề và gắn Data Validation hợp lệ.',
  'Đăng nhập thử bằng vai trò PHAN_HIEU (PH1): xác nhận chỉ xem/sửa được bản ghi thuộc Phân hiệu 1 và bị chặn sửa bản ghi trạng thái "Đã duyệt".',
  'Mở đồng thời 2 tab cập nhật dữ liệu: xác nhận LockService ngăn ghi đè và lưu đủ 2 dòng trong AUDIT_LOGS.',
  'Thử xuất báo cáo A4 (In / Xuất Word .doc / Xuất Excel .csv): kiểm tra Quốc hiệu, Tiêu ngữ, số liệu 71 lớp / 1.894 học sinh và khung chữ ký.',
  'Đảm bảo lưu trữ bản giấy có chữ ký sống & con dấu đỏ của Hiệu trưởng song song với hồ sơ số tra cứu theo quy định lưu trữ nhà trường.',
];
