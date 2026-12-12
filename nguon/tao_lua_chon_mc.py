"""Ghép nguon/lua_chon_minh_chung.txt vào danh_muc_tt57.json (trường luaChonMinhChung) và kiểm tra.
Chạy: python3 nguon/tao_lua_chon_mc.py"""
import json, os, sys
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAC_THU = {
    "CHUNG": "Mọi đơn vị",
    "LC": "Trường liên cấp TH và THCS",
    "DT": "Có điểm trường lẻ, phân hiệu",
    "BT": "Có học sinh bán trú, nội trú",
    "DTTS": "Vùng dân tộc thiểu số, vùng khó khăn",
    "TTAI": "Vùng có nguy cơ thiên tai, sạt lở, lũ quét",
    "NHO": "Quy mô nhỏ, thiếu biên chế (phải kiêm nhiệm)",
    "HN": "Có học sinh khuyết tật học hòa nhập",
    "SO": "Đã dùng sổ điện tử, phần mềm quản lý",
}
DANG = {"VB": "Văn bản, quyết định, kế hoạch", "BB": "Biên bản, sổ ghi chép", "BC": "Báo cáo",
        "DL": "Dữ liệu, bảng tổng hợp", "HA": "Ảnh, video", "SP": "Sản phẩm"}
CAP = {"C": "Chung", "TH": "TH", "THCS": "THCS"}

def main():
    p = os.path.join(GOC, "danh_muc_tt57.json")
    dm = json.load(open(p, encoding="utf-8"))
    tc = {c["ma"]: c for c in dm["tieuChi"]}
    for c in tc.values(): c["luaChonMinhChung"] = []
    loi, ma = [], None
    for so, dong in enumerate(open(os.path.join(GOC, "nguon/lua_chon_minh_chung.txt"), encoding="utf-8"), 1):
        dong = dong.strip()
        if not dong or dong.startswith("#"): continue
        if dong.startswith("== "): ma = dong[3:]; continue
        f = dong.split("|")
        if len(f) != 6: loi.append(f"dòng {so}: sai số cột"); continue
        nguon, ten, yc, cap, dt, dang = f
        c = tc[ma]
        if nguon == "T" and ten.lower() not in c["minhChungGoiY"].lower():
            loi.append(f"dòng {so}: không khớp nguyên văn Thông tư: {ten}")
        for y in yc.split():
            ds = c["yeuCauMuc1"] if y[0] == "1" else c["yeuCauMuc2"]
            if y[0] not in "12" or ord(y[1]) - 97 >= len(ds): loi.append(f"dòng {so}: ý {y} không có ở tiêu chí {ma}")
        for d in dt.split():
            if d not in DAC_THU: loi.append(f"dòng {so}: đặc thù lạ {d}")
        if dang not in DANG or cap not in CAP: loi.append(f"dòng {so}: dạng/cấp lạ")
        c["luaChonMinhChung"].append({"nguon": "Thông tư" if nguon == "T" else "Đề xuất", "ten": ten,
            "yeuCau": yc.split(), "cap": CAP[cap], "dacThu": dt.split(), "dang": dang})
    # mọi ý phải có ít nhất 2 lựa chọn, trong đó ít nhất 1 lựa chọn dùng cho mọi đơn vị
    for c in tc.values():
        for muc, ds in (("1", c["yeuCauMuc1"]), ("2", c["yeuCauMuc2"])):
            for i, noiDung in enumerate(ds):
                y = muc + chr(97 + i)
                if noiDung.startswith("(Lưu ý"): continue
                lc = [x for x in c["luaChonMinhChung"] if y in x["yeuCau"]]
                if len(lc) < 2: loi.append(f"{c['ma']} ý {y}: chỉ có {len(lc)} lựa chọn")
                if not any("CHUNG" in x["dacThu"] for x in lc): loi.append(f"{c['ma']} ý {y}: không có lựa chọn cho mọi đơn vị")
    if loi: print("\n".join(loi)); sys.exit(1)
    dm["dacThuDonVi"] = DAC_THU; dm["dangMinhChung"] = DANG
    json.dump(dm, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    n = sum(len(c["luaChonMinhChung"]) for c in tc.values())
    t = sum(1 for c in tc.values() for x in c["luaChonMinhChung"] if x["nguon"] == "Thông tư")
    print(f"OK: {n} lựa chọn ({t} gợi ý Thông tư, {n-t} đề xuất)")

main()
