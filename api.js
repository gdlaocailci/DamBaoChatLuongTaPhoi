/** Lớp gọi máy chủ Apps Script Web App. */
const Api = (() => {
  let idToken = '';

  function datToken(t) { idToken = t || ''; }
  function coToken() { return !!idToken; }

  async function goi(action, duLieu = {}, ghi = false) {
    if (!KET_NOI.WEB_APP_URL) throw new Error('Chưa cấu hình WEB_APP_URL trong ketnoi.js.');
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
    if (!kq.ok) throw new Error(kq.loi || 'Lỗi máy chủ.');
    return kq.duLieu;
  }

  return { datToken, coToken, goi };
})();
