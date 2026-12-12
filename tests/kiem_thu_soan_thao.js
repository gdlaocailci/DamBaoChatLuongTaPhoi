// Kiểm thử trợ lý soạn thảo: node tests/kiem_thu_soan_thao.js
const fs = require('fs'), vm = require('vm');
const ST = require(__dirname + '/../soanthao.js');
const dm = JSON.parse(fs.readFileSync(__dirname + '/../danh_muc_tt57.json', 'utf8'));
let ok = 0, fail = 0;
const eq = (a, b, n) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fail++; console.log('FAIL', n, a, b); } };
const co = (dk, n) => eq(!!dk, true, n);

const mc = (ma, tc, cap, tt, ghiChu = '', lk = '') => ({ 'Mã minh chứng': ma, 'Tên minh chứng': 'MC ' + ma, 'Cấp áp dụng': cap,
  'Tiêu chí sử dụng': tc, 'Trạng thái': tt, 'Ghi chú': ghiChu, 'Liên kết': lk, 'Năm học': '2026-2027' });
const dsMC = [
  mc('MC.1.1.01', '1.1', 'Chung', 'Đã duyệt', 'Đáp ứng ý 1.1: 1a 2a', 'https://drive.google.com/x'),
  mc('MC.1.1.02', '1.1, 1.4', 'TH', 'Chờ duyệt', 'Đáp ứng ý 1.1: 1a'),
  mc('MC.1.1.03', '1.1', 'THCS', 'Đã duyệt', 'Đáp ứng ý 1.1: 1b'),
  mc('MC.1.1.04', '1.1', 'TH', 'Đã duyệt'),
  mc('MC.1.1.05', '1.1', 'TH', 'Hết giá trị', 'Đáp ứng ý 1.1: 1b')
];
const c11 = dm.tieuChi.find(c => c.ma === '1.1');

// Gom minh chứng theo ý
const g = ST.mcTheoY('1.1', 'TH', dsMC);
eq(g.theoY['1a'].map(r => r['Mã minh chứng']), ['MC.1.1.01', 'MC.1.1.02'], 'ý 1a');
eq(g.theoY['1b'], undefined, 'ý 1b: bỏ MC THCS và MC hết giá trị');
eq(g.khac.map(r => r['Mã minh chứng']), ['MC.1.1.04'], 'MC chưa gắn ý');

// Khung mô tả
const k1 = ST.goiYMoTa(c11, '1', 'TH', dsMC, [{ 'Mã tiêu chí': '1.1', 'Cấp': 'TH', 'Chỉ số': 'Số lớp', 'Giá trị': 10, 'Thời điểm chốt': '01/06/2027' }]);
co(k1.includes('(MC.1.1.01) [minh chứng chờ duyệt: MC.1.1.02]'), 'trích dẫn đã duyệt và chờ duyệt');
co(k1.includes('[chưa có minh chứng gắn với ý này'), 'ý chưa có MC');
co(k1.includes('Minh chứng khác của tiêu chí (chưa gắn ý): (MC.1.1.04)'), 'MC khác');
co(k1.includes('Số lớp: 10 (chốt 01/06/2027)'), 'số liệu đồng bộ');
eq(k1.split('\n').filter(l => l.startsWith('- ')).length,
  c11.yeuCauMuc1.filter(t => !t.startsWith('(Lưu ý')).length + 2, 'mỗi ý một dòng');
co(!/\d{2,}%/.test(k1), 'không tự sinh tỷ lệ');

// Kiểm tra trích dẫn
const hl = new Set(['MC.1.1.01']);
eq(ST.kiemTraMoTa('Đã ban hành kế hoạch (MC.1.1.01).', hl), [], 'mô tả đạt');
eq(ST.kiemTraMoTa('Đã ban hành kế hoạch.', hl).length, 1, 'thiếu mã');
co(ST.kiemTraMoTa('Có (MC.1.1.01, MC.9.9.99)', hl)[0].includes('MC.9.9.99'), 'mã lạ');
co(ST.kiemTraMoTa(k1, hl).some(t => t.includes('ngoặc vuông')), 'còn ngoặc vuông');

// Kết luận mức: trùng quy tắc máy chủ (ketLuanCapHoc_)
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../apps-script/DanhMuc.gs', 'utf8') + '\n' + fs.readFileSync(__dirname + '/../apps-script/Code.gs', 'utf8') + '\nthis.K=ketLuanCapHoc_;this.DS=DS_TIEU_CHI;', ctx);
let lech = 0;
for (let i = 0; i < 3000; i++) {
  const m = {}; ctx.DS.forEach(t => { m[t] = [0, 1, 2, 2, 2, 1][Math.floor(Math.random() * 6)]; });
  if (ST.ketLuanCap(m) !== ctx.K(m).muc) lech++;
}
eq(lech, 0, 'kết luận trùng máy chủ');
eq(ST.ketLuanCap({ '1.1': 2 }), null, 'chưa đủ 15 tiêu chí');

// Báo cáo
const phieu = dm.tieuChi.map(c => ({ 'Mã tiêu chí': c.ma, 'Mức đạt': 2, 'Kết quả Mức 1': 'Đạt', 'Kết quả Mức 2': 'Đạt',
  'Mô tả hiện trạng Mức 1 (kèm mã MC)': c.ma === '1.1' ? 'Có kế hoạch <b> (MC.1.1.01).' : 'Mô tả.', 'Mô tả hiện trạng Mức 2 (kèm mã MC)': 'Rà soát.',
  'Điểm mạnh': c.ma === '1.2' ? 'Phân công rõ' : '', 'Hạn chế': '' }));
phieu[5]['Mức đạt'] = 0; // 2.2 bắt buộc không đạt
const d = { dm, cap: 'TH', tenCap: 'Tiểu học', namHoc: '2026-2027', phieuCham: phieu, minhChung: dsMC, tt: { tenTruong: 'Trường <X>', quyMo: '' } };
const bc = ST.taoBaoCao(d);
co(bc.includes('<a href="https://drive.google.com/x">MC.1.1.01</a>'), 'liên kết điện tử mã MC');
co(bc.includes('Có kế hoạch &lt;b&gt;'), 'thoát ký tự HTML');
co(bc.includes('Trường &lt;X&gt;'), 'thoát tên trường');
co(bc.includes('Cơ sở giáo dục không đạt Mức 1.'), 'mức đạt: BB không đạt');
['Phần I. TỔNG QUAN', 'Phần II. TỰ ĐÁNH GIÁ', 'Phần III. KẾT LUẬN', 'Phần IV. PHỤ LỤC', 'DANH MỤC MINH CHỨNG', 'Tiêu chí 4.3:']
  .forEach(t => co(bc.includes(t), 'có ' + t));
co(!bc.includes('MC.1.1.03'), 'phụ lục bỏ MC THCS');
co(!bc.includes('MC.1.1.05'), 'phụ lục bỏ MC hết giá trị');
const th = ST.tongHop(dm, Object.fromEntries(phieu.map(p => [p['Mã tiêu chí'], p['Mức đạt']])));
eq(th[4], { ma: 'Cộng chung', tong: 15, m0: 1, m1: 0, m2: 14 }, 'tổng hợp chung');
eq(ST.gomTieuChuan(dm, '1', phieu, 'Điểm mạnh'), '- Tiêu chí 1.2: Phân công rõ', 'gom điểm mạnh');
const rs = ST.raSoatBaoCao(d);
co(rs.some(r => r[0] === '1.2 Mức 1' && r[1].includes('Chưa trích dẫn')), 'rà soát thiếu mã');
co(rs.some(r => r[1].includes('Quy mô')), 'rà soát Phần I trống');
co(!rs.some(r => r[0] === '1.1 Mức 1'), '1.1 Mức 1 đạt');

console.log('ok', ok, 'fail', fail);
if (fail) process.exit(1);
