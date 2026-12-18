# Giai đoạn 1 · Đợt 5: Đo RAM theo tab, nút "Mở N tab thử", xuất CSV

> **Cách chạy (theo `docs/chien-luoc-ai.md` mục 5a):** Claude viết phần main, hợp đồng IPC, chữ ký props và **test đang đỏ**. DeepSeek (`deepseek-flash`, không model khác) chỉ viết phần thân giao diện, **mỗi task một lệnh** `node scripts/ds-task.mjs`, tối đa 3 lần gọi; không xanh thì Claude làm nốt. Trần chi phí cả đợt: 0,10 USD.
>
> **Không được sửa** (Claude viết): `src/shared/*`, `src/preload/index.ts`, `src/main/*` (gồm `metrics.ts`), `src/renderer/src/env.d.ts`, `test-api.ts`, `test-setup.ts`, `format.ts`, mọi `*.test.ts(x)`, `i18n/*.json`.

**Mục tiêu:** màn hình "Đo RAM" hiện tổng RAM app, RAM trống của máy, số tab và RAM từng tab (cập nhật mỗi 5 giây); nút "Mở N tab thử" (N 1–60) mở tab cho các tài khoản đang có; "Xuất CSV" lưu lịch sử đo (1 giờ gần nhất) để gửi lại. Đây là công cụ cho bước đo 10/20/40 tab ở `docs/giai-doan-1.md` mục 9.

**Claude đã làm:**
- `src/main/metrics.ts`: `buildSample` (gom `app.getAppMetrics()` theo pid của tab, `workingSetSize` KB), `toCsv` (dạng dài: mỗi tab một dòng; cột `time, tab_count, account_id, account_label, tab_memory_mb, app_memory_mb, free_system_mb, total_system_mb`; có BOM, CRLF, bọc nháy, chặn công thức Excel), `MetricsRecorder` (đo mỗi 5 giây, giữ 720 lần).
- `TabManager.processes()`; kênh `tabs:openTest` (kiểm tra N 1–60, mở các tài khoản chưa mở theo thứ tự thanh bên), `metrics:latest`, `metrics:exportCsv` (main mở hộp thoại lưu), sự kiện `metrics:sample`; preload `getMetrics`, `onMetrics`, `exportMetricsCsv`, `openTestTabs`.
- Renderer: `format.ts` (`formatMB`), chữ vi/en `metrics.*`, file khung + test đỏ.

---

## Task 1: `useMetrics`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-5.md --task 1 --write src/renderer/src/hooks/useMetrics.ts --read src/shared/types.ts,src/renderer/src/hooks/useMetrics.test.ts,src/renderer/src/hooks/useTabs.ts --test src/renderer/src/hooks/useMetrics.test.ts`
- Giống `useTabs` (đọc file đó làm mẫu).

## Task 2: `MetricsPanel`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-5.md --task 2 --write src/renderer/src/components/MetricsPanel.tsx --read src/shared/types.ts,src/renderer/src/components/MetricsPanel.test.tsx,src/renderer/src/format.ts,src/renderer/src/i18n/vi.json --test src/renderer/src/components/MetricsPanel.test.tsx`
- Theo chú thích trong file khung. Ngôn ngữ cho `formatMB` lấy từ `i18n.language` của `useTranslation()`. Class: `metrics-panel`, `metrics-summary`, `metrics-actions`.

## Task 3: Nối vào `App`
`node scripts/ds-task.mjs --plan docs/plans/gd1-dot-5.md --task 3 --write src/renderer/src/App.tsx --read src/renderer/src/App.test.tsx,src/renderer/src/components/MetricsPanel.tsx,src/renderer/src/hooks/useMetrics.ts,src/shared/ipc-contract.ts --test src/renderer/src/App.test.tsx`
- State `showMetrics`. Nút `<button className="metrics-toggle">` ở cuối thanh bên, ngay trên `<LanguageSwitcher />`: chữ t('metrics.open') khi đang xem tab, t('metrics.close') khi đang xem màn hình đo.
- `showMetrics` → vùng chính chỉ hiện `<MetricsPanel sample={useMetrics()} onOpenTestTabs={(n) => window.api.openTestTabs(n)} onExport={() => window.api.exportMetricsCsv()} />` (không render TabBar/AddressBar/TabArea, để trang web ẩn). Ngược lại giữ nguyên như cũ.

## Task 4 (Claude): CSS, kiểm tra trên app thật
- Kiểu cho `.metrics-panel`, `.metrics-summary`, bảng, `.metrics-toggle`.
- Chạy app với thư mục dữ liệu tạm: 10 tài khoản trỏ tới trang thử trên 127.0.0.1 (không đăng nhập trang thật), "Mở 10 tab thử", kiểm tra số hợp lý, xuất CSV. Ảnh `docs/screenshots/gd1-dot5-*.png`. Đo 10/20/40 tab Facebook thật để chủ dự án làm sau với tài khoản đã đăng nhập.

## Điều kiện xong đợt
- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] App thật: 10 tab thử có số RAM từng tab và tổng; file CSV mở được.
- [ ] Báo cáo: commit (ai viết), token và USD DeepSeek (số dư trước/sau), việc chưa làm.
