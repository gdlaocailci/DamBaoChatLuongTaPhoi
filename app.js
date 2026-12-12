/** Giao diện tự đánh giá theo Thông tư 57/2026/TT-BGDĐT. Dữ liệu thật đọc/ghi qua Apps Script Web App. */
const TrangThai = { danhMuc: null, toi: null, tongQuan: null, phieuCham: [], minhChung: [], cap: 'TH', tcDangChon: null };

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function bao(noiDung, loi = false) {
  const t = $('thongBao');
  t.textContent = noiDung; t.className = loi ? 'loi' : 'ok';
  clearTimeout(bao._h); bao._h = setTimeout(() => t.className = 'an', 6000);
}
async function chay(fn) {
  try { return await fn(); } catch (e) {
    bao(e.message, true);
    if (/đăng nhập|hết hạn/i.test(e.message)) Api.datToken('');
  }
}
function namHoc() { return TrangThai.tongQuan?.cauHinh?.namHoc || ''; }
function laQuanTri() { return TrangThai.toi?.vaiTro === 'QUAN_TRI'; }
function laHoiDong() { return ['QUAN_TRI', 'HOI_DONG'].includes(TrangThai.toi?.vaiTro); }
function duocSuaTC(ma) {
  const t = TrangThai.toi; if (!t) return false;
  if (t.vaiTro === 'QUAN_TRI') return true;
  if (t.vaiTro !== 'HOI_DONG') return false;
  const ds = String(t.phanCong).split(',').map(s => s.trim());
  return ds.includes('Tất cả') || ds.includes(ma);
}
function nhanMuc(m) {
  if (m === 0) return '<span class="nhan m0">Không đạt</span>';
  if (m === 1) return '<span class="nhan m1">Mức 1</span>';
  if (m === 2) return '<span class="nhan m2">Mức 2</span>';
  return '<span class="nhan chua">Chưa chấm</span>';
}
function bang(tieuDe, dong) {
  if (!dong.length) return '<p class="ghichu">Chưa có dữ liệu.</p>';
  return '<table><thead><tr>' + tieuDe.map(h => `<th>${esc(h)}</th>`).join('') + '</tr></thead><tbody>' +
    dong.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table>';
}

// ---------- Danh mục tiêu chí (đọc tệp tĩnh, không cần máy chủ) ----------
async function taiDanhMuc() {
  TrangThai.danhMuc = await (await fetch('danh_muc_tt57.json')).json();
  veDsTieuChi();
}

function veDsTieuChi() {
  const dm = TrangThai.danhMuc; if (!dm) return;
  const muc = {};
  TrangThai.phieuCham.forEach(r => { muc[r['Mã tiêu chí']] = r['Mức đạt']; });
  $('dsTieuChi').innerHTML = dm.tieuChuan.map(tc => `
    <div class="tc-nhom"><h3>Tiêu chuẩn ${tc.ma}. ${esc(tc.ten)}</h3>` +
    dm.tieuChi.filter(c => c.tieuChuan === tc.ma).map(c => `
      <div class="tc-muc ${TrangThai.tcDangChon === c.ma ? 'chon' : ''}" data-ma="${c.ma}">
        <span>${c.ma}. ${esc(c.ten)} ${c.batBuoc ? '<span class="nhan bb">Bắt buộc</span>' : ''}</span>
        ${Api.coToken() ? nhanMuc(muc[c.ma] === '' ? undefined : muc[c.ma]) : ''}
      </div>`).join('') + '</div>').join('');
  document.querySelectorAll('.tc-muc').forEach(el => el.onclick = () => chonTieuChi(el.dataset.ma));
}

function chonTieuChi(ma) {
  TrangThai.tcDangChon = ma;
  veDsTieuChi();
  const c = TrangThai.danhMuc.tieuChi.find(x => x.ma === ma);
  const p = TrangThai.phieuCham.find(r => r['Mã tiêu chí'] === ma) || {};
  const mc = TrangThai.minhChung.filter(r => String(r['Tiêu chí sử dụng']).split(',').map(s => s.trim()).includes(ma) &&
    (r['Cấp áp dụng'] === TrangThai.cap || r['Cấp áp dụng'] === 'Chung'));
  const ghiChuCap = TrangThai.cap === 'TH' ? c.ghiChuTH : c.ghiChuTHCS;
  const sua = Api.coToken() && duocSuaTC(ma);
  const chon = (ten, gt) => `<select name="${ten}" ${sua ? '' : 'disabled'}>` +
    ['', 'Đạt', 'Không đạt'].map(v => `<option ${v === gt ? 'selected' : ''}>${v}</option>`).join('') + '</select>';

  $('chiTietTieuChi').innerHTML = `
    <h2>Tiêu chí ${c.ma}. ${esc(c.ten)} ${c.batBuoc ? '<span class="nhan bb">Tiêu chí bắt buộc</span>' : ''}</h2>
    <h3>Mức 1</h3><div class="noi-dung">${esc(c.muc1)}</div>
    <h3>Mức 2</h3><div class="noi-dung">${esc(c.muc2)}</div>
    <details><summary>Yêu cầu thành phần (tách ý hỗ trợ chấm)</summary>
      <p><b>Mức 1</b></p><ol type="a">${c.yeuCauMuc1.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      <p><b>Mức 2</b></p><ol type="a">${c.yeuCauMuc2.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
    </details>
    <p><b>Minh chứng gợi ý:</b> ${esc(c.minhChungGoiY)}</p>
    <p><b>Dữ liệu định lượng chính:</b> ${esc(c.duLieuDinhLuong)}</p>
    ${ghiChuCap ? `<p class="ghichu">Ghi chú áp dụng (${TrangThai.cap}, đề xuất): ${esc(ghiChuCap)}</p>` : ''}
    <h3>Minh chứng đã gắn (${mc.length})</h3>
    ${bang(['Mã', 'Tên', 'Trạng thái'], mc.map(r => [r['Liên kết'] ? `<a href="${esc(r['Liên kết'])}" target="_blank" rel="noopener">${esc(r['Mã minh chứng'])}</a>` : esc(r['Mã minh chứng']), esc(r['Tên minh chứng']), esc(r['Trạng thái'])]))}
    ${Api.coToken() ? `
    <h3>Phiếu chấm năm học ${esc(namHoc())} – ${TrangThai.cap === 'TH' ? 'Tiểu học' : 'THCS'}</h3>
    <p class="ghichu">Đánh giá tuần tự: chỉ xét Mức 2 khi Mức 1 đạt. Mô tả cần trích mã minh chứng, ví dụ (MC.1.1.01).</p>
    <form id="formCham" class="luoi">
      <label class="rong">Mô tả hiện trạng Mức 1<textarea name="moTa1" ${sua ? '' : 'disabled'}>${esc(p['Mô tả hiện trạng Mức 1 (kèm mã MC)'])}</textarea></label>
      <label>Kết quả Mức 1${chon('kq1', p['Kết quả Mức 1'])}</label><span></span>
      <label class="rong">Mô tả hiện trạng Mức 2<textarea name="moTa2" ${sua ? '' : 'disabled'}>${esc(p['Mô tả hiện trạng Mức 2 (kèm mã MC)'])}</textarea></label>
      <label>Kết quả Mức 2${chon('kq2', p['Kết quả Mức 2'])}</label><span></span>
      <label>Điểm mạnh<textarea name="diemManh" ${sua ? '' : 'disabled'}>${esc(p['Điểm mạnh'])}</textarea></label>
      <label>Hạn chế<textarea name="hanChe" ${sua ? '' : 'disabled'}>${esc(p['Hạn chế'])}</textarea></label>
      <div class="rong">${sua ? '<button type="submit">Lưu phiếu chấm</button>' : '<p class="ghichu">Tài khoản chỉ được xem tiêu chí này.</p>'}
        Mức đạt hiện tại: ${nhanMuc(p['Mức đạt'] === '' ? undefined : p['Mức đạt'])}</div>
    </form>` : '<p class="ghichu">Đăng nhập để xem và chấm phiếu.</p>'}`;

  const f = $('formCham');
  if (f && sua) f.onsubmit = ev => {
    ev.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    if (d.kq2 === 'Đạt' && d.kq1 !== 'Đạt') { bao('Chỉ xét Mức 2 khi Mức 1 đạt.', true); return; }
    chay(async () => {
      const kq = await Api.goi('luuPhieuCham', Object.assign(d, { namHoc: namHoc(), cap: TrangThai.cap, maTC: ma }), true);
      bao(`Đã lưu tiêu chí ${ma}. Mức đạt: ${kq.mucDat === '' ? 'chưa xác định' : kq.mucDat}.`);
      await taiPhieuCham(); chonTieuChi(ma);
    });
  };
}

// ---------- Dữ liệu có đăng nhập ----------
async function taiPhieuCham() {
  TrangThai.phieuCham = await Api.goi('phieuCham', { namHoc: namHoc(), cap: TrangThai.cap });
  veDsTieuChi(); veTienDo();
}
async function taiMinhChung() {
  TrangThai.minhChung = await Api.goi('minhChung', {});
  veMinhChung();
}
function veTienDo() {
  const ds = TrangThai.phieuCham;
  const daCham = ds.filter(r => r['Mức đạt'] !== '' && r['Mức đạt'] !== undefined).length;
  const duyet = TrangThai.minhChung.filter(r => r['Năm học'] === namHoc() && r['Trạng thái'] === 'Đã duyệt').length;
  $('tienDo').innerHTML = `<p>Cấp ${TrangThai.cap === 'TH' ? 'Tiểu học' : 'THCS'}: đã chấm ${daCham}/15 tiêu chí; ${duyet} minh chứng năm học ${esc(namHoc())} đã duyệt.</p>`;
}
function veKetLuan() {
  const v = TrangThai.tongQuan?.ketLuan || [];
  $('bangKetLuan').innerHTML = v.length > 1 ? bang(v[0], v.slice(1).filter(r => r.join('') !== '').map(r => r.map(esc))) : '<p class="ghichu">Chưa tính kết luận.</p>';
}
function veMinhChung() {
  const loc = $('locMC').value.toLowerCase();
  const ds = TrangThai.minhChung.filter(r => !loc || JSON.stringify(r).toLowerCase().includes(loc));
  $('bangMC').innerHTML = bang(['', 'Mã', 'Tên', 'Năm học', 'Cấp', 'Tiêu chí', 'Nguồn', 'Trạng thái', 'Người nộp'],
    ds.map(r => [
      laHoiDong() && r['Trạng thái'] === 'Chờ duyệt' ? `<input type="checkbox" class="chonMC" value="${esc(r['Mã minh chứng'])}">` : '',
      r['Liên kết'] ? `<a href="${esc(r['Liên kết'])}" target="_blank" rel="noopener">${esc(r['Mã minh chứng'])}</a>` : esc(r['Mã minh chứng']),
      esc(r['Tên minh chứng']), esc(r['Năm học']), esc(r['Cấp áp dụng']), esc(r['Tiêu chí sử dụng']), esc(r['Nguồn']) + (r['Vị trí bản giấy'] ? ': ' + esc(r['Vị trí bản giấy']) : ''),
      esc(r['Trạng thái']), esc(r['Người nộp'])]));
  veTienDo();
}

async function sauDangNhap() {
  await chay(async () => {
    TrangThai.toi = await Api.goi('toiLaAi');
    $('nguoiDung').textContent = `${TrangThai.toi.hoTen || TrangThai.toi.email} (${TrangThai.toi.vaiTro})`;
    TrangThai.tongQuan = await Api.goi('tongQuan');
    const ch = TrangThai.tongQuan.cauHinh;
    if (ch.tenTruong) $('tenTruong').textContent = ch.tenTruong;
    $('namHoc').textContent = ch.namHoc;
    const sel = $('chonCap');
    [...sel.options].forEach(o => o.disabled = !ch.capHoc.includes(o.value));
    if (!ch.capHoc.includes(TrangThai.cap)) { TrangThai.cap = ch.capHoc[0]; sel.value = TrangThai.cap; }
    document.querySelectorAll('.can-quyen').forEach(b => b.disabled = !laHoiDong());
    $('nutDongBo').disabled = !laQuanTri();
    veKetLuan();
    await Promise.all([taiPhieuCham(), taiMinhChung()]);
    if (TrangThai.tcDangChon) chonTieuChi(TrangThai.tcDangChon);
  });
}

// ---------- Nộp minh chứng ----------
function docTepBase64(tep) {
  return new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = loi; r.readAsDataURL(tep); });
}
async function nopMC(ev) {
  ev.preventDefault();
  if (!Api.coToken()) { bao('Cần đăng nhập Google.', true); return; }
  const f = ev.target, d = Object.fromEntries(new FormData(f));
  d.tieuChi = d.tieuChi.split(',').map(s => s.trim()).filter(s => /^[1-4]\.[1-5]$/.test(s));
  if (!d.tieuChi.length) { bao('Tiêu chí không hợp lệ (dạng 1.1, 2.3...).', true); return; }
  if (d.nguon === 'Bản giấy' && !d.viTriGiay) { bao('Minh chứng bản giấy phải ghi rõ vị trí lưu trữ (Phụ lục IV).', true); return; }
  d.hanChe = !!f.hanChe.checked; d.namHoc = namHoc();
  const tep = f.tep.files[0];
  delete d.tep;
  if (tep) {
    if (tep.size > 20 * 1024 * 1024) { bao('Tệp lớn hơn 20 MB: hãy tải lên Drive rồi dán liên kết.', true); return; }
    d.tep = { ten: tep.name, mime: tep.type || 'application/octet-stream', base64: await docTepBase64(tep) };
  } else if (d.nguon === 'Drive' && !d.lienKet) { bao('Cần chọn tệp hoặc dán liên kết.', true); return; }
  f.querySelector('button').disabled = true;
  await chay(async () => {
    const kq = await Api.goi('nopMinhChung', d, true);
    bao('Đã nộp, mã minh chứng ' + kq.ma + ' (chờ duyệt).');
    f.reset(); await taiMinhChung();
  });
  f.querySelector('button').disabled = false;
}

// ---------- Khởi động ----------
function khoiTaoDangNhap() {
  if (!window.google?.accounts?.id) { setTimeout(khoiTaoDangNhap, 300); return; }
  google.accounts.id.initialize({
    client_id: KET_NOI.GOOGLE_CLIENT_ID,
    callback: r => { Api.datToken(r.credential); sauDangNhap(); }
  });
  google.accounts.id.renderButton($('nutDangNhap'), { theme: 'outline', size: 'medium', text: 'signin_with' });
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => {
    document.querySelectorAll('nav button').forEach(x => x.classList.toggle('chon', x === b));
    document.querySelectorAll('main > section').forEach(s => s.classList.toggle('an', s.id !== 'tab-' + b.dataset.tab));
  });
  $('chonCap').onchange = e => { TrangThai.cap = e.target.value; if (Api.coToken()) chay(async () => { await taiPhieuCham(); if (TrangThai.tcDangChon) chonTieuChi(TrangThai.tcDangChon); }); else if (TrangThai.tcDangChon) chonTieuChi(TrangThai.tcDangChon); };
  $('formMC').onsubmit = nopMC;
  $('locMC').oninput = veMinhChung;
  $('nutDuyet').onclick = () => chay(async () => {
    const ds = [...document.querySelectorAll('.chonMC:checked')].map(x => x.value);
    if (!ds.length) { bao('Chưa chọn minh chứng nào.', true); return; }
    const kq = await Api.goi('duyetMinhChung', { dsMa: ds }, true);
    bao('Đã duyệt ' + kq.soLuong + ' minh chứng.'); await taiMinhChung();
  });
  $('nutTinhKetLuan').onclick = () => chay(async () => {
    await Api.goi('tinhKetLuan', {}, true);
    TrangThai.tongQuan = await Api.goi('tongQuan'); veKetLuan(); bao('Đã tính lại kết luận.');
  });
  $('nutRaSoat').onclick = () => chay(async () => {
    const kq = await Api.goi('raSoat', {}, true);
    $('bangRaSoat').innerHTML = bang(['Loại', 'Năm học', 'Cấp', 'Đối tượng', 'Nội dung'], kq.map(r => r.map(esc)));
    bao('Rà soát xong: ' + kq.length + ' nội dung cần xử lý.');
  });
  $('nutDongBo').onclick = () => chay(async () => {
    const kq = await Api.goi('dongBoSoDienTu', {}, true);
    bao('Đã cập nhật ' + kq.soChiSo + ' chỉ số.'); await taiDuLieu();
  });
  document.querySelector('[data-tab="dulieu"]').addEventListener('click', () => { if (Api.coToken()) chay(taiDuLieu); });
  document.querySelectorAll('.can-quyen').forEach(b => b.disabled = true);
  chay(taiDanhMuc);
  khoiTaoDangNhap();
});

async function taiDuLieu() {
  const ds = await Api.goi('duLieuDinhLuong', { namHoc: namHoc() });
  $('bangDuLieu').innerHTML = bang(['Cấp', 'Tiêu chí', 'Chỉ số', 'Giá trị', 'Nguồn', 'Thời điểm chốt', 'Cách tính'],
    ds.map(r => [r['Cấp'], r['Mã tiêu chí'], r['Chỉ số'], r['Giá trị'], r['Nguồn'], r['Thời điểm chốt'], r['Cách tính']].map(esc)));
}
