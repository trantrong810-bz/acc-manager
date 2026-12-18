export interface TabAreaProps {
  /** true khi đang mở hộp thoại: trang web phải ẩn để không che hộp thoại. */
  hidden: boolean
}

/**
 * Ô trống `<div className="tab-area" data-testid="tab-area">` chiếm phần còn lại của vùng chính.
 * Báo vị trí cho main qua `window.api.setTabArea(rect)` (rect = getBoundingClientRect() làm tròn:
 * x=left, y=top, width, height) lúc mount và mỗi khi ResizeObserver báo đổi kích thước;
 * hidden=true → setTabArea(null); unmount → setTabArea(null).
 */
export function TabArea(props: TabAreaProps) {
  void props
  return null
}
