import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nextProvider } from 'react-i18next'
import { describe, expect, it } from 'vitest'
import App from './App'
import { initI18n } from './i18n'

describe('App', () => {
  it('renders the shell in vietnamese by default', async () => {
    const i18n = await initI18n()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    expect(screen.getByRole('heading', { name: 'Quản lý tài khoản' })).toBeTruthy()
    expect(screen.getByText('Chưa có loại tài khoản nào.')).toBeTruthy()
    expect(screen.getByText('Chọn một tài khoản ở thanh bên để mở.')).toBeTruthy()
  })

  it('switches to english', async () => {
    const i18n = await initI18n()
    const user = userEvent.setup()
    render(
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>,
    )
    await user.selectOptions(screen.getByLabelText('Ngôn ngữ'), 'en')
    expect(await screen.findByRole('heading', { name: 'Account Manager' })).toBeTruthy()
  })
})
