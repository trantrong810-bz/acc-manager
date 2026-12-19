/** Phím tắt app bắt từ trang web của tab (before-input-event), xem src/main/index.ts. */
export interface ShortcutInput {
  type: string
  key: string
  control: boolean
  meta: boolean
  alt: boolean
  shift: boolean
}

/** Ctrl+K (Cmd+K trên macOS) lúc nhấn xuống, không kèm Alt/Shift. */
export function isPaletteShortcut(input: ShortcutInput): boolean {
  return (
    input.type === 'keyDown' &&
    input.key.toLowerCase() === 'k' &&
    (input.control || input.meta) &&
    !input.alt &&
    !input.shift
  )
}
