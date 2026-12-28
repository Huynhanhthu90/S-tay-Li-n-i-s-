import React, { useMemo, useRef, useState } from 'react';
import { FileSpreadsheet, FileText, Printer } from 'lucide-react';
import {
  ActivityRecord,
  Campus,
  ClassUnit,
  ContestRecord,
  PlanRecord,
  RewardDisciplineRecord,
  SchoolConfig,
} from '../types/doi';
import {
  exportToExcelCSV,
  exportToWordDoc,
  formatCurrencyVN,
  formatDateVN,
} from '../services/dataService';

interface ReportsViewProps {
  config: SchoolConfig;
  campuses: Campus[];
  classes: ClassUnit[];
  plans: PlanRecord[];
  activities: ActivityRecord[];
  contests: ContestRecord[];
  rewards: RewardDisciplineRecord[];
  selectedCampusId: string;
  onLogExport: (detail: string) => void;
}

type ReportTemplate = 'summary' | 'inspection' | 'contests';

export const ReportsView: React.FC<ReportsViewProps> = ({
  config,
  campuses,
  classes,
  plans,
  activities,
  contests,
  rewards,
  selectedCampusId,
  onLogExport,
}) => {
  const [template, setTemplate] = useState<ReportTemplate>('summary');
  const [inspectionCampusId, setInspectionCampusId] = useState<string>(
    selectedCampusId !== 'ALL' ? selectedCampusId : 'PH1'
  );
  const [docNumber, setDocNumber] = useState('19/BC-LĐ');
  const [reportPeriod, setReportPeriod] = useState('HỌC KỲ I');
  const a4Ref = useRef<HTMLDivElement>(null);

  const today = new Date();
  const dateStringVN = `ngày ${String(today.getDate()).padStart(2, '0')} tháng ${String(today.getMonth() + 1).padStart(2, '0')} năm ${today.getFullYear()}`;

  const campusStats = useMemo(() => {
    return campuses.map((cp) => {
      const cpClasses = classes.filter((c) => c.campus_id === cp.campus_id);
      const cpActs = activities.filter((a) => a.campus_id === cp.campus_id);
      const cpContests = contests.filter((c) => c.campus_id === cp.campus_id);
      const target = cpContests.reduce((s, c) => s + c.target_count, 0);
      const submitted = cpContests.reduce((s, c) => s + c.submitted_count, 0);
      return {
        ...cp,
        classCount: cpClasses.length,
        chiDoiCount: cpClasses.filter((c) => c.type === 'Chi đội').length,
        saoCount: cpClasses.filter((c) => c.type === 'Sao Nhi đồng').length,
        studentCount: cpClasses.reduce((s, c) => s + c.student_count, 0),
        doiVienCount: cpClasses.reduce((s, c) => s + c.doi_vien_count, 0),
        nhiDongCount: cpClasses.reduce((s, c) => s + c.nhi_dong_count, 0),
        actCount: cpActs.length,
        contestRate: target > 0 ? Math.round((submitted / target) * 1000) / 10 : 0,
      };
    });
  }, [campuses, classes, activities, contests]);

  const grandTotals = useMemo(() => {
    const totalFund = rewards.reduce((s, r) => s + r.amount_vnd, 0);
    return {
      classes: classes.length,
      students: classes.reduce((s, c) => s + c.student_count, 0),
      doiVien: classes.reduce((s, c) => s + c.doi_vien_count, 0),
      nhiDong: classes.reduce((s, c) => s + c.nhi_dong_count, 0),
      approvedPlans: plans.filter((p) => p.status === 'Đã duyệt' || p.status === 'Đã nộp').length,
      totalPlans: plans.length,
      totalActs: activities.length,
      totalFund,
    };
  }, [classes, plans, activities, rewards]);

  const inspectedCampus = useMemo(
    () => campusStats.find((c) => c.campus_id === inspectionCampusId) || campusStats[0],
    [campusStats, inspectionCampusId]
  );

  const inspectedClasses = useMemo(
    () => classes.filter((c) => c.campus_id === inspectedCampus?.campus_id),
    [classes, inspectedCampus]
  );

  const handlePrint = () => {
    onLogExport(`In biểu mẫu A4 (${template === 'summary' ? 'Báo cáo tổng hợp' : template === 'inspection' ? 'Biên bản kiểm tra' : 'Tổng hợp cuộc thi'}).`);
    window.print();
  };

  const handleExportWord = () => {
    if (!a4Ref.current) return;
    const fileLabel =
      template === 'summary'
        ? `BaoCao_CongTacDoi_${config.school_year}`
        : template === 'inspection'
          ? `BienBan_KiemTra_${inspectedCampus?.campus_id}_${config.school_year}`
          : `TongHop_CuocThi_${config.school_year}`;
    exportToWordDoc(fileLabel, a4Ref.current.innerHTML);
    onLogExport(`Xuất file Word (.doc) chuẩn thể thức hành chính: ${fileLabel}.doc`);
  };

  const handleExportExcel = () => {
    exportToExcelCSV(
      `TongHop_SoLieu_LienDoi_${config.school_year}`,
      ['Mã điểm trường', 'Tên điểm trường', 'Phụ trách', 'Số lớp', 'Chi đội', 'Sao Nhi đồng', 'Sĩ số HS', 'Đội viên', 'Nhi đồng', 'Hoạt động', 'Tỷ lệ cuộc thi (%)'],
      campusStats.map((c) => [
        c.campus_id,
        c.campus_name,
        c.leader_name,
        c.classCount,
        c.chiDoiCount,
        c.saoCount,
        c.studentCount,
        c.doiVienCount,
        c.nhiDongCount,
        c.actCount,
        c.contestRate,
      ])
    );
    onLogExport(`Xuất bảng tổng hợp số liệu 5 điểm trường ra Excel (.csv).`);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar (hidden when printing) */}
      <div className="no-print space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Báo cáo định kỳ & Biểu mẫu In ấn A4</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Chuẩn thể thức văn bản hành chính Đội TNTP Hồ Chí Minh — hỗ trợ In trực tiếp A4, xuất Word (.doc) và Excel (.csv)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              Xuất Excel
            </button>
            <button
              type="button"
              onClick={handleExportWord}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
            >
              <FileText className="w-4 h-4 text-sky-700" />
              Xuất Word (.doc)
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#C81E1E] hover:bg-[#9B1C1C] rounded-lg whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              In biểu mẫu A4 / PDF
            </button>
          </div>
        </div>

        {/* Template Selector & Document Options */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-end justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setTemplate('summary');
                setDocNumber('19/BC-LĐ');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                template === 'summary' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Báo cáo Tổng hợp Liên đội
            </button>
            <button
              type="button"
              onClick={() => {
                setTemplate('inspection');
                setDocNumber('05/BB-KTĐ');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                template === 'inspection' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Biên bản Kiểm tra Phân hiệu
            </button>
            <button
              type="button"
              onClick={() => {
                setTemplate('contests');
                setDocNumber('22/TH-LĐ');
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                template === 'contests' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tổng hợp Cuộc thi & Phong trào
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 mb-1">Số hiệu văn bản</label>
              <input
                type="text"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="w-32 px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded-md"
              />
            </div>
            {template === 'summary' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Kỳ báo cáo</label>
                <select
                  value={reportPeriod}
                  onChange={(e) => setReportPeriod(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  <option value="THÁNG 12">Báo cáo Tháng</option>
                  <option value="HỌC KỲ I">Sơ kết Học kỳ I</option>
                  <option value="NĂM HỌC">Tổng kết Năm học</option>
                </select>
              </div>
            )}
            {template === 'inspection' && (
              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Điểm trường kiểm tra</label>
                <select
                  value={inspectionCampusId}
                  onChange={(e) => setInspectionCampusId(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                >
                  {campuses.map((c) => (
                    <option key={c.campus_id} value={c.campus_id}>
                      {c.campus_name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Lưu ý lưu trữ: Bản số hỗ trợ tra cứu, tổng hợp và in biểu mẫu nhanh; đơn vị lưu bản in giấy có chữ ký sống và con dấu đỏ của Ban Giám hiệu theo quy định hồ sơ nhà trường.
        </p>
      </div>

      {/* A4 Sheet Preview */}
      <div className="print-only-container bg-slate-100/80 border border-slate-200 rounded-xl p-4 sm:p-8 overflow-x-auto">
        <div
          ref={a4Ref}
          className="a4-paper mx-auto w-full max-w-[820px] min-h-[1040px] bg-white border border-slate-300 shadow-xs px-8 sm:px-12 py-10 text-[13.5px] leading-relaxed"
        >
          {/* Official Header Table */}
          <table className="no-border w-full mb-5" style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              <tr>
                <td className="text-center align-top" style={{ width: '46%', border: 'none', padding: '2px' }}>
                  <div className="text-xs font-bold uppercase">{config.superior_council}</div>
                  <div className="text-xs font-bold uppercase mt-0.5">{config.lien_doi_name}</div>
                  <div className="mx-auto w-24 border-b border-black my-1" />
                  <div className="text-xs mt-1">Số: {docNumber}</div>
                </td>
                <td className="text-center align-top" style={{ width: '54%', border: 'none', padding: '2px' }}>
                  <div className="text-xs font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
                  <div className="text-xs font-bold mt-0.5">Độc lập - Tự do - Hạnh phúc</div>
                  <div className="mx-auto w-32 border-b border-black my-1" />
                  <div className="text-xs italic mt-1">
                    {config.district_name}, {dateStringVN}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {template === 'summary' && (
            <div>
              <div className="text-center my-6">
                <div className="text-base font-bold uppercase">
                  BÁO CÁO {reportPeriod} CÔNG TÁC ĐỘI VÀ PHONG TRÀO THIẾU NHI
                </div>
                <div className="text-sm font-bold mt-1">Năm học {config.school_year}</div>
                <div className="text-xs italic mt-1">Chủ đề năm học: “{config.motto_year}”</div>
              </div>

              <div className="font-bold uppercase mt-4 mb-1.5">I. Đặc điểm tình hình & Quy mô Liên đội</div>
              <p className="mb-2 text-justify">
                Trong năm học {config.school_year}, {config.lien_doi_name} quản lý đồng bộ <strong>05 điểm trường</strong>{' '}
                (gồm Điểm chính và 04 Phân hiệu trực thuộc) với tổng quy mô{' '}
                <strong>{grandTotals.classes} lớp</strong> và{' '}
                <strong>{grandTotals.students.toLocaleString('vi-VN')} học sinh</strong> (trong đó có{' '}
                <strong>{grandTotals.doiVien.toLocaleString('vi-VN')} Đội viên</strong> và{' '}
                <strong>{grandTotals.nhiDong.toLocaleString('vi-VN')} Nhi đồng</strong>).
              </p>

              <table className="w-full border-collapse my-3 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black p-1.5 text-center">STT</th>
                    <th className="border border-black p-1.5 text-left">Điểm trường / Phân hiệu</th>
                    <th className="border border-black p-1.5 text-left">Phụ trách</th>
                    <th className="border border-black p-1.5 text-right">Số lớp</th>
                    <th className="border border-black p-1.5 text-right">Sĩ số HS</th>
                    <th className="border border-black p-1.5 text-right">Đội viên</th>
                    <th className="border border-black p-1.5 text-right">Hoạt động</th>
                    <th className="border border-black p-1.5 text-right">Cuộc thi (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {campusStats.map((cp, idx) => (
                    <tr key={cp.campus_id}>
                      <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                      <td className="border border-black p-1.5 font-medium">{cp.campus_name}</td>
                      <td className="border border-black p-1.5">{cp.leader_name}</td>
                      <td className="border border-black p-1.5 text-right">{cp.classCount}</td>
                      <td className="border border-black p-1.5 text-right">
                        {cp.studentCount.toLocaleString('vi-VN')}
                      </td>
                      <td className="border border-black p-1.5 text-right">
                        {cp.doiVienCount.toLocaleString('vi-VN')}
                      </td>
                      <td className="border border-black p-1.5 text-right">{cp.actCount}</td>
                      <td className="border border-black p-1.5 text-right">
                        {cp.contestRate > 0 ? `${cp.contestRate}%` : '—'}
                      </td>
                    </tr>
                  ))}
                  <tr className="font-bold bg-slate-50">
                    <td colSpan={3} className="border border-black p-1.5 text-center">
                      TỔNG CỘNG TOÀN LIÊN ĐỘI
                    </td>
                    <td className="border border-black p-1.5 text-right">{grandTotals.classes}</td>
                    <td className="border border-black p-1.5 text-right">
                      {grandTotals.students.toLocaleString('vi-VN')}
                    </td>
                    <td className="border border-black p-1.5 text-right">
                      {grandTotals.doiVien.toLocaleString('vi-VN')}
                    </td>
                    <td className="border border-black p-1.5 text-right">{grandTotals.totalActs}</td>
                    <td className="border border-black p-1.5 text-right">Đạt</td>
                  </tr>
                </tbody>
              </table>

              <div className="font-bold uppercase mt-4 mb-1.5">
                II. Kết quả triển khai Kế hoạch, SHDC & Phong trào thi đua
              </div>
              <ul className="list-disc pl-6 space-y-1 text-justify">
                <li>
                  <strong>Công tác lập kế hoạch & chủ điểm:</strong> Đã ban hành {grandTotals.totalPlans} kế hoạch chuyên đề, trong đó {grandTotals.approvedPlans} kế hoạch đã được Ban Giám hiệu phê duyệt và triển khai đồng bộ đến 4 Phân hiệu.
                </li>
                <li>
                  <strong>Sinh hoạt dưới cờ & Phát thanh Măng non:</strong> Tổ chức {grandTotals.totalActs} hoạt động chuyên đề (SHDC theo chủ điểm tháng, phát thanh Măng non chia sẻ file âm thanh tới các Phân hiệu, giáo dục kỹ năng sống và truyền thống).
                </li>
                <li>
                  <strong>Công tác Khen thưởng & Quỹ Đội:</strong> Đã ghi nhận {rewards.length} lượt khen thưởng / hỗ trợ Quỹ Đội với tổng kinh phí {formatCurrencyVN(grandTotals.totalFund)} trao học bổng "Khăn quàng đỏ" và tuyên dương gương "Nghìn việc tốt".
                </li>
              </ul>
            </div>
          )}

          {template === 'inspection' && inspectedCampus && (
            <div>
              <div className="text-center my-6">
                <div className="text-base font-bold uppercase">
                  BIÊN BẢN KIỂM TRA CÔNG TÁC ĐỘI VÀ PHONG TRÀO THIẾU NHI
                </div>
                <div className="text-sm font-bold mt-1">
                  Đơn vị được kiểm tra: {inspectedCampus.campus_name}
                </div>
                <div className="text-xs italic mt-1">Năm học {config.school_year}</div>
              </div>

              <div className="space-y-1.5 mb-3">
                <div>
                  <strong>1. Thời gian, địa điểm:</strong> {dateStringVN}, tại {inspectedCampus.campus_name} ({inspectedCampus.address}).
                </div>
                <div>
                  <strong>2. Thành phần đoàn kiểm tra:</strong> {config.principal_name} (Hiệu trưởng), {config.tpt_name} (Giáo viên Tổng phụ trách Đội).
                </div>
                <div>
                  <strong>3. Đại diện đơn vị được kiểm tra:</strong> {inspectedCampus.leader_name} (Phụ trách công tác Đội tại {inspectedCampus.short_name}).
                </div>
              </div>

              <div className="font-bold uppercase mt-4 mb-1.5">
                II. Kết quả kiểm tra hồ sơ Chi đội / Sao Nhi đồng ({inspectedCampus.classCount} lớp — {inspectedCampus.studentCount} học sinh)
              </div>
              <table className="w-full border-collapse my-2 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black p-1.5 text-center">STT</th>
                    <th className="border border-black p-1.5 text-left">Lớp</th>
                    <th className="border border-black p-1.5 text-left">Tổ chức</th>
                    <th className="border border-black p-1.5 text-left">GVCN</th>
                    <th className="border border-black p-1.5 text-right">Sĩ số</th>
                    <th className="border border-black p-1.5 text-right">Đội viên</th>
                    <th className="border border-black p-1.5 text-left">Xếp loại / Danh hiệu</th>
                  </tr>
                </thead>
                <tbody>
                  {inspectedClasses.map((cls, idx) => (
                    <tr key={cls.class_id}>
                      <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                      <td className="border border-black p-1.5 font-bold">{cls.class_name}</td>
                      <td className="border border-black p-1.5">{cls.type}</td>
                      <td className="border border-black p-1.5">{cls.gvcn}</td>
                      <td className="border border-black p-1.5 text-right">{cls.student_count}</td>
                      <td className="border border-black p-1.5 text-right">{cls.doi_vien_count}</td>
                      <td className="border border-black p-1.5">{cls.title_status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="font-bold uppercase mt-4 mb-1">III. Kết luận & Kiến nghị</div>
              <p className="text-justify">
                Hồ sơ Sổ Chi đội, Sao Nhi đồng và nhật ký Sinh hoạt dưới cờ tại {inspectedCampus.campus_name} được cập nhật đầy đủ, đúng tiến độ chỉ đạo từ Điểm chính. Đề nghị tiếp tục duy trì nền nếp đeo khăn quàng đỏ và hoàn thiện minh chứng ảnh Google Drive định kỳ cuối tháng.
              </p>
            </div>
          )}

          {template === 'contests' && (
            <div>
              <div className="text-center my-6">
                <div className="text-base font-bold uppercase">
                  BẢNG TỔNG HỢP TIẾN ĐỘ CUỘC THI VÀ PHONG TRÀO THI ĐUA
                </div>
                <div className="text-sm font-bold mt-1">Năm học {config.school_year}</div>
              </div>

              <table className="w-full border-collapse my-3 text-xs">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-black p-1.5 text-center">STT</th>
                    <th className="border border-black p-1.5 text-left">Tên cuộc thi / Phong trào</th>
                    <th className="border border-black p-1.5 text-left">Điểm trường</th>
                    <th className="border border-black p-1.5 text-right">Chỉ tiêu</th>
                    <th className="border border-black p-1.5 text-right">Đã nộp</th>
                    <th className="border border-black p-1.5 text-right">Tỷ lệ</th>
                    <th className="border border-black p-1.5 text-center">Hạn nộp</th>
                    <th className="border border-black p-1.5 text-left">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {contests.map((c, idx) => {
                    const pct = c.target_count > 0 ? Math.round((c.submitted_count / c.target_count) * 1000) / 10 : 0;
                    const cpName = campuses.find((cp) => cp.campus_id === c.campus_id)?.short_name || c.campus_id;
                    return (
                      <tr key={c.contest_id}>
                        <td className="border border-black p-1.5 text-center">{idx + 1}</td>
                        <td className="border border-black p-1.5">{c.name}</td>
                        <td className="border border-black p-1.5">{cpName}</td>
                        <td className="border border-black p-1.5 text-right">
                          {c.target_count.toLocaleString('vi-VN')}
                        </td>
                        <td className="border border-black p-1.5 text-right">
                          {c.submitted_count.toLocaleString('vi-VN')}
                        </td>
                        <td className="border border-black p-1.5 text-right font-bold">{pct}%</td>
                        <td className="border border-black p-1.5 text-center">{formatDateVN(c.deadline)}</td>
                        <td className="border border-black p-1.5">{c.status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Official Signature Footer */}
          <table className="no-border w-full mt-10" style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              <tr>
                <td className="text-center align-top" style={{ width: '50%', border: 'none' }}>
                  <div className="font-bold uppercase text-xs">XÁC NHẬN CỦA BAN GIÁM HIỆU</div>
                  <div className="text-xs italic">(Ký, ghi rõ họ tên và đóng dấu)</div>
                  <div className="h-20" />
                  <div className="font-bold text-xs">{config.principal_name}</div>
                </td>
                <td className="text-center align-top" style={{ width: '50%', border: 'none' }}>
                  <div className="font-bold uppercase text-xs">TM. BAN CHỈ HUY LIÊN ĐỘI</div>
                  <div className="font-bold uppercase text-xs">GIÁO VIÊN TỔNG PHỤ TRÁCH ĐỘI</div>
                  <div className="text-xs italic">(Ký, ghi rõ họ tên)</div>
                  <div className="h-16" />
                  <div className="font-bold text-xs">{config.tpt_name}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
