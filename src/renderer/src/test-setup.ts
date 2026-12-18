import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom chưa có showModal/close cho <dialog>.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.open = false
  }
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})
