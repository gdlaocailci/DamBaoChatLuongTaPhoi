const fs=require('fs'),vm=require('vm');
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname+'/../apps-script/DanhMuc.gs','utf8')+'\n'+fs.readFileSync(__dirname+'/../apps-script/Code.gs','utf8')+'\n'+fs.readFileSync(__dirname+'/../apps-script/Api.gs','utf8')+'\nthis.K=ketLuanCapHoc_;this.T=ketLuanTruong_;this.M=maKeTiep_;this.R=raSoatCore_;this.S=tongHopSo_;this.DS=DS_TIEU_CHI;this.Q=coQuyenTieuChi_;this.API=API_;this.BB=BAT_BUOC;',ctx);
const {K,T,M,R,S,DS,BB,Q,API}=ctx; let ok=0,fail=0;
const eq=(a,b,n)=>{if(JSON.stringify(a)===JSON.stringify(b))ok++;else{fail++;console.log('FAIL',n,a,b)}};
const mk=(bbv,conv)=>{const m={};let i=0;DS.forEach(t=>{m[t]=BB.includes(t)?bbv:conv[i++]});return m};
eq(K(mk(2,[2,2,2,2,2,1,1])).muc,2,'M2 vừa đủ');
eq(K(mk(2,[2,2,2,2,1,1,1])).muc,1,'4/7 M2 -> M1');
eq(K(mk(2,[2,2,2,2,2,2,0])).muc,1,'còn lại có 0 -> không M2, nhưng 6/7>=1 -> M1');
eq(K(mk(1,[1,1,1,1,1,0,0])).muc,1,'M1 vừa đủ');
eq(K(mk(1,[1,1,1,1,0,0,0])).muc,0,'4/7 -> không đạt');
let m=mk(2,[2,2,2,2,2,2,2]); m['3.2']=1; eq(K(m).muc,1,'1 BB=1 -> M1');
m=mk(2,[2,2,2,2,2,2,2]); m['4.2']=0; eq(K(m).muc,0,'1 BB=0 -> không đạt');
eq(T([2,1]),1,'liên cấp min'); eq(T([2,0]),0,'liên cấp 0');
eq(M([],'1.1'),'MC.1.1.01','mã đầu'); eq(M(['MC.1.1.01','MC.1.1.09','MC.1.2.03','MC.1.10.01'],'1.1'),'MC.1.1.10','mã kế');
eq(M(['MC.2.3.05'],'2.3'),'MC.2.3.06','mã kế 2');
// ra soat
const mc=[['MC.1.1.01','KH','', '2026-2027','Chung','1.1, 1.4','Drive','PDF','link','id','', 'a',new Date(),'Đã duyệt','',''],
          ['MC.1.2.01','QĐ','', '2026-2027','TH','','Bản giấy','','','','', 'a',new Date(),'Chờ duyệt','','']];
const cham=[['k','2026-2027','TH','1.1','Không','Có KH (MC.1.1.01), (MC.9.9.99)','Đạt','','Không đạt',1,'','','','Nháp'],
            ['k','2026-2027','TH','1.2','Không','mô tả','Không đạt','x','Đạt',0,'','','','Nháp']];
const r=R(mc,cham,'2026-2027',['TH','THCS']);
eq(r.filter(x=>x[0]==='Thiếu minh chứng').length,26,'thiếu MC: TH 13 + THCS 13 (1.1,1.4 có)');
eq(r.some(x=>x[4].includes('MC.9.9.99')),true,'mã lạ');
eq(r.some(x=>x[3]==='1.2'&&x[4].includes('tuần tự')),true,'tuần tự');
eq(r.some(x=>x[3]==='MC.1.2.01'&&x[4].includes('Chưa gắn')),true,'chưa gắn TC');
eq(r.some(x=>x[3]==='MC.1.2.01'&&x[4].includes('liên kết')),true,'thiếu vị trí');
// tong hop so
const doc=n=>({DIEM_DANH_SDB:[['Mã Lưu Trữ','Năm Học','Tổng Sĩ Số','Có Mặt'],['x','2026-2027',22,22],['y','2026-2027',20,18],['z','2025-2026',10,0]],
 GIAO_AN:[['ID','Năm học','Trạng thái chung'],['a','2026-2027','DA_DUYET'],['b','2026-2027','CHO_DUYET']],
 KY_SO_SDB:[['ID','Năm học','GVCN Ký','BGH Ký'],['a','','x','y'],['b','2026-2027','x',''],['c','2025-2026','x','y']],
 DM_LOP:[['MaLop','TenLop','GVCN','SiSo'],['1A1','','',22],['1B1','','',20]]})[n]||null;
const s=S('2026-2027','TH',doc); const g=k=>s.find(x=>x[4]===k)[5];
eq(g('Tỷ lệ chuyên cần (%)'),95.2,'chuyên cần'); eq(g('Tỷ lệ kế hoạch bài dạy đã duyệt (%)'),50,'GA');
eq(g('Tỷ lệ tuần sổ đầu bài đủ chữ ký số GVCN và BGH (%)'),50,'ký số'); eq(g('Tổng số học sinh'),42,'HS'); eq(g('Số lớp'),2,'lớp');
eq(Q('QUAN_TRI','', '1.1'),true,'qt');eq(Q('HOI_DONG','1.1, 3.2','3.2'),true,'hd pc');eq(Q('HOI_DONG','1.1','3.2'),false,'hd ko');
eq(Q('HOI_DONG','Tất cả','4.3'),true,'hd all');eq(Q('NOP_MC','Tất cả','1.1'),false,'nop');
eq(Object.keys(API).length,13,'so api');
console.log('ok',ok,'fail',fail);
// danh mục lựa chọn minh chứng: mọi ý có >=2 lựa chọn, có lựa chọn cho mọi đơn vị, gợi ý Thông tư khớp nguyên văn
{
  const dm = JSON.parse(fs.readFileSync(__dirname + '/../danh_muc_tt57.json', 'utf8'));
  let thieu = 0, sai = 0;
  dm.tieuChi.forEach(c => {
    [['1', c.yeuCauMuc1], ['2', c.yeuCauMuc2]].forEach(([m, ds]) => ds.forEach((nd, k) => {
      if (nd.startsWith('(Lưu ý')) return;
      const lc = c.luaChonMinhChung.filter(x => x.yeuCau.includes(m + String.fromCharCode(97 + k)));
      if (lc.length < 2 || !lc.some(x => x.dacThu.includes('CHUNG'))) thieu++;
    }));
    c.luaChonMinhChung.forEach(x => { if (x.nguon === 'Thông tư' && !c.minhChungGoiY.toLowerCase().includes(x.ten.toLowerCase())) sai++; });
  });
  eq(thieu, 0, 'mọi ý đủ lựa chọn'); eq(sai, 0, 'gợi ý Thông tư nguyên văn');
  console.log('ok', ok, 'fail', fail, '(kể cả danh mục minh chứng)');
}
