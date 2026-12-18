import { useLayoutEffect, useRef } from 'react'
import type { Rect } from '../../../shared/types'

export interface TabAreaProps {
  /** true khi đang mở hộp thoại: trang web phải ẩn để không che hộp thoại. */
  hidden: boolean
}

function readRect(el: HTMLElement): Rect {
  const rect = el.getBoundingClientRect()
  return {
    x: Math.round(rect.left),
    y: Math.round(rect.top),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  }
}

/**
 * Ô trống `<div className="tab-area" data-testid="tab-area">` chiếm phần còn lại của vùng chính.
 * Báo vị trí cho main qua `window.api.setTabArea(rect)` (rect = getBoundingClientRect() làm tròn:
 * x=left, y=top, width, height) lúc mount và mỗi khi ResizeObserver báo đổi kích thước;
 * hidden=true → setTabArea(null); unmount → setTabArea(null).
 */
export function TabArea({ hidden }: TabAreaProps) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return

    if (hidden) {
      void window.api.setTabArea(null)
      return
    }

    const report = () => {
      void window.api.setTabArea(readRect(el))
    }

    report()
    const observer = new ResizeObserver(report)
    observer.observe(el)

    return () => {
      observer.disconnect()
      void window.api.setTabArea(null)
    }
  }, [hidden])

  return <div ref={ref} className="tab-area" data-testid="tab-area" />
}
