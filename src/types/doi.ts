export type UserRole = 'ADMIN_BGH' | 'TPT_DOI' | 'PHAN_HIEU' | 'GVCN';

export type RecordStatus = 'Nháp' | 'Trình duyệt' | 'Đã duyệt' | 'Đã nộp';

export type ActivityCategory = 'SHDC' | 'Phát thanh' | 'Phong trào' | 'Cuộc thi';

export type ClassUnitType = 'Chi đội' | 'Sao Nhi đồng';

export type RewardDisciplineType = 'Khen thưởng' | 'Nhắc nhở' | 'Hỗ trợ Quỹ Đội';

export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'APPROVE' | 'EXPORT' | 'CONFIG';

export type NavSection =
  | 'dashboard'
  | 'plans'
  | 'activities'
  | 'contests'
  | 'classes'
  | 'rewards'
  | 'reports'
  | 'audit'
  | 'settings';

export interface SchoolConfig {
  school_year: string;
  school_name: string;
  lien_doi_name: string;
  superior_council: string;
  district_name: string;
  principal_name: string;
  tpt_name: string;
  motto_year: string;
  apps_script_url: string;
  use_live_api: boolean;
}

export interface UserAccount {
  user_id: string;
  email: string;
  full_name: string;
  role: UserRole;
  role_label: string;
  campus_id: string; // 'ALL' or specific campus_id
  class_id?: string;
  active: boolean;
}

export interface Campus {
  campus_id: string;
  campus_name: string;
  short_name: string;
  is_main: boolean;
  leader_name: string;
  phone: string;
  address: string;
}

export interface ClassUnit {
  class_id: string;
  campus_id: string;
  grade: number;
  class_name: string;
  type: ClassUnitType;
  gvcn: string;
  student_count: number;
  doi_vien_count: number;
  nhi_dong_count: number;
  bch_leader: string;
  title_status: 'Chi đội Mạnh' | 'Sao Chăm ngoan' | 'Đạt chuẩn' | 'Đang phấn đấu';
  school_year: string;
}

export interface PlanRecord {
  plan_id: string;
  school_year: string;
  campus_id: string;
  month_topic: string;
  doc_number: string;
  title: string;
  start_date: string;
  end_date: string;
  owner: string;
  status: RecordStatus;
  progress_pct: number;
  drive_link: string;
  notes: string;
}

export interface ActivityRecord {
  act_id: string;
  school_year: string;
  campus_id: string;
  date: string;
  month_topic: string;
  category: ActivityCategory;
  title: string;
  summary: string;
  participants: number;
  evidence_url: string;
  status: RecordStatus;
  created_by: string;
}

export interface ContestRecord {
  contest_id: string;
  school_year: string;
  name: string;
  movement_group: 'Viết thư UPU' | 'Tem Bưu chính' | 'Đọc sách vì tương lai' | 'Kế hoạch nhỏ' | 'Nghìn việc tốt';
  campus_id: string;
  class_id: string;
  target_count: number;
  submitted_count: number;
  unit_label: string;
  deadline: string;
  status: RecordStatus;
  evidence_url: string;
}

export interface RewardDisciplineRecord {
  record_id: string;
  school_year: string;
  campus_id: string;
  class_id: string;
  student_name: string;
  type: RewardDisciplineType;
  reason: string;
  date: string;
  decision_ref: string;
  amount_vnd: number;
  status: RecordStatus;
}

export interface AuditLogRecord {
  log_id: string;
  timestamp: string;
  user_email: string;
  role: UserRole;
  action: AuditAction;
  entity: string;
  record_id: string;
  detail: string;
}

export interface GlobalFilters {
  school_year: string;
  campus_id: string; // 'ALL' | campus_id
  month_topic: string; // 'ALL' | topic
  status: string; // 'ALL' | RecordStatus
  search: string;
}

export interface DoiDatabase {
  config: SchoolConfig;
  users: UserAccount[];
  campuses: Campus[];
  classes: ClassUnit[];
  plans: PlanRecord[];
  activities: ActivityRecord[];
  contests: ContestRecord[];
  rewards: RewardDisciplineRecord[];
  auditLogs: AuditLogRecord[];
}
