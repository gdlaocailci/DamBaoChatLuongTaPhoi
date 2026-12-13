/**
 * Hạn nộp minh chứng theo tiêu chí: nhãn cảnh báo, khung tổng hợp đầu trang, bảng quản lý hạn (tab Tổng quan).
 * Dữ liệu lưu ở trang HAN_NOP của bảng tính (HanNop.gs). Quy tắc tính hạn trùng hàm trangThaiHan_ trên máy chủ.
 */
const HanNop = (() => {
  let duLieu = { han: {}, nguong: 7, namHoc: '' };

  const homNay = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const doiNgay = s => s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '';

  /** Hàm thuần: {loai: xong | chua-dat | con-han | sap-han | hom-nay | qua-han, soNgay}. */
  function tinhTrangThai(hanIso, homNayIso, daDu, nguong) {
    if (daDu) return { loai: 'xong', soNgay: 0 };
    if (!hanIso) return { loai: 'chua-dat', soNgay: 0 };
    const ngay = s => { const p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
    const soNgay = Math.round((ngay(hanIso) - ngay(homNayIso)) / 86400000);
    if (soNgay < 0) return { loai: 'qua-han', soNgay: -soNgay };
    if (soNgay === 0) return { loai: 'hom-nay', soNgay: 0 };
    if (soNgay <= nguong) return { loai: 'sap-han', soNgay };
    return { loai: 'con-han', soNgay };
  }
  function trangThai(maTC) {
    const h = duLieu.han[maTC] || {};
    return tinhTrangThai(h.han, homNay(), h.daDu, duLieu.nguong);
  }
  const CHU = {
    'xong': () => '✓ Đã đủ minh chứng',
    'chua-dat': () => 'Chưa đặt hạn',
    'con-han': n => `Còn ${n} ngày`,
    'sap-han': n => `⚠ Sắp đến hạn: còn ${n} ngày`,
    'hom-nay': () => '⚠ Hôm nay là hạn cuối',
    'qua-han': n => `⛔ Quá hạn ${n} ngày`
  };
  /** Nhãn màu; gon = true dùng trong danh sách tiêu chí (bỏ nhãn "chưa đặt hạn"). */
  function nhan(maTC, gon) {
    if (!Api.coToken()) return '';
    const tt = trangThai(maTC), h = duLieu.han[maTC] || {};
    if (gon && tt.loai === 'chua-dat') return '';
    const chu = gon && tt.loai === 'con-han' ? `Hạn ${doiNgay(h.han).slice(0, 5)}` : CHU[tt.loai](tt.soNgay);
    return `<span class="nhan han-${tt.loai}" title="${h.han ? 'Hạn nộp minh chứng: ' + doiNgay(h.han) : 'Quản trị chưa đặt hạn nộp cho tiêu chí này'}">${esc(chu)}</span>`;
  }

  function soMC(maTC) {
    return TrangThai.minhChung.filter(r => r['Năm học'] === duLieu.namHoc && r['Trạng thái'] !== 'Hết giá trị' &&
      String(r['Tiêu chí sử dụng']).split(',').map(s => s.trim()).includes(maTC)).length;
  }
  /** Tiêu chí người đang đăng nhập phụ trách. Hội đồng: tiêu chí được phân công hoặc có email trong ô nhắc thêm; vai trò khác: tất cả. */
  function tieuChiCuaToi() {
    const t = TrangThai.toi, tatCa = TrangThai.danhMuc.tieuChi.map(c => c.ma);
    if (!t || t.vaiTro !== 'HOI_DONG') return tatCa;
    const pc = String(t.phanCong).split(',').map(s => s.trim());
    return tatCa.filter(ma => pc.includes('Tất cả') || pc.includes(ma) ||
      String(duLieu.han[ma]?.emailThem || '').toLowerCase().includes(String(t.email).toLowerCase()));
  }
  const duocDanhDauDu = ma => duocSuaTC(ma);   // Quản trị hoặc Hội đồng được phân công

  async function tai() {
    duLieu = await Api.goi('hanNop');
    veTatCa();
  }
  function veTatCa() { veBanner(); veQuanLy(); veDsTieuChi(); }

  // ---------- Khung cảnh báo đầu trang ----------
  function veBanner() {
    const o = $('canhBaoHan');
    if (!Api.coToken() || !TrangThai.danhMuc) { o.className = 'an'; return; }
    const ds = tieuChiCuaToi().map(ma => ({ ma, tt: trangThai(ma) }));
    const dem = loai => ds.filter(x => x.tt.loai === loai).length;
    const dem2 = (chu, loai, n) => `<span class="nhan ${n ? 'han-' + loai : 'han-chua-dat'}">${chu}: ${n}</span>`;
    const gap = ds.filter(x => ['qua-han', 'hom-nay', 'sap-han'].includes(x.tt.loai))
      .sort((a, b) => (duLieu.han[a.ma].han < duLieu.han[b.ma].han ? -1 : 1));
    const coHan = ds.some(x => x.tt.loai !== 'chua-dat');
    if (!coHan) {
      if (laQuanTri()) { o.innerHTML = '⏰ Chưa đặt hạn nộp minh chứng. Vào tab <b>Tổng quan</b>, mục <b>Hạn nộp minh chứng theo tiêu chí</b> để đặt hạn.'; o.className = 'canh-bao-han nhe'; }
      else o.className = 'an';
      return;
    }
    const ai = TrangThai.toi?.vaiTro === 'HOI_DONG' ? 'các tiêu chí đồng chí phụ trách' : 'toàn trường';
    o.innerHTML = `<b>⏰ Hạn nộp minh chứng (${ai}):</b>
      ${dem2('Quá hạn', 'qua-han', dem('qua-han'))} ${dem2('Sắp đến hạn', 'sap-han', dem('sap-han') + dem('hom-nay'))}
      ${dem2('Còn hạn', 'con-han', dem('con-han'))} ${dem2('Đã đủ', 'xong', dem('xong'))}
      ${gap.length ? '<div class="han-gap">Cần nộp gấp: ' + gap.map(x =>
        `<button type="button" class="phu-nut nho moTCHan" data-ma="${x.ma}">Tiêu chí ${x.ma} · ${esc(CHU[x.tt.loai](x.tt.soNgay))}</button>`).join(' ') + '</div>' :
        '<span class="ghichu"> Không có tiêu chí nào sắp đến hạn.</span>'}`;
    o.className = 'canh-bao-han ' + (dem('qua-han') ? 'do' : gap.length ? 'vang' : 'xanh');
    o.querySelectorAll('.moTCHan').forEach(b => b.onclick = () => {
      document.querySelector('[data-tab="tieuchi"]').click(); chonTieuChi(b.dataset.ma); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ---------- Dòng hạn nộp trong chi tiết tiêu chí ----------
  function oChiTiet(maTC) {
    if (!Api.coToken()) return '';
    const h = duLieu.han[maTC] || {};
    const sua = duocDanhDauDu(maTC);
    return `<div class="han-chi-tiet"><b>Hạn nộp minh chứng:</b> ${h.han ? doiNgay(h.han) : '<span class="ghichu">chưa đặt</span>'} ${nhan(maTC)}
      <span class="ghichu">· Đã có ${soMC(maTC)} minh chứng năm học ${esc(duLieu.namHoc)}</span>
      ${h.ghiChu ? `<span class="ghichu">· ${esc(h.ghiChu)}</span>` : ''}
      ${sua ? `<label class="dong"><span><input type="checkbox" id="chonDaDu" ${h.daDu ? 'checked' : ''}> Đã đủ minh chứng cho tiêu chí này (tắt cảnh báo và email nhắc)</span></label>` : ''}
      ${laQuanTri() ? '<span class="ghichu">Đổi hạn ở tab Tổng quan.</span>' : ''}</div>`;
  }
  function ganChiTiet(maTC) {
    const o = $('chonDaDu'); if (!o) return;
    o.onchange = () => chay(async () => {
      const h = duLieu.han[maTC] || {};
      try {
        await Api.goi('luuHanNop', { dsTieuChi: [{ maTC, han: h.han || '', emailThem: h.emailThem || '', ghiChu: h.ghiChu || '', daDu: o.checked }] }, true);
        bao(o.checked ? `Đã đánh dấu tiêu chí ${maTC} đủ minh chứng.` : `Đã bỏ đánh dấu đủ minh chứng của tiêu chí ${maTC}.`);
      } finally { await tai(); chonTieuChi(maTC); }
    });
  }

  // ---------- Bảng quản lý hạn (tab Tổng quan) ----------
  function veQuanLy() {
    const o = $('bangHanNop');
    if (!Api.coToken() || !TrangThai.danhMuc) { o.innerHTML = 'Đăng nhập để xem.'; return; }
    const qt = laQuanTri();
    const dong = TrangThai.danhMuc.tieuChi.map((c, k) => {
      const h = duLieu.han[c.ma] || {}, du = duocDanhDauDu(c.ma);
      return `<tr data-ma="${c.ma}">
        <td><b>${c.ma}</b> ${esc(c.ten)}</td>
        <td>${qt ? `<input type="date" class="oHan" value="${esc(h.han || '')}">` : (h.han ? doiNgay(h.han) : '<span class="ghichu">chưa đặt</span>')}</td>
        <td>${nhan(c.ma)}</td>
        <td class="giua">${soMC(c.ma)}</td>
        <td class="giua"><input type="checkbox" class="oDu" ${h.daDu ? 'checked' : ''} ${du ? '' : 'disabled'}></td>
        <td>${qt ? `<input class="oEmail" value="${esc(h.emailThem || '')}" ${k ? '' : 'placeholder="vd: gv.a@gmail.com"'}>` : esc(h.emailThem || '')}</td>
        <td>${qt ? `<input class="oGhiChu" value="${esc(h.ghiChu || '')}" ${k ? '' : 'placeholder="vd: nộp bản có chữ ký"'}>` : esc(h.ghiChu || '')}</td></tr>`;
    }).join('');
    const coSua = TrangThai.danhMuc.tieuChi.some(c => duocDanhDauDu(c.ma));
    o.innerHTML = `
      ${qt ? `<details class="huong-dan"><summary>📘 Hướng dẫn đặt hạn nộp (bấm để xem)</summary><ol>
        <li>Ở cột <b>Hạn nộp</b>, bấm vào ô ngày và chọn ngày cuối cùng phải nộp minh chứng của tiêu chí đó.</li>
        <li>Muốn đặt cùng một ngày cho nhiều tiêu chí: chọn ngày ở ô <b>Đặt nhanh</b> rồi bấm <b>Áp dụng cho tiêu chí chưa có hạn</b>.</li>
        <li>Cột <b>Email nhận nhắc thêm</b> (không bắt buộc): email người cần nhắc ngoài thành viên Hội đồng được phân công; nhiều email cách nhau dấu phẩy.</li>
        <li>Bấm <b>Lưu hạn nộp</b>. Người phụ trách sẽ thấy nhãn màu ở đầu trang và trong danh sách tiêu chí.</li>
        <li>Khi tiêu chí đã đủ minh chứng, tích ô <b>Đã đủ</b> để tắt cảnh báo (thành viên Hội đồng cũng tự tích được cho tiêu chí của mình).</li>
        <li>Email nhắc: bấm <b>Gửi email nhắc ngay</b>; hoặc bật nhắc tự động mỗi sáng trong bảng tính: trình đơn <b>Kiểm định TT57 &gt; Bật email nhắc hạn nộp hằng ngày</b>.</li>
      </ol><p class="ghichu">Ý nghĩa màu: <span class="nhan han-con-han">Còn hạn</span> <span class="nhan han-sap-han">Sắp đến hạn (còn ${duLieu.nguong} ngày trở xuống)</span> <span class="nhan han-hom-nay">Hôm nay là hạn</span> <span class="nhan han-qua-han">Quá hạn</span> <span class="nhan han-xong">Đã đủ</span>. Số ngày cảnh báo sửa được ở trang CAU_HINH, tham số SO_NGAY_CANH_BAO_HAN.</p></details>
      <div class="loc">Đặt nhanh: <input type="date" id="hanChung" style="flex:none"> <button type="button" class="phu-nut" id="nutHanChung">Áp dụng cho tiêu chí chưa có hạn</button></div>` : ''}
      <table class="bang-han"><thead><tr><th>Tiêu chí</th><th>Hạn nộp</th><th>Trạng thái</th><th>Số MC</th><th>Đã đủ</th><th>Email nhận nhắc thêm</th><th>Ghi chú</th></tr></thead><tbody>${dong}</tbody></table>
      ${coSua ? `<button type="button" id="nutLuuHan">Lưu hạn nộp</button>` : ''}
      ${qt ? ' <button type="button" class="phu-nut" id="nutGuiNhac">Gửi email nhắc ngay</button>' : ''}
      <p class="ghichu">Năm học ${esc(duLieu.namHoc)}. Số MC: minh chứng đã nộp trong năm học (kể cả đang chờ duyệt). ${qt ? '' : 'Chỉ Quản trị đặt và đổi hạn nộp.'}</p>`;
    if ($('nutHanChung')) $('nutHanChung').onclick = () => {
      const v = $('hanChung').value; if (!v) { bao('Chọn ngày ở ô Đặt nhanh trước.', true); return; }
      let n = 0; o.querySelectorAll('.oHan').forEach(i => { if (!i.value) { i.value = v; n++; } });
      bao(n ? `Đã điền hạn cho ${n} tiêu chí. Bấm "Lưu hạn nộp" để lưu.` : 'Tất cả tiêu chí đã có hạn.');
    };
    if ($('nutLuuHan')) $('nutLuuHan').onclick = () => chay(async () => {
      const ds = [...o.querySelectorAll('tbody tr')].filter(tr => duocDanhDauDu(tr.dataset.ma)).map(tr => {
        const ma = tr.dataset.ma, h = duLieu.han[ma] || {};
        return { maTC: ma, daDu: tr.querySelector('.oDu').checked,
          han: qt ? tr.querySelector('.oHan').value : (h.han || ''),
          emailThem: qt ? tr.querySelector('.oEmail').value : (h.emailThem || ''),
          ghiChu: qt ? tr.querySelector('.oGhiChu').value : (h.ghiChu || '') };
      });
      const nut = $('nutLuuHan'); nut.disabled = true;
      try { const kq = await Api.goi('luuHanNop', { dsTieuChi: ds }, true); bao(`Đã lưu hạn nộp của ${kq.soLuong} tiêu chí.`); }
      finally { await tai(); }
    });
    if ($('nutGuiNhac')) $('nutGuiNhac').onclick = () => chay(async () => {
      if (!confirmGuiNhac()) return;
      const kq = await Api.goi('guiNhacHanNop', {}, true);
      bao(kq.soEmail ? `Đã gửi ${kq.soEmail} email nhắc hạn nộp.` : 'Không có tiêu chí nào sắp đến hạn hoặc quá hạn, nên chưa gửi email.');
    });
  }
  function confirmGuiNhac() {
    return window.confirm('Gửi email nhắc cho người phụ trách các tiêu chí sắp đến hạn hoặc quá hạn (chưa đánh dấu Đã đủ)?');
  }

  return { tai, nhan, oChiTiet, ganChiTiet, veTatCa, tinhTrangThai, trangThai, doiNgay };
})();
