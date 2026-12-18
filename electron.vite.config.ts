import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

export default defineConfig({
  // Gói mọi thư viện vào out/main để bộ cài không phải chép node_modules (giảm kích cỡ).
  main: { build: { externalizeDeps: false } },
  preload: {
    build: {
      rollupOptions: {
        // Preload chạy trong sandbox nên phải là CommonJS (sandbox không nạp được ESM).
        output: { format: 'cjs', entryFileNames: '[name].cjs' },
      },
    },
  },
  renderer: {
    root: 'src/renderer',
    plugins: [react()],
  },
})
