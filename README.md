# phamson.cv

Trang cá nhân tĩnh của Phạm Sơn gồm thông tin giới thiệu, các đường link liên hệ và danh mục dự án, game tự phát triển. Toàn bộ nội dung đọc từ các tệp JSON trong `src/data/` và triển khai miễn phí qua GitHub Pages.

## Cấu trúc tệp cần sửa khi cập nhật nội dung

- `src/data/profile.json`: tên, giới thiệu, kỹ năng và danh sách kênh liên hệ (chuyển `"configured": true` sau khi dán đường dẫn thật).
- `src/data/games.json`: danh sách game tự phát triển.
  - Game chơi trực tiếp trên trình duyệt (HTML5/WebGL): chép bản build vào `public/games/<ten-game>/`, rồi đặt `"playable": { "mode": "iframe", "embedUrl": "/games/<ten-game>/index.html" }` (hoặc dùng URL nhúng của itch.io).
  - Game desktop (`.exe`, `.zip`): tải tệp lên GitHub Releases hoặc itch.io, rồi dán link vào mảng `links` với `"configured": true`.
- `src/data/projects.json`: danh sách phần mềm, công cụ và dự án cá nhân.
- `public/media/`: đặt ảnh bìa dự án/game (ví dụ `/media/my-game.png`) và điền vào trường `coverImage`.
- `public/CNAME`: giữ nguyên `phamson.cv` để GitHub Pages tự gắn tên miền sau mỗi lần triển khai.

## Lệnh chạy cục bộ

```powershell
npm install
npm run dev
```

Kiểm tra trước khi đẩy lên GitHub:

```powershell
npm test
npm run lint
npm run build
```

## Triển khai miễn phí lên GitHub Pages và gắn tên miền phamson.cv

1. Tạo một repository công khai (public) trên GitHub (ví dụ `phamson-cv`) rồi đẩy thư mục này lên nhánh `main`:
   ```powershell
   git init
   git add .
   git commit -m "Initial phamson.cv static site"
   git branch -M main
   git remote add origin https://github.com/<username>/phamson-cv.git
   git push -u origin main
   ```
2. Trong repository trên GitHub, mở **Settings -> Pages**, mục **Build and deployment -> Source** chọn **GitHub Actions**. Workflow `.github/workflows/deploy.yml` sẽ tự build và xuất bản.
3. Mở cửa sổ **DNS Records** của `phamson.cv` trên Ola.cv, bấm **Add new record** thêm 4 bản ghi `A` cho `@` (TTL `Auto`) trỏ về GitHub Pages:
   - `185.199.108.153`
   - `185.199.109.153`
   - `185.199.110.153`
   - `185.199.111.153`
   - (Giữ nguyên các bản ghi `MX`, `TXT` của Zoho Mail và bản ghi `CNAME` `www.phamson.cv -> phamson.cv`, hoặc đổi `CNAME` của `www` sang `<username>.github.io`.)
4. Quay lại **Settings -> Pages** trên GitHub, nhập Custom domain `phamson.cv`, đợi DNS xanh rồi bật **Enforce HTTPS**.
