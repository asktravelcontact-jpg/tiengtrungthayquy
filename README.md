# Tiếng Trung Thầy Quý

Trang học tiếng Trung phồn thể A1 (A) + A1 (B), 30 bài.
Web: https://tiengtrungthayquy.vercel.app (địa chỉ cũ https://hoctiengtrungmrquy.vercel.app vẫn chạy).

## Thư mục

- `web/`: trang đang chạy (một file `index.html` chứa cả dữ liệu, `audio/` là giọng đọc Meijia, `sw.js` cache ngoại tuyến).
- `source/`: dữ liệu bài học và script dựng trang gốc (bản ngày 07/12/2026).
- `src/`: mã nguồn các phần thêm sau:
  - `tone.js`: chấm thanh điệu bằng cao độ bản thu, so với giọng mẫu (YIN + MFCC + DTW).
  - `shadow.js`, `shadow.css`: mục Shadowing 5 cấp (nghe hiểu, nhẩm theo, nhại sau, nói đuổi, đóng vai), thu âm, chấm, đồ thị thanh điệu.
  - `test_tone/`: bộ thử độ chính xác (tạo giọng thử bằng `say` trên macOS, `eval.js`, `tune.js`, `pairs.js`).
- `grammar_src/`: nguồn mục ngữ pháp.
- Các bản vá (chạy được nhiều lần, kết quả như nhau), đều sửa `web/index.html`:
  - `menu_patch.py web/index.html`: menu nhóm màu, ngăn kéo bên trái trên điện thoại/iPad.
  - `sandhi_patch.py`: mục Biến điệu.
  - `grammar_patch.py`: mục ngữ pháp.
  - `shadow_patch.py`: chèn `src/tone.js`, `src/shadow.js`, `src/shadow.css`; chạy xong thì chạy lại `menu_patch.py`.
- `vapi.py`, `vdl.py`: tải lại toàn bộ file của bản đang chạy từ Vercel (dùng token của Vercel CLI trên máy).

## Đưa lên Vercel

```
cd web
mkdir -p .vercel
echo '{"projectId":"prj_Ixon63lfM9jRf8EzNDgAPXZswtAx","orgId":"team_MgFipzON416msUCaImh6VQMS","projectName":"hoctiengtrungmrquy"}' > .vercel/project.json
# tăng phiên bản cache trong sw.js (dòng const V = 'dd-a1-...') rồi:
npx vercel@68.3.0 deploy --prod --yes
```

## Độ chính xác chấm thanh điệu (bộ thử 22/12/2026)

160 câu/từ trong giáo trình; giọng mẫu Meijia; "học viên" là Tingting, Meijia giọng trầm chậm, Meijia giọng cao nhanh; mỗi giọng đọc đúng và đọc sai 1-2 thanh.

- Đọc đúng bị chấm oan: 4,2% số âm tiết.
- Chữ đọc sai thanh rõ ràng: bắt được 83,3%.
- Đo được cao độ: 99,8% số âm tiết.
