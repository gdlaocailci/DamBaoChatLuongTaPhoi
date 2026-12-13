/** Lớp gọi máy chủ Apps Script Web App. */
const Api = (() => {
  let idToken = '';

  function datToken(t) { idToken = t || ''; }
  function coToken() { return !!idToken; }

  async function goi(action, duLieu = {}, ghi = false) {
    if (!KET_NOI.WEB_APP_URL) throw new Error('Chưa cấu hình WEB_APP_URL trong ketnoi.js.');
    const batDau = performance.now();
    const thamSo = Object.assign({ action, idToken }, duLieu);
    let res;
    if (ghi) {
      // text/plain để trình duyệt không gửi yêu cầu preflight (Apps Script không hỗ trợ OPTIONS)
      res = await fetch(KET_NOI.WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(thamSo) });
    } else {
      const qs = new URLSearchParams();
      Object.keys(thamSo).forEach(k => { if (thamSo[k] !== undefined && thamSo[k] !== '') qs.set(k, thamSo[k]); });
      res = await fetch(KET_NOI.WEB_APP_URL + '?' + qs.toString());
    }
    const kq = await res.json();
    ghiThoiGian(action, batDau, kq.ms);
    if (!kq.ok) throw new Error(kq.loi || 'Lỗi máy chủ.');
    return kq.duLieu;
  }

  /** Đo tốc độ: mở Công cụ cho nhà phát triển (F12) > Console để xem thời gian từng lần gọi máy chủ. */
  const nhatKyTocDo = [];
  function ghiThoiGian(action, batDau, msMayChu) {
    const tong = Math.round(performance.now() - batDau);
    nhatKyTocDo.push({ action, tong, mayChu: msMayChu });
    if (nhatKyTocDo.length > 100) nhatKyTocDo.shift();
    console.info(`[Tốc độ] ${action}: ${tong} ms` + (msMayChu !== undefined ? ` (máy chủ xử lý ${msMayChu} ms)` : ''));
  }

  return { datToken, coToken, goi, nhatKyTocDo };
})();
