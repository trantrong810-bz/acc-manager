import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it, vi } from 'vitest'
import type { TabState } from '../../../shared/types'
import { initI18n } from '../i18n'
import { AddressBar } from './AddressBar'

const base: TabState = {
  id: 1,
  url: 'https://www.facebook.com/',
  title: 'Facebook',
  status: 'running' as const,
  loading: false,
  canGoBack: true,
  canGoForward: false,
}

async function setup(tab: TabState = base) {
  const i18n = await initI18n()
  const handlers = { onBack: vi.fn(), onForward: vi.fn(), onReload: vi.fn(), onNavigate: vi.fn() }
  const view = render(
    <I18nextProvider i18n={i18n}>
      <AddressBar tab={tab} {...handlers} />
    </I18nextProvider>,
  )
  const rerender = (next: TabState) =>
    view.rerender(
      <I18nextProvider i18n={i18n}>
        <AddressBar tab={next} {...handlers} />
      </I18nextProvider>,
    )
  return { ...handlers, rerender, user: userEvent.setup() }
}

describe('AddressBar', () => {
  it('shows the page URL and enables buttons from history state', async () => {
    await setup()
    expect(screen.getByLabelText<HTMLInputElement>('Địa chỉ trang').value).toBe(
      'https://www.facebook.com/',
    )
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Lùi' }).disabled).toBe(false)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Tiến' }).disabled).toBe(true)
  })

  it('calls back, forward and reload', async () => {
    const { onBack, onReload, user } = await setup({ ...base, canGoForward: true })
    await user.click(screen.getByRole('button', { name: 'Lùi' }))
    await user.click(screen.getByRole('button', { name: 'Tải lại' }))
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(onReload).toHaveBeenCalledTimes(1)
  })

  it('navigates to the typed address on Enter', async () => {
    const { onNavigate, user } = await setup()
    const input = screen.getByLabelText('Địa chỉ trang')
    await user.clear(input)
    await user.type(input, '  muse.ai  {Enter}')
    expect(onNavigate).toHaveBeenCalledWith('muse.ai')
  })

  it('does not navigate to an empty address', async () => {
    const { onNavigate, user } = await setup()
    const input = screen.getByLabelText('Địa chỉ trang')
    await user.clear(input)
    await user.type(input, '{Enter}')
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('follows the page URL when it changes', async () => {
    const { rerender } = await setup()
    rerender({ ...base, url: 'https://www.facebook.com/messages' })
    expect(screen.getByLabelText<HTMLInputElement>('Địa chỉ trang').value).toBe(
      'https://www.facebook.com/messages',
    )
  })
})
