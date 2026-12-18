# Giai đoạn 1 · Đợt 3: Tab theo tài khoản, partition riêng, popup cùng partition

> **Cách chạy (theo `docs/chien-luoc-ai.md` mục 5a):** Claude viết sẵn phần bảo mật, hợp đồng IPC, chữ ký hàm/props và **test đang đỏ**. DeepSeek (`deepseek-flash`, không model khác) chỉ viết phần thân giao diện, **mỗi task một lệnh** `node scripts/ds-task.mjs`, tối đa 3 lần gọi. Task không xanh sau 3 lần thì Claude làm nốt.
>
> **Không được sửa** (Claude viết): `src/shared/*`, `src/preload/index.ts`, `src/main/*` (gồm `tabs.ts`, `partitions.ts`, `ipc.ts`, `window-options.ts`), `src/renderer/src/env.d.ts`, `src/renderer/src/test-api.ts`, `test-setup.ts`, mọi file `*.test.ts(x)`, `i18n/*.json` (chữ đã thêm sẵn).

**Mục tiêu:** bấm tài khoản ở thanh bên → mở tab của tài khoản đó (mỗi tài khoản một `WebContentsView`, partition `persist:acc-<uid>`); thanh tab, thanh địa chỉ, lùi/tiến/tải lại, đóng tab; popup/OAuth mở trong cùng partition; chặn quyền nhạy cảm; bỏ "Electron" khỏi user agent.

**Claude đã làm (commit trước các task):**
- `src/shared/types.ts`: `TabState`, `TabsSnapshot`, `Rect`. `src/shared/ipc-contract.ts`: kênh `tabs:*`, sự kiện `tabs:changed`, `TabsApi`, `AppApi`. `src/shared/validation.ts`: `validateNavUrl`, `validateRect`.
- `src/main/partitions.ts`: `partitionFor`, `cleanUserAgent`, quyền (chỉ cho `clipboard-sanitized-write`, `fullscreen`, `pointerLock`), `setupAccountSession`.
- `src/main/window-options.ts`: `createTabWebPreferences`, `createPopupWindowOptions` (không preload, sandbox, cùng partition).
- `src/main/tabs.ts`: `TabManager` (mở/đóng/chuyển/điều hướng/vùng hiển thị) và `secureWebContents` (popup cùng partition, chặn điều hướng không phải http/https, chặn webview).
- `src/main/ipc.ts` + `src/preload/index.ts`: kênh tab có kiểm tra đầu vào; xóa tài khoản/loại thì đóng tab của nó.
- Renderer: `test-api.ts` (`createMockApi`), chữ vi/en `tabs.*`, `address.*`; file khung + test đỏ cho các task dưới.

---

## Task 1: `useTabs`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-3.md --task 1 --write src/renderer/src/hooks/useTabs.ts --read src/shared/types.ts,src/shared/ipc-contract.ts,src/renderer/src/hooks/useTabs.test.ts,src/renderer/src/hooks/useAccountData.ts --test src/renderer/src/hooks/useTabs.test.ts`
- Theo chú thích trong file khung. Không gọi setState đồng bộ trong thân useEffect (chỉ trong callback của promise/listener).

## Task 2: `TabBar`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-3.md --task 2 --write src/renderer/src/components/TabBar.tsx --read src/shared/types.ts,src/renderer/src/components/TabBar.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/TabBar.test.tsx`
- Theo chú thích trong file khung. Mỗi tab: `<div className="tab">` (thêm `active`, `loading`) chứa nút tab và nút đóng `×`.

## Task 3: `AddressBar`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-3.md --task 3 --write src/renderer/src/components/AddressBar.tsx --read src/shared/types.ts,src/renderer/src/components/AddressBar.test.tsx,src/renderer/src/i18n/vi.json --test src/renderer/src/components/AddressBar.test.tsx`
- Ô địa chỉ là `<form>` + `<input type="url">`; giá trị nội bộ đổi theo `tab.url` (dùng mẫu "lưu giá trị prop trước đó" trong lúc render, không dùng setState trong useEffect). Nút: `‹`, `›`, `↻`.

## Task 4: `TabArea`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-3.md --task 4 --write src/renderer/src/components/TabArea.tsx --read src/shared/types.ts,src/renderer/src/components/TabArea.test.tsx --test src/renderer/src/components/TabArea.test.tsx`
- Theo chú thích trong file khung. Dùng `useLayoutEffect` + `ResizeObserver`; gọi API bằng `void window.api.setTabArea(...)`.

## Task 5: Nối vào `App`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-3.md --task 5 --write src/renderer/src/App.tsx --read src/renderer/src/App.test.tsx,src/renderer/src/components/TabBar.tsx,src/renderer/src/components/AddressBar.tsx,src/renderer/src/components/TabArea.tsx,src/renderer/src/hooks/useTabs.ts,src/shared/types.ts --test src/renderer/src/App.test.tsx`
- `useTabs()`; bấm tài khoản ở Sidebar → `window.api.openTab(account.id)`; `selectedAccountId` của Sidebar = `activeId`.
- Vùng chính: chưa có tab → `main.placeholder`; có tab → `<TabBar>` (labelFor = label tài khoản), `<AddressBar>` của tab đang chọn, `<TabArea hidden={modal !== null}>`.
- Bỏ phần hiện chi tiết tài khoản và chữ `main.tabsComingSoon` (đã xóa khỏi i18n). Giữ nguyên hộp thoại thêm/sửa/xóa.

## Task 6 (Claude): CSS, kiểm tra trên app thật
- Kiểu cho `.tab-bar`, `.tab`, `.address-bar`, `.tab-area` trong `styles.css`.
- Chạy app với thư mục dữ liệu tạm (không đăng nhập trang thật, không gõ mật khẩu): 2 tài khoản cùng loại mở song song, cookie đặt ở tab A không thấy ở tab B; popup từ tab mở cùng partition; đóng rồi mở lại tab vẫn giữ cookie. Ảnh: `docs/screenshots/gd1-dot3-*.png`.

## Điều kiện xong đợt
- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] Kiểm tra cách ly, popup, đóng/mở lại trên app thật đạt.
- [ ] Báo cáo: commit (ai viết), token và USD DeepSeek (số dư trước/sau), việc chưa làm.
