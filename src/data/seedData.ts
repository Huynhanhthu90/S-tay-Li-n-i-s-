import {
  ActivityRecord,
  AuditLogRecord,
  Campus,
  ClassUnit,
  ContestRecord,
  DoiDatabase,
  PlanRecord,
  RewardDisciplineRecord,
  SchoolConfig,
  UserAccount,
} from '../types/doi';

export const SCHOOL_YEARS = ['2026-2027', '2025-2026', '2024-2025', '2023-2024'];

export const MONTH_TOPICS = [
  'Tháng 9: Vui bước đến trường',
  'Tháng 10: Chăm ngoan học tốt',
  'Tháng 11: Tôn sư trọng đạo',
  'Tháng 12: Uống nước nhớ nguồn',
  'Tháng 1-2: Mừng Đảng - Mừng Xuân',
  'Tháng 3: Tiến bước lên Đoàn',
  'Tháng 4: Hòa bình hữu nghị',
  'Tháng 5: Bác Hồ kính yêu',
];

export const INITIAL_CONFIG: SchoolConfig = {
  school_year: '2026-2027',
  school_name: 'Trường Tiểu học Phương Bình',
  lien_doi_name: 'Liên đội Trường Tiểu học Phương Bình',
  superior_council: 'Hội đồng Đội huyện Bình Chánh',
  district_name: 'Bình Chánh, TP. Hồ Chí Minh',
  principal_name: 'Thầy Nguyễn Hải Triều',
  tpt_name: 'Cô Huỳnh Anh Thư',
  motto_year: 'Thiếu nhi Việt Nam — Vâng lời Bác dạy, tự hào truyền thống, tiếp bước cha anh',
  apps_script_url: '',
  use_live_api: false,
};

export const INITIAL_USERS: UserAccount[] = [
  {
    user_id: 'USR-01',
    email: 'tpt.doi@thlevantam.edu.vn',
    full_name: 'Cô Huỳnh Anh Thư',
    role: 'TPT_DOI',
    role_label: 'Tổng phụ trách Đội',
    campus_id: 'ALL',
    active: true,
  },
  {
    user_id: 'USR-02',
    email: 'hieutruong@thlevantam.edu.vn',
    full_name: 'Thầy Nguyễn Hải Triều',
    role: 'ADMIN_BGH',
    role_label: 'Hiệu trưởng (BGH)',
    campus_id: 'ALL',
    active: true,
  },
  {
    user_id: 'USR-03',
    email: 'phanhieu1@thlevantam.edu.vn',
    full_name: 'Thầy Trần Quốc Kết',
    role: 'PHAN_HIEU',
    role_label: 'Phụ trách Phân hiệu 1',
    campus_id: 'PH1',
    active: true,
  },
  {
    user_id: 'USR-04',
    email: 'gvcn.4a1@thlevantam.edu.vn',
    full_name: 'Cô Phạm Ngọc Lan',
    role: 'GVCN',
    role_label: 'GVCN Chi đội 4A1',
    campus_id: 'DC',
    class_id: 'CLS-DC-4A1',
    active: true,
  },
  {
    user_id: 'USR-05',
    email: 'phanhieu2@thlevantam.edu.vn',
    full_name: 'Cô Nguyễn Hiền Lê',
    role: 'PHAN_HIEU',
    role_label: 'Phụ trách Phân hiệu 2',
    campus_id: 'PH2',
    active: true,
  },
  {
    user_id: 'USR-06',
    email: 'phanhieu4@thlevantam.edu.vn',
    full_name: 'Thầy Nguyễn Văn Hiệu',
    role: 'PHAN_HIEU',
    role_label: 'Phụ trách Phân hiệu 4',
    campus_id: 'PH4',
    active: true,
  },
  {
    user_id: 'USR-07',
    email: 'phanhieu3@thlevantam.edu.vn',
    full_name: 'Cô Nguyễn Thị Anh Đào',
    role: 'PHAN_HIEU',
    role_label: 'Phụ trách Phân hiệu 3',
    campus_id: 'PH3',
    active: true,
  },
];

export const INITIAL_CAMPUSES: Campus[] = [
  {
    campus_id: 'DC',
    campus_name: 'Điểm chính (Khu Trung tâm)',
    short_name: 'Điểm chính',
    is_main: true,
    leader_name: 'Cô Huỳnh Anh Thư',
    phone: '028 3760 1122',
    address: 'Số 18 Đường Nguyễn Văn Linh, Khu Trung tâm',
  },
  {
    campus_id: 'PH1',
    campus_name: 'Phân hiệu 1 (Khu Đông)',
    short_name: 'Phân hiệu 1',
    is_main: false,
    leader_name: 'Thầy Trần Quốc Kết',
    phone: '028 3760 2231',
    address: 'Ấp 2, Đường Liên xã Khu Đông',
  },
  {
    campus_id: 'PH2',
    campus_name: 'Phân hiệu 2 (Khu Tây)',
    short_name: 'Phân hiệu 2',
    is_main: false,
    leader_name: 'Cô Nguyễn Hiền Lê',
    phone: '028 3760 2245',
    address: 'Ấp 4, Đường Kênh Tây',
  },
  {
    campus_id: 'PH3',
    campus_name: 'Phân hiệu 3 (Khu Nam)',
    short_name: 'Phân hiệu 3',
    is_main: false,
    leader_name: 'Cô Nguyễn Thị Anh Đào',
    phone: '028 3760 2268',
    address: 'Ấp 6, Khu dân cư Nam Sông',
  },
  {
    campus_id: 'PH4',
    campus_name: 'Phân hiệu 4 (Khu Bắc)',
    short_name: 'Phân hiệu 4',
    is_main: false,
    leader_name: 'Thầy Nguyễn Văn Hiệu',
    phone: '028 3760 2290',
    address: 'Ấp 8, Đường Trường Học Khu Bắc',
  },
];

const GVCN_NAMES = [
  'Cô Nguyễn Thị Mai Anh',
  'Cô Phạm Ngọc Lan',
  'Thầy Trần Quốc Bảo',
  'Cô Lê Thị Kim Chi',
  'Cô Đỗ Thị Thanh Hằng',
  'Thầy Bùi Minh Tuấn',
  'Cô Hoàng Thị Bích Ngọc',
  'Cô Vũ Thị Phương Thảo',
  'Thầy Phan Văn Hải',
  'Cô Trương Thị Mỹ Linh',
  'Cô Lý Ngọc Yến',
  'Thầy Ngô Đức Trọng',
  'Cô Đinh Thị Hồng Nhung',
  'Cô Mai Thị Cẩm Vân',
  'Thầy Cao Thành Đạt',
  'Cô Hồ Thị Kim Ngân',
  'Cô Dương Thùy Trang',
  'Thầy Lâm Nhật Huy',
];

const STUDENT_LEADERS = [
  'Nguyễn Gia Bảo',
  'Trần Ngọc Khánh An',
  'Lê Minh Khôi',
  'Phạm Bảo Ngọc',
  'Huỳnh Thiên Phúc',
  'Võ Hoàng Phương Vy',
  'Đặng Nhật Minh',
  'Bùi Thảo Nguyên',
  'Đỗ Quang Huy',
  'Ngô Quỳnh Anh',
  'Phan Trọng Nhân',
  'Lý Gia Hân',
];

function build71Classes(): ClassUnit[] {
  // Exact structure matching 71 classes (32 Chi đội, 39 Sao Nhi đồng) and 1,894 students across 5 campuses:
  // DC: 29 classes (812), PH1: 12 classes (318), PH2: 11 classes (286), PH3: 10 classes (254), PH4: 9 classes (224)
  const specs: Array<{ campus_id: string; letter: string; grades: Record<number, number[]> }> = [
    {
      campus_id: 'DC',
      letter: 'A',
      grades: {
        1: [28, 28, 28, 28, 28], // 140
        2: [28, 28, 28, 28, 28], // 140
        3: [28, 28, 28, 28, 28], // 140 (15 Sao)
        4: [28, 28, 28, 28, 28, 28, 28], // 196
        5: [28, 28, 28, 28, 28, 28, 28], // 196 (14 Chi đội) => 812
      },
    },
    {
      campus_id: 'PH1',
      letter: 'B',
      grades: {
        1: [28, 28], // 56 (0 ĐV)
        2: [28, 29], // 57 (0 ĐV)
        3: [28], // 28 (0 ĐV)
        4: [28, 27], // 55 (55 ĐV)
        5: [28, 27], // 55 (55 ĐV) => 9 lớp, 251 HS, 110 ĐV
      },
    },
    {
      campus_id: 'PH2',
      letter: 'C',
      grades: {
        1: [28, 27, 27, 27], // 109 (0 ĐV, 109 NĐ)
        2: [28, 27, 27, 27], // 109 (0 ĐV, 109 NĐ)
        3: [27, 27, 27, 27], // 108 (0 ĐV, 108 NĐ)
        4: [29, 29, 29, 28, 28], // 143 (143 ĐV, 0 NĐ)
        5: [29, 29, 28, 28, 28], // 142 (142 ĐV, 0 NĐ) => 22 lớp, 611 HS, 285 ĐV, 326 NĐ
      },
    },
    {
      campus_id: 'PH3',
      letter: 'D',
      grades: {
        1: [26, 25], // 51
        2: [26, 25], // 51
        3: [25, 26], // 51 (6 Sao)
        4: [25, 25], // 50
        5: [26, 25], // 51 (4 Chi đội) => 254
      },
    },
    {
      campus_id: 'PH4',
      letter: 'E',
      grades: {
        1: [25, 25], // 50
        2: [25, 25], // 50
        3: [25, 24], // 49 (6 Sao)
        4: [25, 25], // 50
        5: [25], // 25 (3 Chi đội) => 224
      },
    },
  ];

  const classes: ClassUnit[] = [];
  let idx = 0;

  for (const spec of specs) {
    for (const gradeStr of Object.keys(spec.grades)) {
      const grade = Number(gradeStr);
      const counts = spec.grades[grade];
      counts.forEach((studentCount, i) => {
        const className = `${grade}${spec.letter}${i + 1}`;
        const isChiDoi = grade >= 4;
        // Khối 4-5: 100% Đội viên (hoặc 95-100%), Khối 3: khoảng 45% đã kết nạp Đội đợt 1
        const doiVienCount =
          spec.campus_id === 'PH1' || spec.campus_id === 'PH2'
            ? grade >= 4
              ? studentCount
              : 0
            : grade === 5
              ? studentCount
              : grade === 4
                ? studentCount - (i % 2 === 0 ? 0 : 1)
                : grade === 3
                  ? Math.round(studentCount * 0.45)
                  : 0;
        const nhiDongCount = studentCount - doiVienCount;

        const gvcn =
          spec.campus_id === 'DC' && className === '4A1'
            ? 'Cô Phạm Ngọc Lan'
            : GVCN_NAMES[idx % GVCN_NAMES.length];

        const titleStatus = isChiDoi
          ? idx % 5 === 0
            ? 'Đạt chuẩn'
            : 'Chi đội Mạnh'
          : idx % 6 === 0
            ? 'Đang phấn đấu'
            : 'Sao Chăm ngoan';

        classes.push({
          class_id: `CLS-${spec.campus_id}-${className}`,
          campus_id: spec.campus_id,
          grade,
          class_name: className,
          type: isChiDoi ? 'Chi đội' : 'Sao Nhi đồng',
          gvcn,
          student_count: studentCount,
          doi_vien_count: doiVienCount,
          nhi_dong_count: nhiDongCount,
          bch_leader: STUDENT_LEADERS[idx % STUDENT_LEADERS.length],
          title_status: titleStatus,
          school_year: '2026-2027',
        });
        idx++;
      });
    }
  }

  return classes;
}

export const INITIAL_CLASSES: ClassUnit[] = build71Classes();

export const INITIAL_PLANS: PlanRecord[] = [
  {
    plan_id: 'KH-2025-001',
    school_year: '2026-2027',
    campus_id: 'DC',
    month_topic: 'Tháng 9: Vui bước đến trường',
    doc_number: '01/KH-LĐ',
    title: 'Chương trình Công tác Đội và phong trào thiếu nhi năm học 2025-2026 toàn Liên đội',
    start_date: '2025-09-05',
    end_date: '2026-05-25',
    owner: 'Cô Huỳnh Anh Thư',
    status: 'Đã duyệt',
    progress_pct: 100,
    drive_link: 'https://drive.google.com/drive/folders/lien-doi-ke-hoach-nam-2025-2026',
    notes: 'Triển khai đồng bộ Điểm chính và 4 Phân hiệu (71 lớp, 1.894 học sinh).',
  },
  {
    plan_id: 'KH-2025-002',
    school_year: '2026-2027',
    campus_id: 'DC',
    month_topic: 'Tháng 10: Chăm ngoan học tốt',
    doc_number: '04/KH-LĐ',
    title: 'Kế hoạch Đại hội Chi đội mẫu và Đại hội Liên đội nhiệm kỳ 2025-2026',
    start_date: '2025-10-02',
    end_date: '2025-10-20',
    owner: 'Cô Huỳnh Anh Thư',
    status: 'Đã nộp',
    progress_pct: 100,
    drive_link: 'https://drive.google.com/file/d/dai-hoi-lien-doi-2025',
    notes: 'Bầu Ban Chỉ huy Liên đội gồm 15 em đại diện cả 5 điểm trường.',
  },
  {
    plan_id: 'KH-2025-003',
    school_year: '2026-2027',
    campus_id: 'PH1',
    month_topic: 'Tháng 11: Tôn sư trọng đạo',
    doc_number: '07/KH-LĐ-PH1',
    title: 'Kế hoạch Hội thi làm báo tường, thiệp tri ân 20/11 tại Phân hiệu 1',
    start_date: '2025-11-01',
    end_date: '2025-11-20',
    owner: 'Thầy Trần Quốc Kết',
    status: 'Đã duyệt',
    progress_pct: 100,
    drive_link: 'https://drive.google.com/file/d/tri-an-20-11-ph1',
    notes: '12/12 lớp tham gia đầy đủ, chấm giải tại sân cờ Phân hiệu 1.',
  },
  {
    plan_id: 'KH-2025-004',
    school_year: '2026-2027',
    campus_id: 'PH2',
    month_topic: 'Tháng 12: Uống nước nhớ nguồn',
    doc_number: '11/KH-LĐ-PH2',
    title: 'Kế hoạch tổ chức sinh hoạt truyền thống 22/12 và chăm sóc bia tưởng niệm Khu Tây',
    start_date: '2025-12-08',
    end_date: '2025-12-22',
    owner: 'Cô Nguyễn Hiền Lê',
    status: 'Đã duyệt',
    progress_pct: 95,
    drive_link: 'https://drive.google.com/file/d/truyen-thong-22-12-ph2',
    notes: 'Phối hợp Chi đoàn khu phố tổ chức dâng hương cho 4 Chi đội khối 4-5.',
  },
  {
    plan_id: 'KH-2025-005',
    school_year: '2026-2027',
    campus_id: 'DC',
    month_topic: 'Tháng 1-2: Mừng Đảng - Mừng Xuân',
    doc_number: '14/KH-LĐ',
    title: 'Kế hoạch phong trào "Kế hoạch nhỏ - Xuân yêu thương" và trao quà Tết bạn nghèo',
    start_date: '2026-01-05',
    end_date: '2026-01-25',
    owner: 'Cô Huỳnh Anh Thư',
    status: 'Trình duyệt',
    progress_pct: 80,
    drive_link: 'https://drive.google.com/file/d/ke-hoach-nho-xuan-2026',
    notes: 'Dự kiến trao 45 suất quà Tết (mỗi suất 300.000đ) cho học sinh khó khăn 5 điểm trường.',
  },
  {
    plan_id: 'KH-2025-006',
    school_year: '2026-2027',
    campus_id: 'PH3',
    month_topic: 'Tháng 3: Tiến bước lên Đoàn',
    doc_number: '18/KH-LĐ-PH3',
    title: 'Kế hoạch Ngày hội "Thiếu nhi vui khỏe" và Lễ Kết nạp Đội viên đợt 2 tại Phân hiệu 3',
    start_date: '2026-03-09',
    end_date: '2026-03-26',
    owner: 'Cô Nguyễn Thị Anh Đào',
    status: 'Trình duyệt',
    progress_pct: 60,
    drive_link: 'https://drive.google.com/file/d/ngay-hoi-26-3-ph3',
    notes: 'Dự kiến kết nạp 32 Nhi đồng khối 3 ưu tú vào hàng ngũ Đội TNTP Hồ Chí Minh.',
  },
  {
    plan_id: 'KH-2025-007',
    school_year: '2026-2027',
    campus_id: 'PH4',
    month_topic: 'Tháng 4: Hòa bình hữu nghị',
    doc_number: '21/KH-LĐ-PH4',
    title: 'Kế hoạch Ngày hội Đọc sách vì tương lai & phát động cuộc thi Tem Bưu chính tại Phân hiệu 4',
    start_date: '2026-04-06',
    end_date: '2026-04-28',
    owner: 'Thầy Nguyễn Văn Hiệu',
    status: 'Nháp',
    progress_pct: 35,
    drive_link: '',
    notes: 'Đang tổng hợp danh mục sách quyên góp từ 9 lớp Phân hiệu 4.',
  },
  {
    plan_id: 'KH-2025-008',
    school_year: '2026-2027',
    campus_id: 'DC',
    month_topic: 'Tháng 5: Bác Hồ kính yêu',
    doc_number: '25/KH-LĐ',
    title: 'Kế hoạch Đại hội Cháu ngoan Bác Hồ cấp Liên đội và tổng kết thi đua năm học',
    start_date: '2026-05-04',
    end_date: '2026-05-19',
    owner: 'Cô Huỳnh Anh Thư',
    status: 'Nháp',
    progress_pct: 20,
    drive_link: '',
    notes: 'Xét chọn 142 đại biểu Cháu ngoan Bác Hồ tiêu biểu từ 71 lớp.',
  },
];

export const INITIAL_ACTIVITIES: ActivityRecord[] = [
  {
    act_id: 'HD-2025-001',
    school_year: '2026-2027',
    campus_id: 'DC',
    date: '2025-11-17',
    month_topic: 'Tháng 11: Tôn sư trọng đạo',
    category: 'SHDC',
    title: 'Sinh hoạt dưới cờ tuần 11: Chủ điểm "Nhớ ơn Thầy Cô" & kể chuyện theo sách',
    summary: 'Nhận xét thi đua tuần 10 của 29 lớp Điểm chính; Chi đội 5A2 biểu diễn hoạt cảnh tri ân thầy cô và trao cờ luân lưu.',
    participants: 812,
    evidence_url: 'https://drive.google.com/drive/folders/shdc-tuan11-dc',
    status: 'Đã duyệt',
    created_by: 'Cô Huỳnh Anh Thư',
  },
  {
    act_id: 'HD-2025-002',
    school_year: '2026-2027',
    campus_id: 'DC',
    date: '2025-11-26',
    month_topic: 'Tháng 11: Tôn sư trọng đạo',
    category: 'Phát thanh',
    title: 'Phát thanh Măng non số 06: Tuyên truyền an toàn giao thông cổng trường & phòng chống đuối nước',
    summary: 'Đội Tuyên truyền Măng non phát sóng giờ ra chơi sáng thứ Tư và gửi file âm thanh MP3 đồng bộ tới 4 Phân hiệu.',
    participants: 1894,
    evidence_url: 'https://drive.google.com/file/d/ptmn-so-06-mp3',
    status: 'Đã duyệt',
    created_by: 'Cô Huỳnh Anh Thư',
  },
  {
    act_id: 'HD-2025-003',
    school_year: '2026-2027',
    campus_id: 'PH1',
    date: '2025-12-08',
    month_topic: 'Tháng 12: Uống nước nhớ nguồn',
    category: 'SHDC',
    title: 'Sinh hoạt dưới cờ tuần 14: Giao lưu Cựu chiến binh nhân dịp 22/12 tại Phân hiệu 1',
    summary: 'Bác Nguyễn Văn Hùng (Hội CCB xã) kể chuyện truyền thống anh Bộ đội Cụ Hồ; 12 lớp Phân hiệu 1 dự nghiêm túc.',
    participants: 318,
    evidence_url: 'https://drive.google.com/drive/folders/shdc-22-12-ph1',
    status: 'Đã duyệt',
    created_by: 'Thầy Trần Quốc Kết',
  },
  {
    act_id: 'HD-2025-004',
    school_year: '2026-2027',
    campus_id: 'PH2',
    date: '2025-12-15',
    month_topic: 'Tháng 12: Uống nước nhớ nguồn',
    category: 'Phong trào',
    title: 'Thu gom giấy vụn đợt 1 phong trào "Kế hoạch nhỏ" tại Phân hiệu 2',
    summary: '11 lớp Phân hiệu 2 thu gom được 425 kg giấy vụn và vỏ lon, đạt 106% chỉ tiêu học kỳ I.',
    participants: 286,
    evidence_url: 'https://drive.google.com/file/d/ke-hoach-nho-ph2-hk1',
    status: 'Đã nộp',
    created_by: 'Cô Nguyễn Hiền Lê',
  },
  {
    act_id: 'HD-2025-005',
    school_year: '2026-2027',
    campus_id: 'PH3',
    date: '2025-12-19',
    month_topic: 'Tháng 12: Uống nước nhớ nguồn',
    category: 'Phong trào',
    title: 'Chăm sóc Công trình Măng non "Vườn hoa em chăm" & phong trào Nghìn việc tốt',
    summary: 'Đội viên khối 4-5 Phân hiệu 3 trồng mới 40 chậu hoa mười giờ và tuyên dương 18 em nhặt được của rơi trả người mất.',
    participants: 254,
    evidence_url: 'https://drive.google.com/drive/folders/vuon-hoa-ph3',
    status: 'Trình duyệt',
    created_by: 'Cô Nguyễn Thị Anh Đào',
  },
  {
    act_id: 'HD-2025-006',
    school_year: '2026-2027',
    campus_id: 'PH4',
    date: '2025-12-22',
    month_topic: 'Tháng 12: Uống nước nhớ nguồn',
    category: 'Phát thanh',
    title: 'Phát thanh Măng non số 08: Gương sáng "Đôi bạn cùng tiến" tại Phân hiệu 4',
    summary: 'Biểu dương 9 cặp đôi bạn cùng tiến khối 2-5 giúp nhau tiến bộ môn Toán và Tiếng Việt.',
    participants: 224,
    evidence_url: 'https://drive.google.com/file/d/ptmn-so-08-ph4',
    status: 'Trình duyệt',
    created_by: 'Thầy Nguyễn Văn Hiệu',
  },
  {
    act_id: 'HD-2025-007',
    school_year: '2026-2027',
    campus_id: 'DC',
    date: '2025-12-26',
    month_topic: 'Tháng 12: Uống nước nhớ nguồn',
    category: 'Cuộc thi',
    title: 'Sơ khảo Hội thi "Kể chuyện Bác Hồ và giới thiệu sách hay" cấp Liên đội',
    summary: '25 tiết mục đại diện Điểm chính và 4 Phân hiệu tranh tài, chọn 3 tiết mục xuất sắc dự thi cấp Huyện.',
    participants: 420,
    evidence_url: 'https://drive.google.com/drive/folders/ke-chuyen-bac-ho-2025',
    status: 'Đã duyệt',
    created_by: 'Cô Huỳnh Anh Thư',
  },
];

export const INITIAL_CONTESTS: ContestRecord[] = [
  {
    contest_id: 'CT-2025-001',
    school_year: '2026-2027',
    name: 'Cuộc thi Viết thư Quốc tế UPU lần thứ 55 (Khối 4 & 5)',
    movement_group: 'Viết thư UPU',
    campus_id: 'DC',
    class_id: 'CLS-DC-5A1',
    target_count: 308,
    submitted_count: 294,
    unit_label: 'bài dự thi',
    deadline: '2026-02-28',
    status: 'Đã nộp',
    evidence_url: 'https://drive.google.com/drive/folders/upu-55-dc',
  },
  {
    contest_id: 'CT-2025-002',
    school_year: '2026-2027',
    name: 'Cuộc thi Viết thư Quốc tế UPU lần thứ 55 (Khối 4 & 5)',
    movement_group: 'Viết thư UPU',
    campus_id: 'PH1',
    class_id: 'CLS-PH1-5B1',
    target_count: 106,
    submitted_count: 98,
    unit_label: 'bài dự thi',
    deadline: '2026-02-28',
    status: 'Đã duyệt',
    evidence_url: 'https://drive.google.com/drive/folders/upu-55-ph1',
  },
  {
    contest_id: 'CT-2025-003',
    school_year: '2026-2027',
    name: 'Cuộc thi Sưu tập và tìm hiểu Tem Bưu chính năm 2026',
    movement_group: 'Tem Bưu chính',
    campus_id: 'DC',
    class_id: 'CLS-DC-4A1',
    target_count: 450,
    submitted_count: 412,
    unit_label: 'bài dự thi',
    deadline: '2026-03-15',
    status: 'Trình duyệt',
    evidence_url: 'https://drive.google.com/drive/folders/tem-buu-chinh-dc',
  },
  {
    contest_id: 'CT-2025-004',
    school_year: '2026-2027',
    name: 'Cuộc thi Sưu tập và tìm hiểu Tem Bưu chính năm 2026',
    movement_group: 'Tem Bưu chính',
    campus_id: 'PH2',
    class_id: 'CLS-PH2-4C1',
    target_count: 150,
    submitted_count: 132,
    unit_label: 'bài dự thi',
    deadline: '2026-03-15',
    status: 'Trình duyệt',
    evidence_url: 'https://drive.google.com/drive/folders/tem-buu-chinh-ph2',
  },
  {
    contest_id: 'CT-2025-005',
    school_year: '2026-2027',
    name: 'Phong trào "Đọc sách vì tương lai" — Tủ sách Chi đội',
    movement_group: 'Đọc sách vì tương lai',
    campus_id: 'PH3',
    class_id: 'CLS-PH3-5D1',
    target_count: 254,
    submitted_count: 221,
    unit_label: 'bài cảm nhận',
    deadline: '2026-04-20',
    status: 'Đã duyệt',
    evidence_url: 'https://drive.google.com/drive/folders/doc-sach-ph3',
  },
  {
    contest_id: 'CT-2025-006',
    school_year: '2026-2027',
    name: 'Phong trào "Kế hoạch nhỏ" — Thu gom giấy vụn toàn Liên đội',
    movement_group: 'Kế hoạch nhỏ',
    campus_id: 'DC',
    class_id: 'CLS-DC-4A2',
    target_count: 1200,
    submitted_count: 1185,
    unit_label: 'kg giấy vụn',
    deadline: '2026-01-20',
    status: 'Đã duyệt',
    evidence_url: 'https://drive.google.com/drive/folders/ke-hoach-nho-dc',
  },
  {
    contest_id: 'CT-2025-007',
    school_year: '2026-2027',
    name: 'Phong trào "Kế hoạch nhỏ" — Thu gom giấy vụn',
    movement_group: 'Kế hoạch nhỏ',
    campus_id: 'PH4',
    class_id: 'CLS-PH4-4E1',
    target_count: 350,
    submitted_count: 278,
    unit_label: 'kg giấy vụn',
    deadline: '2026-01-20',
    status: 'Nháp',
    evidence_url: '',
  },
  {
    contest_id: 'CT-2025-008',
    school_year: '2026-2027',
    name: 'Thi đua "Nghìn việc tốt" — Sổ vàng làm theo 5 điều Bác Hồ dạy',
    movement_group: 'Nghìn việc tốt',
    campus_id: 'PH1',
    class_id: 'CLS-PH1-4B2',
    target_count: 320,
    submitted_count: 305,
    unit_label: 'việc tốt ghi nhận',
    deadline: '2026-05-10',
    status: 'Đã duyệt',
    evidence_url: 'https://drive.google.com/drive/folders/nghin-viec-tot-ph1',
  },
];

export const INITIAL_REWARDS: RewardDisciplineRecord[] = [
  {
    record_id: 'KT-2025-001',
    school_year: '2026-2027',
    campus_id: 'DC',
    class_id: 'CLS-DC-5A1',
    student_name: 'Trần Ngọc Khánh An',
    type: 'Khen thưởng',
    reason: 'Đạt giải Nhất Hội thi Kể chuyện Bác Hồ cấp Liên đội & Chỉ huy Đội giỏi',
    date: '2025-12-26',
    decision_ref: 'QĐ-18/2025-LĐ',
    amount_vnd: 200000,
    status: 'Đã duyệt',
  },
  {
    record_id: 'KT-2025-002',
    school_year: '2026-2027',
    campus_id: 'PH1',
    class_id: 'CLS-PH1-4B1',
    student_name: 'Huỳnh Thiên Phúc',
    type: 'Hỗ trợ Quỹ Đội',
    reason: 'Trao học bổng "Khăn quàng đỏ - Thắp sáng ước mơ" đợt 1 năm học 2025-2026',
    date: '2025-11-20',
    decision_ref: 'QĐ-12/2025-LĐ',
    amount_vnd: 500000,
    status: 'Đã duyệt',
  },
  {
    record_id: 'KT-2025-003',
    school_year: '2026-2027',
    campus_id: 'PH2',
    class_id: 'CLS-PH2-5C2',
    student_name: 'Lê Minh Khôi',
    type: 'Khen thưởng',
    reason: 'Nhặt được ví tiền trước cổng trường Phân hiệu 2 và trao trả phụ huynh (Nghìn việc tốt)',
    date: '2025-12-10',
    decision_ref: 'QĐ-15/2025-LĐ',
    amount_vnd: 150000,
    status: 'Đã duyệt',
  },
  {
    record_id: 'KT-2025-004',
    school_year: '2026-2027',
    campus_id: 'PH3',
    class_id: 'CLS-PH3-4D2',
    student_name: 'Nguyễn Văn Tùng',
    type: 'Nhắc nhở',
    reason: 'Chưa đeo khăn quàng đỏ đúng quy định trong giờ Sinh hoạt dưới cờ 2 tuần liên tiếp (đã phối hợp GVCN)',
    date: '2025-12-15',
    decision_ref: 'BB-09/2025-PH3',
    amount_vnd: 0,
    status: 'Trình duyệt',
  },
  {
    record_id: 'KT-2025-005',
    school_year: '2026-2027',
    campus_id: 'PH4',
    class_id: 'CLS-PH4-3E1',
    student_name: 'Phạm Thị Bé Tư',
    type: 'Hỗ trợ Quỹ Đội',
    reason: 'Hỗ trợ cặp sách, đồng phục và sách giáo khoa từ Quỹ Kế hoạch nhỏ Phân hiệu 4',
    date: '2025-12-20',
    decision_ref: 'QĐ-17/2025-LĐ',
    amount_vnd: 450000,
    status: 'Đã duyệt',
  },
  {
    record_id: 'KT-2025-006',
    school_year: '2026-2027',
    campus_id: 'DC',
    class_id: 'CLS-DC-4A1',
    student_name: 'Tập thể Chi đội 4A1',
    type: 'Khen thưởng',
    reason: 'Đạt danh hiệu "Chi đội dẫn đầu thi đua Tháng 11 - Tôn sư trọng đạo" khối 4 Điểm chính',
    date: '2025-11-30',
    decision_ref: 'QĐ-14/2025-LĐ',
    amount_vnd: 300000,
    status: 'Đã duyệt',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogRecord[] = [
  {
    log_id: 'LOG-2025-001',
    timestamp: '2025-12-26 09:15:20',
    user_email: 'hieutruong@thlevantam.edu.vn',
    role: 'ADMIN_BGH',
    action: 'APPROVE',
    entity: 'PLANS',
    record_id: 'KH-2025-001',
    detail: 'Phê duyệt Chương trình Công tác Đội năm học 2025-2026 toàn Liên đội.',
  },
  {
    log_id: 'LOG-2025-002',
    timestamp: '2025-12-26 10:42:05',
    user_email: 'tpt.doi@thlevantam.edu.vn',
    role: 'TPT_DOI',
    action: 'CREATE',
    entity: 'ACTIVITIES',
    record_id: 'HD-2025-007',
    detail: 'Cập nhật nhật ký Sơ khảo Hội thi Kể chuyện Bác Hồ cấp Liên đội (420 HS).',
  },
  {
    log_id: 'LOG-2025-003',
    timestamp: '2025-12-26 14:18:51',
    user_email: 'phanhieu1@thlevantam.edu.vn',
    role: 'PHAN_HIEU',
    action: 'UPDATE',
    entity: 'CONTESTS',
    record_id: 'CT-2025-002',
    detail: 'Cập nhật số bài dự thi UPU Phân hiệu 1: 98/106 bài (92.5%).',
  },
  {
    log_id: 'LOG-2025-004',
    timestamp: '2025-12-27 08:05:12',
    user_email: 'tpt.doi@thlevantam.edu.vn',
    role: 'TPT_DOI',
    action: 'EXPORT',
    entity: 'REPORTS',
    record_id: 'BC-HK1-2025',
    detail: 'Xuất Báo cáo Sơ kết Công tác Đội Học kỳ I toàn Liên đội (Điểm chính & 4 Phân hiệu).',
  },
];

export function createInitialDatabase(): DoiDatabase {
  return {
    config: { ...INITIAL_CONFIG },
    users: INITIAL_USERS.map((u) => ({ ...u })),
    campuses: INITIAL_CAMPUSES.map((c) => ({ ...c })),
    classes: INITIAL_CLASSES.map((c) => ({ ...c })),
    plans: INITIAL_PLANS.map((p) => ({ ...p })),
    activities: INITIAL_ACTIVITIES.map((a) => ({ ...a })),
    contests: INITIAL_CONTESTS.map((c) => ({ ...c })),
    rewards: INITIAL_REWARDS.map((r) => ({ ...r })),
    auditLogs: INITIAL_AUDIT_LOGS.map((l) => ({ ...l })),
  };
}
