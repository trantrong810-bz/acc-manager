# Skill trong repo

Skill nằm trong repo để mọi tài khoản Claude, cả phiên trên web, đều dùng được (chủ dự án chọn ngày 2026-12-19).

| Skill                   | Của ai             | Nguồn (commit đã chép)                                                                                             | Giấy phép                           |
| ----------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| `tabby-ui`              | Dự án Tabby        | Viết riêng cho Tabby                                                                                               | Như repo                            |
| `frontend-design`       | Anthropic          | `anthropics/skills` `skills/frontend-design` @ `c82f95bc9d46711013adb11f692bcd915f559ce0`                          | Apache-2.0 (`LICENSE.txt`)          |
| `ui-ux-pro-max`         | Next Level Builder | `nextlevelbuilder/ui-ux-pro-max-skill` `.claude/skills/ui-ux-pro-max` @ `babcba7506f82f64221d38b2899698dcd046bced` | MIT (`LICENSE`)                     |
| `impeccable`            | Paul Bakaus        | `pbakaus/impeccable` `.claude/skills/impeccable` @ `e27f603ee6259fd7a7bc1429b9006a1bb3f16bca` (engine 0.1.51)      | Apache-2.0 (`LICENSE`, `NOTICE.md`) |
| `web-design-guidelines` | Vercel             | `vercel-labs/agent-skills` `skills/web-design-guidelines` @ `18e8440f8e9eebe072fe1617bf19af957e942a97`             | MIT (theo README của repo nguồn)    |

## Quy tắc

- **`tabby-ui` đứng trên hết.** Khi skill ngoài gợi ý khác `tabby-ui` (phong cách, màu, font, thư viện), theo `tabby-ui` và `docs/quyet-dinh.md`.
- Không sửa file trong 4 thư mục skill ngoài. Muốn cập nhật: chép lại nguyên thư mục từ một commit mới, đọc phần thay đổi, sửa bảng trên. Các thư mục này được bỏ qua trong Prettier và ESLint.
- `ui-ux-pro-max`: script Python chỉ đọc file CSV trong thư mục `data/`, không gọi mạng (đã kiểm). Cần Python 3 để chạy.
- `impeccable`: lệnh `scripts/impeccable` chạy một chương trình dựng sẵn. Lần đầu nó tải chương trình từ GitHub Releases của `pbakaus/impeccable` vào `~/.impeccable/` và kiểm mã SHA-256 theo `scripts/engine-checksums.txt` trước khi chạy. Lệnh này cũng thử gọi `impeccable.style` (mạng của phiên Claude trên web chặn host này; lệnh vẫn chạy). Không cài hook tự động của Impeccable vào repo nếu chủ dự án chưa đồng ý; khi đó Impeccable nhắc "chạy doctor", bỏ qua được.
- Skill ngoài viết cho web: bỏ qua phần mobile, tablet, SEO. Tabby là app desktop Windows (xem `docs/plans/ui-ux-ke-hoach.md` mục 1).
