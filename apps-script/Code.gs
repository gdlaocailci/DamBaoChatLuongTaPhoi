/**
 * PHẦN MỀM TỰ ĐÁNH GIÁ CHẤT LƯỢNG GIÁO DỤC THEO THÔNG TƯ 57/2026/TT-BGDĐT
 * Giai đoạn 1: kho minh chứng số, phiếu chấm, kết luận mức (tiểu học, THCS).
 * Chạy trong tệp Google Sheets thuộc tài khoản Google của nhà trường.
 * Chỉ ĐỌC sổ điện tử hiện có; không ghi vào sổ.
 */

// ===================== HẰNG SỐ =====================
const BAT_BUOC = ['1.3', '1.4', '2.1', '2.2', '3.1', '3.2', '4.1', '4.2'];
const DS_TIEU_CHI = ['1.1', '1.2', '1.3', '1.4', '2.1', '2.2', '2.3', '3.1', '3.2', '3.3', '3.4', '3.5', '4.1', '4.2', '4.3'];
const TEN_CAP = { TH: 'Tiểu học', THCS: 'Trung học cơ sở' };
const VAI_TRO = { QUAN_TRI: 'QUAN_TRI', HOI_DONG: 'HOI_DONG', NOP_MC: 'NOP_MC', XEM: 'XEM' };

const SH = {
  CAU_HINH: 'CAU_HINH', PHAN_QUYEN: 'PHAN_QUYEN', DM_TIEUCHI: 'DM_TIEUCHI', DM_YEUCAU: 'DM_YEUCAU',
  DM_MINHCHUNG: 'DM_MINHCHUNG', CHAM_TDG: 'CHAM_TDG', KET_LUAN: 'KET_LUAN', KH_CAI_TIEN: 'KH_CAI_TIEN',
  DU_LIEU_DL: 'DU_LIEU_DL', RA_SOAT: 'RA_SOAT', NHAT_KY: 'NHAT_KY'
};

const TIEU_DE = {
  CAU_HINH: ['Tham số', 'Giá trị', 'Ghi chú'],
  PHAN_QUYEN: ['Email', 'Họ tên', 'Vai trò', 'Tiêu chí phân công', 'Ghi chú'],
  DM_TIEUCHI: ['Mã tiêu chí', 'Tiêu chuẩn', 'Tên tiêu chí', 'Bắt buộc', 'Mức 1', 'Mức 2', 'Minh chứng gợi ý',
    'Dữ liệu định lượng chính', 'Ghi chú áp dụng – Tiểu học (đề xuất)', 'Ghi chú áp dụng – THCS (đề xuất)'],
  DM_YEUCAU: ['Mã yêu cầu', 'Mã tiêu chí', 'Mức', 'Yêu cầu thành phần (tách ý từ Phụ lục II)'],
  DM_MINHCHUNG: ['Mã minh chứng', 'Tên minh chứng', 'Số/ký hiệu, ngày ban hành', 'Năm học', 'Cấp áp dụng',
    'Tiêu chí sử dụng', 'Nguồn', 'Định dạng', 'Liên kết', 'File ID', 'Vị trí bản giấy', 'Người nộp', 'Ngày nộp',
    'Trạng thái', 'Người duyệt', 'Ghi chú'],
  CHAM_TDG: ['Khóa', 'Năm học', 'Cấp', 'Mã tiêu chí', 'Bắt buộc', 'Mô tả hiện trạng Mức 1 (kèm mã MC)',
    'Kết quả Mức 1', 'Mô tả hiện trạng Mức 2 (kèm mã MC)', 'Kết quả Mức 2', 'Mức đạt', 'Điểm mạnh', 'Hạn chế',
    'Người phụ trách', 'Trạng thái'],
  KET_LUAN: ['Năm học', 'Cấp', 'Số tiêu chí đã chấm', 'Bắt buộc đạt Mức 1 trở lên (/8)', 'Bắt buộc đạt Mức 2 (/8)',
    'Còn lại đạt Mức 1 trở lên (/7)', 'Còn lại đạt Mức 2 (/7)', 'Mức đạt', 'Cảnh báo', 'Thời điểm tính'],
  KH_CAI_TIEN: ['Năm học', 'Cấp', 'Tiêu chí liên quan', 'TT', 'Nội dung cải tiến', 'Mục tiêu cải tiến',
    'Hoạt động/giải pháp', 'Chỉ số đánh giá kết quả', 'Thời gian thực hiện', 'Đơn vị/cá nhân phụ trách',
    'Nguồn lực bảo đảm', 'Thông tin, dữ liệu, minh chứng dự kiến', 'Mức độ thực hiện', 'Rà soát cuối học kỳ I',
    'Rà soát cuối năm học'],
  DU_LIEU_DL: ['Khóa', 'Năm học', 'Cấp', 'Mã tiêu chí', 'Chỉ số', 'Giá trị', 'Nguồn', 'Thời điểm chốt', 'Cách tính'],
  RA_SOAT: ['Loại', 'Năm học', 'Cấp', 'Đối tượng', 'Nội dung'],
  NHAT_KY: ['Thời gian', 'Email', 'Thao tác', 'Đối tượng', 'Chi tiết']
};

const DS_NGUON = ['Drive', 'Sổ điện tử', 'CSDL ngành', 'Bản giấy'];
const DS_TRANG_THAI_MC = ['Chờ duyệt', 'Đã duyệt', 'Hết giá trị'];
const DS_CAP_MC = ['TH', 'THCS', 'Chung'];

// ===================== TRÌNH ĐƠN =====================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Kiểm định TT57')
    .addItem('1. Cài đặt lần đầu', 'caiDat')
    .addItem('2. Khai báo năm học', 'khaiBaoNamHoc')
    .addSeparator()
    .addItem('Nộp minh chứng', 'moNopMinhChung')
    .addItem('Duyệt minh chứng đang chọn', 'duyetMinhChungDangChon')
    .addItem('Rà soát minh chứng và phiếu chấm', 'raSoat')
    .addSeparator()
    .addItem('Tính kết luận mức', 'tinhKetLuan')
    .addItem('Đồng bộ số liệu từ sổ điện tử (chỉ đọc)', 'dongBoSoDienTu')
    .addItem('Chốt năm học (khóa dữ liệu)', 'chotNamHoc')
    .addToUi();
}

// ===================== TIỆN ÍCH =====================
/**
 * Bảng tính dữ liệu. Mã gắn với bảng tính (Tiện ích mở rộng > Apps Script) dùng bảng tính đó;
 * khi gọi qua Web App mà không xác định được, dùng ID lưu trong Thuộc tính tập lệnh SPREADSHEET_ID
 * (tự ghi khi chạy "Cài đặt lần đầu", hoặc điền tay trong Cài đặt dự án > Thuộc tính tập lệnh).
 */
function ss_() {
  const ss = SpreadsheetApp.getActive();
  if (ss) return ss;
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Mã Apps Script chưa gắn với bảng tính dữ liệu. Hãy tạo mã từ bảng tính (Tiện ích mở rộng > Apps Script) rồi chạy "Cài đặt lần đầu", hoặc khai báo SPREADSHEET_ID trong Cài đặt dự án > Thuộc tính tập lệnh.');
  return SpreadsheetApp.openById(id);
}
function sheet_(ten) {
  const sh = ss_().getSheetByName(ten);
  if (!sh) throw new Error('Chưa có trang "' + ten + '". Hãy chạy "Cài đặt lần đầu".');
  return sh;
}
let EMAIL_API_ = '';   // email đã xác thực khi gọi qua Web App (Api.gs)
function email_() { return (EMAIL_API_ || Session.getActiveUser().getEmail() || '').toLowerCase(); }

function cauHinh_(thamSo) {
  const v = sheet_(SH.CAU_HINH).getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (v[i][0] === thamSo) return String(v[i][1]).trim();
  return '';
}
function datCauHinh_(thamSo, giaTri) {
  const sh = sheet_(SH.CAU_HINH), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (v[i][0] === thamSo) { sh.getRange(i + 1, 2).setValue(giaTri); return; }
  sh.appendRow([thamSo, giaTri, '']);
}
function dsCap_() { return cauHinh_('CAP_HOC').split(',').map(s => s.trim()).filter(Boolean); }

function nguoiDung_() {
  const e = email_();
  const v = sheet_(SH.PHAN_QUYEN).getDataRange().getValues();
  for (let i = 1; i < v.length; i++)
    if (e && String(v[i][0]).toLowerCase().trim() === e) return { email: e, hoTen: v[i][1], vaiTro: String(v[i][2]).trim(), phanCong: String(v[i][3]) };
  return { email: e, hoTen: '', vaiTro: '', phanCong: '' };
}
function vaiTro_() { return nguoiDung_().vaiTro; }
/** Hàm thuần: quản trị sửa mọi tiêu chí; Hội đồng sửa tiêu chí được phân công hoặc "Tất cả". */
function coQuyenTieuChi_(vaiTro, phanCong, maTC) {
  if (vaiTro === VAI_TRO.QUAN_TRI) return true;
  if (vaiTro !== VAI_TRO.HOI_DONG) return false;
  const ds = String(phanCong).split(',').map(s => s.trim());
  return ds.indexOf('Tất cả') >= 0 || ds.indexOf(maTC) >= 0;
}
function canQuyen_(dsVaiTro) {
  const vt = vaiTro_();
  if (dsVaiTro.indexOf(vt) < 0) throw new Error('Tài khoản ' + email_() + ' không có quyền thực hiện thao tác này.');
  return vt;
}
function ghiNhatKy_(thaoTac, doiTuong, chiTiet) {
  sheet_(SH.NHAT_KY).appendRow([new Date(), email_(), thaoTac, doiTuong, chiTiet || '']);
}
function chiSoCot_(tieuDe, ten) {
  const i = tieuDe.indexOf(ten);
  if (i < 0) throw new Error('Không tìm thấy cột "' + ten + '"');
  return i;
}
function taoTrang_(ten, tieuDe) {
  let sh = ss_().getSheetByName(ten);
  if (!sh) sh = ss_().insertSheet(ten);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, tieuDe.length).setValues([tieuDe]).setFontWeight('bold').setBackground('#d9e2f3').setWrap(true);
    sh.setFrozenRows(1);
  }
  return sh;
}
function thuMucCon_(cha, ten) {
  const it = cha.getFoldersByName(ten);
  return it.hasNext() ? it.next() : cha.createFolder(ten);
}
function dsDanhSach_(sh, cot, soDong, ds) {
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(ds, true).setAllowInvalid(false).build();
  sh.getRange(2, cot, soDong, 1).setDataValidation(rule);
}

// ===================== CÀI ĐẶT =====================
function caiDat() {
  const ui = SpreadsheetApp.getUi();
  const daCo = ss_().getSheetByName(SH.CAU_HINH);
  if (daCo && daCo.getLastRow() > 1 && vaiTro_() !== VAI_TRO.QUAN_TRI) throw new Error('Đã cài đặt. Chỉ quản trị được chạy lại.');

  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID', ss_().getId());
  Object.keys(TIEU_DE).forEach(k => taoTrang_(SH[k], TIEU_DE[k]));

  const ch = sheet_(SH.CAU_HINH);
  if (ch.getLastRow() === 1) {
    ch.getRange(2, 1, 10, 3).setValues([
      ['TEN_TRUONG', '', 'Tên trường theo quyết định mới nhất'],
      ['CAP_HOC', 'TH,THCS', 'Các cấp học, cách nhau dấu phẩy: TH, THCS'],
      ['NAM_HOC_HIEN_HANH', '2026-2027', 'Năm học đang tự đánh giá'],
      ['THU_MUC_GOC_ID', '', 'Tự điền khi cài đặt'],
      ['SO_DIEN_TU_TH_ID', '', 'ID sổ điện tử cấp tiểu học (chỉ đọc)'],
      ['SO_DIEN_TU_THCS_ID', '', 'ID sổ điện tử cấp THCS (chỉ đọc), nếu có'],
      ['NGAY_CONG_NHAN_CQG', '', 'Ngày ký quyết định công nhận chuẩn quốc gia (nếu có)'],
      ['MUC_DO_CQG', '', 'Mức độ 1 hoặc Mức độ 2'],
      ['NAM_HOC_DA_CHOT', '', 'Tự điền khi chốt năm học'],
      ['GOOGLE_CLIENT_ID', '', 'Mã OAuth Client ID của giao diện web (ketnoi.js), dùng xác thực khi gọi Web App']
    ]);
  }

  const pq = sheet_(SH.PHAN_QUYEN);
  if (pq.getLastRow() === 1) pq.appendRow([email_(), '', VAI_TRO.QUAN_TRI, 'Tất cả', 'Người cài đặt']);
  dsDanhSach_(pq, 3, 300, Object.keys(VAI_TRO));

  const tc = sheet_(SH.DM_TIEUCHI);
  if (tc.getLastRow() === 1) tc.getRange(2, 1, DM_TIEUCHI_DATA.length, DM_TIEUCHI_DATA[0].length).setValues(DM_TIEUCHI_DATA);
  const yc = sheet_(SH.DM_YEUCAU);
  if (yc.getLastRow() === 1) yc.getRange(2, 1, DM_YEUCAU_DATA.length, DM_YEUCAU_DATA[0].length).setValues(DM_YEUCAU_DATA);
  [tc, yc].forEach(sh => {
    sh.getDataRange().setWrap(true).setVerticalAlignment('top');
    if (!sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).length)
      sh.protect().setDescription('Danh mục theo Thông tư 57 - không sửa').setWarningOnly(true);
  });

  const mc = sheet_(SH.DM_MINHCHUNG);
  dsDanhSach_(mc, 5, 2000, DS_CAP_MC);
  dsDanhSach_(mc, 7, 2000, DS_NGUON);
  dsDanhSach_(mc, 14, 2000, DS_TRANG_THAI_MC);

  if (!cauHinh_('THU_MUC_GOC_ID')) {
    const goc = DriveApp.createFolder('KDCL_TT57');
    thuMucCon_(goc, '00_HO_SO_CHUNG');
    datCauHinh_('THU_MUC_GOC_ID', goc.getId());
  }
  const mac = ss_().getSheetByName('Sheet1') || ss_().getSheetByName('Trang tính1');
  if (mac && mac.getLastRow() === 0 && ss_().getSheets().length > 1) ss_().deleteSheet(mac);

  ghiNhatKy_('Cài đặt', 'Hệ thống', '');
  ui.alert('Đã cài đặt. Hãy điền TEN_TRUONG, ID sổ điện tử trong trang CAU_HINH, bổ sung tài khoản tại PHAN_QUYEN, sau đó chạy "Khai báo năm học".');
}

// ===================== KHAI BÁO NĂM HỌC =====================
function khaiBaoNamHoc() {
  canQuyen_([VAI_TRO.QUAN_TRI]);
  const ui = SpreadsheetApp.getUi();
  const tl = ui.prompt('Khai báo năm học', 'Nhập năm học (ví dụ 2026-2027). Có thể nhập các năm học trước để bổ sung dữ liệu 03 năm.', ui.ButtonSet.OK_CANCEL);
  if (tl.getSelectedButton() !== ui.Button.OK) return;
  const namHoc = tl.getResponseText().trim();
  if (!/^\d{4}-\d{4}$/.test(namHoc) || Number(namHoc.slice(5)) !== Number(namHoc.slice(0, 4)) + 1) throw new Error('Năm học không đúng dạng NNNN-NNNN.');
  khaiBaoNamHocCore_(namHoc);
  ui.alert('Đã khai báo năm học ' + namHoc + ' cho các cấp: ' + dsCap_().join(', ') + '.');
}

function khaiBaoNamHocCore_(namHoc) {
  const goc = DriveApp.getFolderById(cauHinh_('THU_MUC_GOC_ID'));
  const tmNam = thuMucCon_(goc, namHoc);
  thuMucCon_(tmNam, 'BAO_CAO');
  thuMucCon_(tmNam, 'HAN_CHE');
  ['1', '2', '3', '4'].forEach(t => {
    const tmTC = thuMucCon_(tmNam, 'TC' + t);
    DS_TIEU_CHI.filter(m => m[0] === t).forEach(m => thuMucCon_(tmTC, m));
  });

  const sh = sheet_(SH.CHAM_TDG);
  const v = sh.getDataRange().getValues();
  const daCo = new Set(v.slice(1).map(r => r[0]));
  const namTruoc = (Number(namHoc.slice(0, 4)) - 1) + '-' + namHoc.slice(0, 4);
  const cu = {};
  v.slice(1).forEach(r => { if (r[1] === namTruoc) cu[r[2] + '|' + r[3]] = r; });

  const moi = [];
  dsCap_().forEach(cap => DS_TIEU_CHI.forEach(ma => {
    const khoa = namHoc + '|' + cap + '|' + ma;
    if (daCo.has(khoa)) return;
    const c = cu[cap + '|' + ma];   // kế thừa mô tả năm trước làm bản nháp (Điều 8 khoản 5)
    moi.push([khoa, namHoc, cap, ma, BAT_BUOC.indexOf(ma) >= 0 ? 'Có' : 'Không',
      c ? c[5] : '', '', c ? c[7] : '', '', '', c ? c[10] : '', c ? c[11] : '', c ? c[12] : '', 'Nháp']);
  }));
  if (!moi.length) return;
  const dau = sh.getLastRow() + 1;
  sh.getRange(dau, 1, moi.length, moi[0].length).setValues(moi);
  sh.getRange(dau, 10, moi.length, 1).setFormulaR1C1('=IF(RC[-3]="Đạt",IF(RC[-1]="Đạt",2,1),IF(RC[-3]="Không đạt",0,""))');
  const dg = SpreadsheetApp.newDataValidation().requireValueInList(['Đạt', 'Không đạt'], true).build();
  sh.getRange(dau, 7, moi.length, 1).setDataValidation(dg);
  sh.getRange(dau, 9, moi.length, 1).setDataValidation(dg);
  const tt = SpreadsheetApp.newDataValidation().requireValueInList(['Nháp', 'Chờ Hội đồng', 'Hội đồng thông qua'], true).build();
  sh.getRange(dau, 14, moi.length, 1).setDataValidation(tt);
  sh.getRange(dau, 1, moi.length, 14).setWrap(true).setVerticalAlignment('top');
  ghiNhatKy_('Khai báo năm học', namHoc, moi.length + ' dòng phiếu chấm');
}

// ===================== MINH CHỨNG =====================
/** Hàm thuần: cấp số thứ tự kế tiếp cho tiêu chí từ danh sách mã đã có. */
function maKeTiep_(dsMa, maTieuChi) {
  const tienTo = 'MC.' + maTieuChi + '.';
  let lon = 0;
  dsMa.forEach(m => {
    m = String(m);
    if (m.indexOf(tienTo) === 0) { const n = Number(m.slice(tienTo.length)); if (n > lon) lon = n; }
  });
  return tienTo + String(lon + 1).padStart(2, '0');
}

function moNopMinhChung() {
  canQuyen_([VAI_TRO.QUAN_TRI, VAI_TRO.HOI_DONG, VAI_TRO.NOP_MC]);
  const html = HtmlService.createTemplateFromFile('Sidebar');
  html.namHoc = cauHinh_('NAM_HOC_HIEN_HANH');
  html.dsCap = DS_CAP_MC;
  html.dsTieuChi = DM_TIEUCHI_DATA.map(r => [r[0], r[2]]);
  SpreadsheetApp.getUi().showSidebar(html.evaluate().setTitle('Nộp minh chứng'));
}

/**
 * Gọi từ Sidebar. d = {ten, soKyHieu, namHoc, cap, tieuChi:[...], nguon, lienKet, viTriGiay, ghiChu,
 *                      tep:{ten, mime, base64}}
 */
function nopMinhChung(d) {
  canQuyen_([VAI_TRO.QUAN_TRI, VAI_TRO.HOI_DONG, VAI_TRO.NOP_MC]);
  if (!d.ten || !d.tieuChi || !d.tieuChi.length) throw new Error('Thiếu tên minh chứng hoặc tiêu chí.');
  if (DS_CAP_MC.indexOf(d.cap) < 0) throw new Error('Cấp áp dụng không hợp lệ.');
  const lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_(SH.DM_MINHCHUNG);
    const dsMa = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().flat() : [];
    const tcChinh = d.tieuChi[0];
    const ma = maKeTiep_(dsMa, tcChinh);
    let lienKet = d.lienKet || '', fileId = '', dinhDang = '';
    if (d.tep && d.tep.base64) {
      const goc = DriveApp.getFolderById(cauHinh_('THU_MUC_GOC_ID'));
      const tmNam = thuMucCon_(goc, d.namHoc);
      const tm = d.hanChe ? thuMucCon_(tmNam, 'HAN_CHE') : thuMucCon_(thuMucCon_(tmNam, 'TC' + tcChinh[0]), tcChinh);
      const duoi = (d.tep.ten.match(/\.[^.]+$/) || [''])[0];
      const blob = Utilities.newBlob(Utilities.base64Decode(d.tep.base64), d.tep.mime, ma + '_' + d.ten + '_' + d.namHoc + duoi);
      const f = tm.createFile(blob);
      fileId = f.getId(); lienKet = f.getUrl(); dinhDang = duoi.replace('.', '').toUpperCase();
    }
    sh.appendRow([ma, d.ten, d.soKyHieu || '', d.namHoc, d.cap, d.tieuChi.join(', '), d.nguon || 'Drive', dinhDang,
      lienKet, fileId, d.viTriGiay || '', email_(), new Date(), 'Chờ duyệt', '', d.ghiChu || '']);
    ghiNhatKy_('Nộp minh chứng', ma, d.ten);
    return ma;
  } finally { lock.releaseLock(); }
}

function duyetMinhChungDangChon() {
  canQuyen_([VAI_TRO.QUAN_TRI, VAI_TRO.HOI_DONG]);
  const sh = SpreadsheetApp.getActiveSheet();
  if (sh.getName() !== SH.DM_MINHCHUNG) throw new Error('Hãy chọn các dòng trong trang DM_MINHCHUNG.');
  const r = sh.getActiveRange();
  let n = 0;
  for (let i = r.getRow(); i < r.getRow() + r.getNumRows(); i++) {
    if (i < 2) continue;
    sh.getRange(i, 14, 1, 2).setValues([['Đã duyệt', email_()]]);
    ghiNhatKy_('Duyệt minh chứng', sh.getRange(i, 1).getValue(), ''); n++;
  }
  ss_().toast('Đã duyệt ' + n + ' minh chứng.');
}

function duyetMinhChungTheoMa_(dsMa) {
  const sh = sheet_(SH.DM_MINHCHUNG), v = sh.getDataRange().getValues();
  let n = 0;
  v.forEach((r, i) => {
    if (i && dsMa.indexOf(String(r[0])) >= 0) { sh.getRange(i + 1, 14, 1, 2).setValues([['Đã duyệt', email_()]]); ghiNhatKy_('Duyệt minh chứng', r[0], 'Web App'); n++; }
  });
  return n;
}

// ===================== RÀ SOÁT =====================
/** Hàm thuần: trả về danh sách phát hiện. mc, cham: mảng dòng (không gồm tiêu đề). */
function raSoatCore_(mc, cham, namHoc, dsCap) {
  const kq = [];
  const maCo = new Set(mc.map(r => String(r[0])));
  // 1. Tiêu chí chưa có minh chứng đã duyệt (theo năm học và cấp)
  dsCap.forEach(cap => DS_TIEU_CHI.forEach(tc => {
    const co = mc.some(r => r[3] === namHoc && (r[4] === cap || r[4] === 'Chung') && r[13] === 'Đã duyệt' &&
      String(r[5]).split(',').map(s => s.trim()).indexOf(tc) >= 0);
    if (!co) kq.push(['Thiếu minh chứng', namHoc, cap, tc, 'Chưa có minh chứng đã duyệt']);
  }));
  // 2. Minh chứng thiếu tiêu chí, thiếu liên kết/vị trí
  mc.forEach(r => {
    if (!String(r[5]).trim()) kq.push(['Minh chứng', r[3], r[4], r[0], 'Chưa gắn tiêu chí sử dụng']);
    if (!r[8] && !r[10]) kq.push(['Minh chứng', r[3], r[4], r[0], 'Chưa có liên kết hoặc vị trí bản giấy']);
  });
  // 3. Mã trích dẫn trong phiếu chấm nhưng không có trong danh mục; Mức 2 đạt khi Mức 1 chưa đạt
  cham.filter(r => r[1] === namHoc).forEach(r => {
    const trich = (String(r[5]) + ' ' + String(r[7])).match(/MC\.\d\.\d\.\d{2}/g) || [];
    trich.forEach(m => { if (!maCo.has(m)) kq.push(['Phiếu chấm', r[1], r[2], r[3], 'Trích mã ' + m + ' không có trong danh mục']); });
    if (r[8] === 'Đạt' && r[6] !== 'Đạt') kq.push(['Phiếu chấm', r[1], r[2], r[3], 'Mức 2 ghi Đạt nhưng Mức 1 chưa đạt (đánh giá tuần tự)']);
    if (r[6] === 'Đạt' && !trich.length) kq.push(['Phiếu chấm', r[1], r[2], r[3], 'Kết luận Đạt nhưng mô tả chưa trích mã minh chứng']);
  });
  return kq;
}

function raSoat() {
  const kq = raSoatDayDu_();
  sheet_(SH.RA_SOAT).activate();
  ss_().toast('Rà soát xong: ' + kq.length + ' nội dung cần xử lý.');
}

function raSoatDayDu_() {
  const namHoc = cauHinh_('NAM_HOC_HIEN_HANH');
  const mcSh = sheet_(SH.DM_MINHCHUNG), chSh = sheet_(SH.CHAM_TDG);
  const mc = mcSh.getDataRange().getValues().slice(1).filter(r => r[0]);
  const cham = chSh.getDataRange().getValues().slice(1);
  const kq = raSoatCore_(mc, cham, namHoc, dsCap_());
  mc.forEach(r => {   // kiểm tra tệp còn truy cập được
    if (r[9]) { try { DriveApp.getFileById(r[9]).getName(); } catch (e) { kq.push(['Minh chứng', r[3], r[4], r[0], 'Không mở được tệp trên Drive']); } }
  });
  const sh = sheet_(SH.RA_SOAT);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 5).clearContent();
  if (kq.length) sh.getRange(2, 1, kq.length, 5).setValues(kq);
  return kq;
}

// ===================== KẾT LUẬN =====================
/** Hàm thuần. muc: {'1.1':0|1|2,...} đủ 15 tiêu chí. Trả về {muc, ...thống kê} (Điều 5 khoản 3). */
function ketLuanCapHoc_(muc) {
  const bb = BAT_BUOC.map(m => muc[m]);
  const con = DS_TIEU_CHI.filter(m => BAT_BUOC.indexOf(m) < 0).map(m => muc[m]);
  const dem = (a, f) => a.filter(f).length;
  const tk = {
    bbM1: dem(bb, v => v >= 1), bbM2: dem(bb, v => v === 2),
    conM1: dem(con, v => v >= 1), conM2: dem(con, v => v === 2)
  };
  let kq = 0;
  if (tk.bbM2 === 8 && tk.conM2 >= 5 && tk.conM1 === 7) kq = 2;
  else if (tk.bbM1 === 8 && tk.conM1 >= 5) kq = 1;
  tk.muc = kq;
  return tk;
}
/** Trường nhiều cấp học: mức thấp nhất (Điều 15 khoản 2). */
function ketLuanTruong_(dsMuc) { return Math.min.apply(null, dsMuc); }

function tinhKetLuan() {
  tinhKetLuanCore_();
  sheet_(SH.KET_LUAN).activate();
}

function tinhKetLuanCore_() {
  const cham = sheet_(SH.CHAM_TDG).getDataRange().getValues().slice(1);
  const nhom = {};
  cham.forEach(r => {
    if (!r[1]) return;
    const k = r[1] + '|' + r[2];
    (nhom[k] = nhom[k] || {})[r[3]] = r[9];
  });
  const dsCap = dsCap_(), ra = [], bay = new Date();
  const namHocs = [...new Set(Object.keys(nhom).map(k => k.split('|')[0]))].sort();
  namHocs.forEach(nh => {
    const mucCap = [];
    let duCap = true;
    dsCap.forEach(cap => {
      const m = nhom[nh + '|' + cap] || {};
      const daCham = DS_TIEU_CHI.filter(t => m[t] === 0 || m[t] === 1 || m[t] === 2);
      if (daCham.length < 15) {
        duCap = false;
        ra.push([nh, TEN_CAP[cap] || cap, daCham.length, '', '', '', '', 'Chưa chấm đủ', 'Còn ' + (15 - daCham.length) + ' tiêu chí chưa chấm', bay]);
        return;
      }
      const tk = ketLuanCapHoc_(m);
      mucCap.push(tk.muc);
      const canh = [];
      if (tk.bbM1 < 8) canh.push('Có tiêu chí bắt buộc chưa đạt Mức 1');
      if (tk.muc === 1 && tk.bbM2 === 8 && tk.conM2 < 5) canh.push('Cần thêm ' + (5 - tk.conM2) + ' tiêu chí còn lại đạt Mức 2 để đạt Mức 2');
      ra.push([nh, TEN_CAP[cap] || cap, 15, tk.bbM1, tk.bbM2, tk.conM1, tk.conM2,
        tk.muc ? 'Mức ' + tk.muc : 'Không đạt Mức 1', canh.join('; '), bay]);
    });
    if (dsCap.length > 1) {
      const t = duCap ? ketLuanTruong_(mucCap) : null;
      ra.push([nh, 'TOÀN TRƯỜNG', '', '', '', '', '', t === null ? 'Chưa chấm đủ' : (t ? 'Mức ' + t : 'Không đạt Mức 1'),
        'Mức thấp nhất của các cấp học (Điều 15 khoản 2)', bay]);
    }
  });
  const sh = sheet_(SH.KET_LUAN);
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 10).clearContent();
  if (ra.length) sh.getRange(2, 1, ra.length, 10).setValues(ra);
  if (sh.getLastRow() > ra.length + 1) sh.getRange(ra.length + 2, 1, sh.getLastRow() - ra.length - 1, 10).clearContent();
  ghiChuanQuocGia_(sh, namHocs, ra, ra.length + 3);
  return ra;
}

/** Danh mục kiểm tra điều kiện công nhận chuẩn quốc gia (Điều 16). */
function ghiChuanQuocGia_(sh, namHocs, ra, dong) {
  const toanTruong = {};
  ra.forEach(r => { if (r[1] === 'TOÀN TRƯỜNG' || dsCap_().length === 1) toanTruong[r[0]] = r[7]; });
  let lienTiep = 0, truoc = null;
  namHocs.forEach(nh => {
    const ok = /^Mức/.test(toanTruong[nh] || '');
    const bd = Number(nh.slice(0, 4));
    lienTiep = ok ? (truoc !== null && bd === truoc + 1 ? lienTiep + 1 : 1) : 0;
    truoc = bd;
  });
  const cuoi = namHocs[namHocs.length - 1];
  const bang = [
    ['ĐIỀU KIỆN CÔNG NHẬN CHUẨN QUỐC GIA (Điều 16)', 'Tình trạng', '', '', '', '', '', '', '', ''],
    ['a) Ít nhất một khóa học sinh hoàn thành chương trình cấp học cao nhất', 'Hội đồng xác nhận', '', '', '', '', '', '', '', ''],
    ['b) Dữ liệu tự đánh giá, kết quả cải tiến của ít nhất 03 năm học liên tiếp', 'Hiện có ' + lienTiep + ' năm học liên tiếp có kết luận', '', '', '', '', '', '', '', ''],
    ['c) Mức thực hiện bảo đảm chất lượng năm học gần nhất (' + (cuoi || '') + ')', toanTruong[cuoi] || '', '', '', '', '', '', '', '', ''],
    ['d) Cơ sở vật chất, thiết bị, an toàn theo quy định cho mức độ tương ứng', 'Hội đồng xác nhận', '', '', '', '', '', '', '', '']
  ];
  const ngay = cauHinh_('NGAY_CONG_NHAN_CQG');
  if (ngay) {
    const d = new Date(ngay), het = new Date(d); het.setFullYear(d.getFullYear() + 5);
    bang.push(['Bằng công nhận (' + cauHinh_('MUC_DO_CQG') + ') hết hạn', Utilities.formatDate(het, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy') + ' (giá trị 05 năm, Điều 19)', '', '', '', '', '', '', '', '']);
  }
  sh.getRange(dong, 1, bang.length, 10).setValues(bang);
  sh.getRange(dong, 1, 1, 2).setFontWeight('bold');
}

// ===================== ĐỒNG BỘ SỔ ĐIỆN TỬ (CHỈ ĐỌC) =====================
function dongBoSoDienTu() {
  canQuyen_([VAI_TRO.QUAN_TRI]);
  const namHoc = cauHinh_('NAM_HOC_HIEN_HANH');
  const kq = [];
  [['TH', 'SO_DIEN_TU_TH_ID'], ['THCS', 'SO_DIEN_TU_THCS_ID']].forEach(([cap, k]) => {
    const id = cauHinh_(k);
    if (!id || dsCap_().indexOf(cap) < 0) return;
    const so = SpreadsheetApp.openById(id);   // chỉ đọc
    const doc = ten => { const s = so.getSheetByName(ten); return s ? s.getDataRange().getValues() : null; };
    tongHopSo_(namHoc, cap, doc).forEach(r => kq.push(r));
  });
  const sh = sheet_(SH.DU_LIEU_DL);
  const v = sh.getDataRange().getValues();
  const viTri = {};
  v.forEach((r, i) => { if (i) viTri[r[0]] = i + 1; });
  kq.forEach(r => {
    if (viTri[r[0]]) sh.getRange(viTri[r[0]], 1, 1, r.length).setValues([r]);
    else sh.appendRow(r);
  });
  ghiNhatKy_('Đồng bộ sổ điện tử', namHoc, kq.length + ' chỉ số');
  try { ss_().toast('Đã cập nhật ' + kq.length + ' chỉ số vào DU_LIEU_DL.'); } catch (e) { }
  return kq.length;
}

/** Hàm thuần: doc(tenTrang) trả về mảng giá trị (dòng 1 là tiêu đề) hoặc null. Chỉ trả số tổng hợp. */
function tongHopSo_(namHoc, cap, doc) {
  const bay = new Date(), ra = [];
  const them = (tc, chiSo, giaTri, nguon, cach) => ra.push([namHoc + '|' + cap + '|' + tc + '|' + chiSo, namHoc, cap, tc, chiSo, giaTri, nguon, bay, cach]);
  const pt = (a, b) => b ? Math.round(a / b * 1000) / 10 : '';

  const dd = doc('DIEM_DANH_SDB');
  if (dd) {
    const h = dd[0], cN = chiSoCot_(h, 'Năm Học'), cS = chiSoCot_(h, 'Tổng Sĩ Số'), cC = chiSoCot_(h, 'Có Mặt');
    let s = 0, c = 0;
    dd.slice(1).forEach(r => { if (String(r[cN]) === namHoc) { s += Number(r[cS]) || 0; c += Number(r[cC]) || 0; } });
    them('3.1', 'Tỷ lệ chuyên cần (%)', pt(c, s), 'DIEM_DANH_SDB', 'Tổng lượt có mặt / tổng lượt sĩ số các tiết đã điểm danh');
  }
  const ga = doc('GIAO_AN');
  if (ga) {
    const h = ga[0], cN = chiSoCot_(h, 'Năm học'), cT = chiSoCot_(h, 'Trạng thái chung');
    const ds = ga.slice(1).filter(r => String(r[cN]) === namHoc);
    them('2.2', 'Số kế hoạch bài dạy đã nộp', ds.length, 'GIAO_AN', 'Số bản nộp theo tuần trong năm học');
    them('2.2', 'Tỷ lệ kế hoạch bài dạy đã duyệt (%)', pt(ds.filter(r => r[cT] === 'DA_DUYET').length, ds.length), 'GIAO_AN', 'Số bản DA_DUYET / số bản đã nộp');
  }
  const ks = doc('KY_SO_SDB');
  if (ks) {
    const h = ks[0], cN = chiSoCot_(h, 'Năm học'), cG = chiSoCot_(h, 'GVCN Ký'), cB = chiSoCot_(h, 'BGH Ký');
    // Sổ hiện có để trống cột "Năm học" ở trang này: dòng trống năm học được tính vào năm học hiện hành.
    const ds = ks.slice(1).filter(r => r[0] && (String(r[cN]) === namHoc || !String(r[cN]).trim()));
    them('1.3', 'Tỷ lệ tuần sổ đầu bài đủ chữ ký số GVCN và BGH (%)', pt(ds.filter(r => r[cG] && r[cB]).length, ds.length), 'KY_SO_SDB', 'Số bản có đủ hai chữ ký / số bản (dòng trống năm học tính vào năm học hiện hành)');
  }
  const lop = doc('DM_LOP');
  if (lop) {
    const h = lop[0], cM = chiSoCot_(h, 'MaLop'), cS = chiSoCot_(h, 'SiSo');
    const ds = lop.slice(1).filter(r => r[cM]);
    them('1.3', 'Số lớp', ds.length, 'DM_LOP', 'Đếm lớp tại thời điểm đồng bộ');
    them('1.3', 'Tổng số học sinh', ds.reduce((a, r) => a + (Number(r[cS]) || 0), 0), 'DM_LOP', 'Tổng sĩ số các lớp');
  }
  return ra;
}

// ===================== CHỐT NĂM HỌC =====================
function chotNamHoc() {
  canQuyen_([VAI_TRO.QUAN_TRI]);
  const ui = SpreadsheetApp.getUi();
  const namHoc = cauHinh_('NAM_HOC_HIEN_HANH');
  if (ui.alert('Chốt năm học ' + namHoc, 'Phiếu chấm của năm học này sẽ chuyển "Hội đồng thông qua" và bị khóa. Tiếp tục?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  tinhKetLuan();
  const sh = sheet_(SH.CHAM_TDG), v = sh.getDataRange().getValues();
  let dau = 0, cuoi = 0;
  v.forEach((r, i) => { if (i && r[1] === namHoc) { if (!dau) dau = i + 1; cuoi = i + 1; sh.getRange(i + 1, 14).setValue('Hội đồng thông qua'); } });
  if (dau) {
    const p = sh.getRange(dau, 1, cuoi - dau + 1, 14).protect().setDescription('Đã chốt năm học ' + namHoc);
    p.removeEditors(p.getEditors().filter(u => u.getEmail() !== Session.getEffectiveUser().getEmail()));
  }
  const daChot = cauHinh_('NAM_HOC_DA_CHOT');
  datCauHinh_('NAM_HOC_DA_CHOT', daChot ? daChot + ',' + namHoc : namHoc);
  xuatPdf_(namHoc);
  ghiNhatKy_('Chốt năm học', namHoc, '');
  ui.alert('Đã chốt năm học ' + namHoc + '. Bản PDF kết luận và danh mục minh chứng đã lưu trong thư mục BAO_CAO.');
}

function xuatPdf_(namHoc) {
  const tm = thuMucCon_(thuMucCon_(DriveApp.getFolderById(cauHinh_('THU_MUC_GOC_ID')), namHoc), 'BAO_CAO');
  [SH.KET_LUAN, SH.DM_MINHCHUNG].forEach(ten => {
    const gid = sheet_(ten).getSheetId();
    const url = 'https://docs.google.com/spreadsheets/d/' + ss_().getId() + '/export?format=pdf&portrait=false&fitw=true&gridlines=false&gid=' + gid;
    const blob = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob();
    tm.createFile(blob.setName(ten + '_' + namHoc + '.pdf'));
  });
}
