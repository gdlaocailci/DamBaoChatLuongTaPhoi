/**
 * API WEB APP cho giao diện web trong kho DamBaoChatLuongTaPhoi.
 * Triển khai: Triển khai > Tùy chọn triển khai mới > Ứng dụng web;
 *   Thực thi với tư cách: Tôi (tài khoản nhà trường); Ai có quyền truy cập: Bất kỳ ai.
 * Mọi yêu cầu (trừ "danhMuc") phải kèm idToken Google (Google Identity Services) của người dùng;
 * máy chủ kiểm tra chữ ký qua tokeninfo, đúng Client ID và email có trong trang PHAN_QUYEN.
 * GET  ?action=...&idToken=...           -> đọc dữ liệu
 * POST body (text/plain) {action, idToken, ...} -> ghi dữ liệu
 */

function doGet(e) { return xuLy_(e.parameter || {}); }

function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData && e.postData.contents || '{}'); } catch (err) { return traVe_({ ok: false, loi: 'Dữ liệu gửi lên không hợp lệ.' }); }
  return xuLy_(d);
}

function traVe_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Xác thực idToken; trả về email (chữ thường) hoặc ném lỗi. */
function xacThuc_(idToken) {
  if (!idToken) throw new Error('Chưa đăng nhập Google.');
  const cache = CacheService.getScriptCache();
  const daCo = cache.get('tk_' + idToken.slice(-40));
  if (daCo) return daCo;
  const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
  const t = JSON.parse(res.getContentText());
  const clientId = cauHinh_('GOOGLE_CLIENT_ID');
  if (!clientId || t.aud !== clientId) throw new Error('Client ID không khớp cấu hình GOOGLE_CLIENT_ID.');
  if (String(t.email_verified) !== 'true') throw new Error('Email Google chưa được xác minh.');
  const email = String(t.email).toLowerCase();
  cache.put('tk_' + idToken.slice(-40), email, 600);
  return email;
}

/** Đọc một trang thành mảng đối tượng theo tiêu đề. */
function docBang_(ten) {
  const v = sheet_(ten).getDataRange().getValues();
  const h = v[0];
  return v.slice(1).filter(r => r.join('') !== '').map(r => {
    const o = {};
    h.forEach((k, i) => { o[k] = r[i] instanceof Date ? Utilities.formatDate(r[i], 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') : r[i]; });
    return o;
  });
}

function namHocDaChot_(namHoc) {
  return cauHinh_('NAM_HOC_DA_CHOT').split(',').map(s => s.trim()).indexOf(namHoc) >= 0;
}

const API_ = {
  /** Danh mục tiêu chí theo Phụ lục II: công khai, không cần đăng nhập. */
  danhMuc: () => ({ tieuChi: docBang_(SH.DM_TIEUCHI), yeuCau: docBang_(SH.DM_YEUCAU), batBuoc: BAT_BUOC }),

  toiLaAi: () => {
    const u = nguoiDung_();
    return { email: u.email, hoTen: u.hoTen, vaiTro: u.vaiTro, phanCong: u.phanCong };
  },

  tongQuan: () => ({
    cauHinh: { tenTruong: cauHinh_('TEN_TRUONG'), capHoc: dsCap_(), namHoc: cauHinh_('NAM_HOC_HIEN_HANH'),
      namHocDaChot: cauHinh_('NAM_HOC_DA_CHOT'), ngayCongNhan: cauHinh_('NGAY_CONG_NHAN_CQG'), mucDo: cauHinh_('MUC_DO_CQG') },
    ketLuan: sheet_(SH.KET_LUAN).getDataRange().getDisplayValues()
  }),

  minhChung: d => docBang_(SH.DM_MINHCHUNG).filter(r => !d.namHoc || r['Năm học'] === d.namHoc),

  phieuCham: d => docBang_(SH.CHAM_TDG).filter(r => (!d.namHoc || r['Năm học'] === d.namHoc) && (!d.cap || r['Cấp'] === d.cap)),

  duLieuDinhLuong: d => docBang_(SH.DU_LIEU_DL).filter(r => !d.namHoc || r['Năm học'] === d.namHoc),

  keHoachCaiTien: d => docBang_(SH.KH_CAI_TIEN).filter(r => !d.namHoc || r['Năm học'] === d.namHoc),

  raSoat: () => { canQuyen_([VAI_TRO.QUAN_TRI, VAI_TRO.HOI_DONG]); return raSoatDayDu_(); },

  nopMinhChung: d => ({ ma: nopMinhChung(d) }),

  duyetMinhChung: d => { canQuyen_([VAI_TRO.QUAN_TRI, VAI_TRO.HOI_DONG]); return { soLuong: duyetMinhChungTheoMa_(d.dsMa || []) }; },

  /** Lưu phiếu chấm một tiêu chí: {namHoc, cap, maTC, moTa1, kq1, moTa2, kq2, diemManh, hanChe, trangThai} */
  luuPhieuCham: d => {
    const u = nguoiDung_();
    if (!coQuyenTieuChi_(u.vaiTro, u.phanCong, d.maTC)) throw new Error('Tài khoản không được phân công tiêu chí ' + d.maTC + '.');
    if (namHocDaChot_(d.namHoc)) throw new Error('Năm học ' + d.namHoc + ' đã chốt, không sửa được.');
    const hopLe = ['', 'Đạt', 'Không đạt'];
    if (hopLe.indexOf(d.kq1 || '') < 0 || hopLe.indexOf(d.kq2 || '') < 0) throw new Error('Kết quả chỉ nhận "Đạt" hoặc "Không đạt".');
    if (d.kq2 === 'Đạt' && d.kq1 !== 'Đạt') throw new Error('Chỉ xét Mức 2 khi Mức 1 đạt (đánh giá tuần tự).');
    const sh = sheet_(SH.CHAM_TDG), v = sh.getDataRange().getValues();
    const khoa = d.namHoc + '|' + d.cap + '|' + d.maTC;
    for (let i = 1; i < v.length; i++) {
      if (v[i][0] !== khoa) continue;
      sh.getRange(i + 1, 6, 1, 4).setValues([[d.moTa1 || '', d.kq1 || '', d.moTa2 || '', d.kq2 || '']]);
      sh.getRange(i + 1, 11, 1, 2).setValues([[d.diemManh || '', d.hanChe || '']]);
      if (d.trangThai) sh.getRange(i + 1, 14).setValue(d.trangThai);
      ghiNhatKy_('Lưu phiếu chấm', khoa, 'Web App');
      SpreadsheetApp.flush();
      return { mucDat: sh.getRange(i + 1, 10).getValue() };
    }
    throw new Error('Chưa khai báo năm học ' + d.namHoc + ' cho cấp ' + d.cap + '.');
  },

  tinhKetLuan: () => { canQuyen_([VAI_TRO.QUAN_TRI, VAI_TRO.HOI_DONG]); return tinhKetLuanCore_(); },

  dongBoSoDienTu: () => ({ soChiSo: dongBoSoDienTu() })
};

const API_CONG_KHAI_ = ['danhMuc'];

function xuLy_(d) {
  try {
    const ham = API_[d.action];
    if (!ham) throw new Error('Không có chức năng "' + d.action + '".');
    if (API_CONG_KHAI_.indexOf(d.action) < 0) {
      EMAIL_API_ = xacThuc_(d.idToken);
      if (!vaiTro_()) throw new Error('Tài khoản ' + EMAIL_API_ + ' chưa được cấp quyền trong trang PHAN_QUYEN.');
    }
    return traVe_({ ok: true, duLieu: ham(d) });
  } catch (err) {
    return traVe_({ ok: false, loi: err.message });
  } finally {
    EMAIL_API_ = '';
  }
}
