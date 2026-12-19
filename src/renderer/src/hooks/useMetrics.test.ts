import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MetricsSample } from '../../../shared/types'
import { createMockApi } from '../test-api'
import { useMetrics } from './useMetrics'

const sample = (tabCount: number): MetricsSample => ({
  time: '2026-12-18T10:00:00.000Z',
  tabCount,
  tabs: [],
  appMemoryKB: 1,
  freeSystemKB: 2,
  totalSystemKB: 3,
  ramCapKB: 4_194_304,
  rotating: false,
})

describe('useMetrics', () => {
  let emit: (s: MetricsSample) => void = () => undefined
  const unsubscribe = vi.fn()

  beforeEach(() => {
    unsubscribe.mockClear()
    window.api = createMockApi({
      getMetrics: vi.fn().mockResolvedValue(sample(1)),
      onMetrics: vi.fn((listener: (s: MetricsSample) => void) => {
        emit = listener
        return unsubscribe
      }),
    })
  })

  it('starts null, then loads the latest sample', async () => {
    const { result } = renderHook(() => useMetrics())
    expect(result.current).toBeNull()
    await waitFor(() => expect(result.current?.tabCount).toBe(1))
  })

  it('follows samples pushed from main', async () => {
    const { result } = renderHook(() => useMetrics())
    await waitFor(() => expect(result.current?.tabCount).toBe(1))
    act(() => emit(sample(4)))
    expect(result.current?.tabCount).toBe(4)
  })

  it('unsubscribes on unmount', () => {
    const { unmount } = renderHook(() => useMetrics())
    unmount()
    expect(unsubscribe).toHaveBeenCalled()
  })
})
