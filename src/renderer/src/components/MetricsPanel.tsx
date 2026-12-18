import type { MetricsSample } from '../../../shared/types'

export interface MetricsPanelProps {
  sample: MetricsSample | null
  /** Mở n tab thử; trả số tab đã mở thêm. */
  onOpenTestTabs: (n: number) => Promise<number>
  /** Xuất CSV; trả đường dẫn đã lưu hoặc null nếu hủy. */
  onExport: () => Promise<string | null>
}

/**
 * Màn hình đo RAM, `<section aria-labelledby>` với tiêu đề `<h2>` t('metrics.title'):
 * - sample null → t('metrics.waiting').
 * - Ba số (dùng formatMB từ '../format' với ngôn ngữ hiện tại): t('metrics.appTotal') = appMemoryKB,
 *   t('metrics.freeSystem') = freeSystemKB, t('metrics.tabCount') = tabCount; mỗi số là
 *   `<dl>`: `<dt>` nhãn, `<dd>` giá trị.
 * - Bảng `<table>` cột t('metrics.account'), t('metrics.memory'): mỗi tab một dòng, sắp RAM giảm dần;
 *   không có tab → t('metrics.none') thay cho bảng.
 * - Ô số `<input type="number" min=1 max=60>` nhãn t('metrics.testCount'), mặc định 10; nút
 *   t('metrics.openTest', { n }) gọi onOpenTestTabs(n), xong hiện t('metrics.opened', { n: kết quả }).
 *   Nút bị disabled khi giá trị không phải số nguyên 1..60.
 * - Nút t('metrics.export') gọi onExport; có đường dẫn thì hiện t('metrics.exported', { path }).
 * - Dòng ghi chú t('metrics.note').
 */
export function MetricsPanel(props: MetricsPanelProps) {
  void props
  return null
}
