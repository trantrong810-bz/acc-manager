---
bump: minor
---

## User

- Tự động có sẵn hai loại tài khoản Facebook và Muse khi mở app lần đầu, không cần tạo thủ công.
- Không tạo thêm loại tài khoản trùng tên nếu đã tồn tại.
- Có thể chỉnh sửa hoặc xóa hai loại tài khoản này như bình thường.

## Developer

- Migration 5 seeds account types Facebook (`https://www.facebook.com/`, `#1877F2`) and Muse (`https://muse.ai/`, `#7C3AED`) after existing types, skipping a non-deleted type with the same name (case-insensitive).
- Repository/db tests and the isolation e2e use the built-in Facebook type.
- Docs: decisions for built-in types and the 6-digit master password (retry delay 1 min after 5 wrong, then 5 min per 5 wrong, persisted); `docs/to-do.md` updated.
