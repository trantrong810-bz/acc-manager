import type { AccApi } from '../../shared/ipc-contract'

declare global {
  interface Window {
    api: AccApi
  }
}

export {}
