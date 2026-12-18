import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../test-api'
import { TabArea } from './TabArea'

let resize: () => void = () => undefined
const disconnect = vi.fn()

beforeEach(() => {
  window.api = createMockApi()
  disconnect.mockClear()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: () => void) {
        resize = cb
      }
      observe() {}
      disconnect = disconnect
    },
  )
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 260.4,
    top: 88.6,
    width: 1019.5,
    height: 711,
  } as DOMRect)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('TabArea', () => {
  it('reports its rounded position to main', () => {
    render(<TabArea hidden={false} />)
    expect(screen.getByTestId('tab-area')).toBeTruthy()
    expect(window.api.setTabArea).toHaveBeenLastCalledWith({
      x: 260,
      y: 89,
      width: 1020,
      height: 711,
    })
  })

  it('reports again when resized', () => {
    render(<TabArea hidden={false} />)
    vi.mocked(window.api.setTabArea).mockClear()
    resize()
    expect(window.api.setTabArea).toHaveBeenCalledTimes(1)
  })

  it('hides the page while hidden and on unmount', () => {
    const { rerender, unmount } = render(<TabArea hidden={false} />)
    rerender(<TabArea hidden={true} />)
    expect(window.api.setTabArea).toHaveBeenLastCalledWith(null)
    rerender(<TabArea hidden={false} />)
    unmount()
    expect(window.api.setTabArea).toHaveBeenLastCalledWith(null)
    expect(disconnect).toHaveBeenCalled()
  })
})
