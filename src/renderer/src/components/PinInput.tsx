import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

export const PIN_LENGTH = 6

export interface PinInputProps {
  /** Chuỗi 0–6 chữ số. */
  value: string
  onChange: (value: string) => void
  /** Gọi khi đủ 6 số (gõ ô cuối hoặc dán). */
  onComplete?: (value: string) => void
  /** Nhãn cho trình đọc màn hình, ví dụ "Mã PIN". */
  label: string
  id?: string
  autoFocus?: boolean
  disabled?: boolean
  invalid?: boolean
  /** id của dòng lỗi/gợi ý mô tả ô. */
  describedBy?: string
}

/**
 * Ô nhập mã PIN 6 số dùng chung (đặt, nhập, đổi PIN): 6 ô một chữ số, che số đã gõ.
 * Gõ số thì sang ô kế, Backspace ở ô trống thì về ô trước, dán chuỗi 6 số thì điền hết.
 */
export function PinInput({
  value,
  onChange,
  onComplete,
  label,
  id = 'pin',
  autoFocus,
  disabled,
  invalid,
  describedBy,
}: PinInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const digits = Array.from({ length: PIN_LENGTH }, (_, i) => value[i] ?? '')

  function focusBox(index: number) {
    refs.current[Math.max(0, Math.min(PIN_LENGTH - 1, index))]?.focus()
  }

  function handleInput(index: number, raw: string) {
    let typed = raw.replace(/\D/g, '')
    if (typed === '') return
    const current = digits[index] ?? ''
    if (typed.length === 2 && current !== '') {
      // Gõ đè lên ô đã có số: lấy số mới gõ.
      typed = typed.startsWith(current) ? typed.slice(1) : typed.slice(0, 1)
    } else if (typed.length > 1) {
      fill(typed)
      return
    }
    const start = Math.min(index, value.length)
    const next = (value.slice(0, start) + typed + value.slice(start + 1)).slice(0, PIN_LENGTH)
    onChange(next)
    if (next.length === PIN_LENGTH) onComplete?.(next)
    else focusBox(start + 1)
  }

  function fill(text: string) {
    const next = text.replace(/\D/g, '').slice(0, PIN_LENGTH)
    if (next === '') return
    onChange(next)
    focusBox(next.length === PIN_LENGTH ? PIN_LENGTH - 1 : next.length)
    if (next.length === PIN_LENGTH) onComplete?.(next)
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace') {
      event.preventDefault()
      if (digits[index] !== '') {
        onChange(value.slice(0, index) + value.slice(index + 1))
        return
      }
      if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index))
        focusBox(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusBox(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusBox(index + 1)
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault()
    fill(event.clipboardData.getData('text'))
  }

  return (
    <div className="pin-input" role="group" aria-label={label} id={id}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el
          }}
          id={`${id}-${index + 1}`}
          className="pin-box"
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label={`${label} ${index + 1}/${PIN_LENGTH}`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          autoFocus={autoFocus && index === 0}
          disabled={disabled}
          value={digit}
          onChange={(event) => handleInput(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
        />
      ))}
    </div>
  )
}
