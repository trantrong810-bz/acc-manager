# Giai đoạn 1 · Đợt 1: Khung dự án

> **Dành cho agent thực hiện:** dùng `superpowers:subagent-driven-development` (hoặc `superpowers:executing-plans`) và `superpowers:test-driven-development`. Làm lần lượt từng task, mỗi task một commit theo `docs/quy-dinh-git.md` (Conventional Commits, tiếng Anh). Không sửa file ngoài phạm vi task. Không tự ý nâng/hạ phiên bản thư viện so với bảng dưới.

**Mục tiêu:** app Electron mở ra một cửa sổ, giao diện tiếng Việt, đổi được sang tiếng Anh và nhớ lựa chọn; lint, typecheck, test, build chạy được trên máy và trên CI Windows.

**Kiến trúc:** electron-vite với 3 phần `src/main` (Node), `src/preload`, `src/renderer` (React 19 + TS). i18next + react-i18next ở renderer. Vitest: môi trường `node` cho main, `jsdom` cho renderer.

**Lệnh kiểm tra chuẩn (phải xanh trước mỗi commit):**
```
npm run lint && npm run typecheck && npm test && npm run build
```

## Phiên bản (khóa bằng package-lock.json)

| Gói | Phiên bản | Ghi chú |
|---|---|---|
| electron | ^45.8.1 | |
| electron-vite | ^6.0.0 | |
| vite | ^8.4.4 | |
| @vitejs/plugin-react | ^6.3.1 | |
| react, react-dom | ^19.3.1 | |
| @types/react / @types/react-dom | ^19.3.4 / ^19.3.0 | |
| typescript | ~6.0.3 | **Không dùng 7.x**: typescript-eslint 8 chỉ hỗ trợ < 6.1 |
| @types/node | ^22.20.8 | Node 22 LTS (`.nvmrc` = `22`, `engines.node` = `>=22`) |
| i18next / react-i18next | ^27.2.13 / ^18.0.3 | |
| vitest | ^5.1.2 | |
| jsdom | ^31.3.0 | |
| @testing-library/react | ^16.3.3 | thêm `@testing-library/user-event` bản mới nhất |
| eslint / @eslint/js | ^10.17.0 / ^10.0.1 | flat config `eslint.config.mjs` |
| typescript-eslint | ^8.76.0 | dùng `recommendedTypeChecked` |
| eslint-plugin-react-hooks | ^7.1.1 | |
| globals | ^17.15.0 | |
| prettier | ^3.10.3 | `singleQuote: true, semi: false, printWidth: 100` |
| husky / lint-staged | ^9.1.7 / ^17.7.0 | |
| @commitlint/cli + config-conventional | ^21.3.0 | |

Không cài electron-builder ở đợt này (đóng gói là đợt 9).

## Cấu trúc file sau đợt này

```
.github/workflows/ci.yml
.github/pull_request_template.md
.husky/pre-commit, .husky/commit-msg
.nvmrc, .prettierrc.json, .prettierignore
commitlint.config.mjs, eslint.config.mjs
electron.vite.config.ts
package.json, package-lock.json
tsconfig.json, tsconfig.node.json, tsconfig.web.json
vitest.config.ts
src/main/index.ts
src/main/window-options.ts          (CHỈ CLAUDE sửa sau đợt này)
src/main/window-options.test.ts
src/preload/index.ts                (CHỈ CLAUDE sửa sau đợt này)
src/renderer/index.html
src/renderer/src/main.tsx
src/renderer/src/App.tsx
src/renderer/src/App.test.tsx
src/renderer/src/components/LanguageSwitcher.tsx
src/renderer/src/components/LanguageSwitcher.test.tsx
src/renderer/src/i18n/index.ts
src/renderer/src/i18n/i18n.test.ts
src/renderer/src/i18n/vi.json
src/renderer/src/i18n/en.json
src/renderer/src/styles.css
src/renderer/src/test-setup.ts
```

---

## Task 1: package.json, TypeScript, electron-vite, app rỗng mở được

- `package.json`: `"name": "acc-manager"`, `"productName": "AccManager"`, `"version": "0.0.0"`, `"private": true`, `"main": "./out/main/index.js"`, `"type": "module"` (nếu electron-vite 6 yêu cầu khác thì theo tài liệu của nó và ghi lý do vào commit body).
- Scripts:
  ```
  "dev": "electron-vite dev",
  "build": "electron-vite build",
  "start": "electron-vite preview",
  "typecheck": "tsc --noEmit -p tsconfig.node.json && tsc --noEmit -p tsconfig.web.json",
  "lint": "eslint . && prettier --check .",
  "format": "prettier --write .",
  "test": "vitest run",
  "test:watch": "vitest",
  "prepare": "husky"
  ```
- `tsconfig.node.json` (main + preload + config files) và `tsconfig.web.json` (renderer, `jsx: react-jsx`, lib DOM). Cả hai `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `exactOptionalPropertyTypes: false`. `tsconfig.json` chỉ `references` hai file trên.
- `electron.vite.config.ts`: main, preload, renderer (plugin React). Renderer root `src/renderer`.
- `src/renderer/index.html` có `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:">`, `<html lang="vi">`, `<div id="root">`.
- `src/main/index.ts` tạm thời tạo cửa sổ với options cứng (Task 2 sẽ thay bằng `createMainWindowOptions`).
- Kiểm tra: `npm run build` thành công. Commit: `build: scaffold electron-vite app with react and typescript`.

## Task 2: Cửa sổ chính an toàn (test trước)

Viết test trước `src/main/window-options.test.ts` (môi trường `node`, không import `electron`):

```ts
import { describe, expect, it } from 'vitest'
import { createMainWindowOptions } from './window-options'

describe('createMainWindowOptions', () => {
  const opts = createMainWindowOptions('/app/out/preload/index.mjs')

  it('isolates the renderer from Node', () => {
    expect(opts.webPreferences?.contextIsolation).toBe(true)
    expect(opts.webPreferences?.sandbox).toBe(true)
    expect(opts.webPreferences?.nodeIntegration).toBe(false)
    expect(opts.webPreferences?.webviewTag).toBe(false)
  })

  it('uses the given preload script', () => {
    expect(opts.webPreferences?.preload).toBe('/app/out/preload/index.mjs')
  })

  it('opens at a usable default size and stays hidden until ready', () => {
    expect(opts.width).toBe(1280)
    expect(opts.height).toBe(800)
    expect(opts.minWidth).toBe(900)
    expect(opts.minHeight).toBe(600)
    expect(opts.show).toBe(false)
  })
})
```

Rồi viết `src/main/window-options.ts`:

```ts
import type { BrowserWindowConstructorOptions } from 'electron'

export function createMainWindowOptions(preloadPath: string): BrowserWindowConstructorOptions {
  return {
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: 'AccManager',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webviewTag: false,
    },
  }
}
```

`src/main/index.ts` dùng hàm này; `show()` khi `ready-to-show`; `setWindowOpenHandler(() => ({ action: 'deny' }))` cho cửa sổ chính; chặn điều hướng ra ngoài trang app bằng `will-navigate` (`event.preventDefault()` nếu URL khác URL app); thoát app khi đóng hết cửa sổ (trừ macOS); dev dùng `process.env['ELECTRON_RENDERER_URL']`, build dùng `loadFile` tới `../renderer/index.html`.

`src/preload/index.ts`: **chưa expose gì**, chỉ một dòng chú thích: `// API cho renderer sẽ được thêm qua contextBridge ở đợt 2 (chỉ Claude sửa file này).` và `export {}`.

Commit: `feat(main): create main window with secure defaults`.

## Task 3: Vitest và i18n (test trước)

- `vitest.config.ts`: `test.projects` (hoặc cấu hình tương đương của Vitest 5) gồm 2 project: `main` (include `src/main/**/*.test.ts`, environment `node`) và `renderer` (include `src/renderer/**/*.test.{ts,tsx}`, environment `jsdom`, setupFiles `src/renderer/src/test-setup.ts`, plugin React). `test-setup.ts` gọi `cleanup()` của Testing Library sau mỗi test và `localStorage.clear()`.
- Test trước `src/renderer/src/i18n/i18n.test.ts`:
  1. Tập khóa (kể cả khóa lồng nhau) của `vi.json` và `en.json` giống hệt nhau.
  2. Không có giá trị rỗng trong cả hai file.
  3. `initI18n()` khi localStorage trống → `i18n.language === 'vi'`.
  4. `initI18n()` khi `localStorage['acc-manager.language'] = 'en'` → `'en'`.
  5. Giá trị lạ trong localStorage (vd `'fr'`) → `'vi'`.
  6. `setLanguage('en')` đổi ngôn ngữ và ghi `localStorage['acc-manager.language'] = 'en'`.
- `src/renderer/src/i18n/index.ts` xuất: `SUPPORTED_LANGUAGES = ['vi', 'en'] as const`, kiểu `Language`, `LANGUAGE_STORAGE_KEY = 'acc-manager.language'`, `initI18n(): Promise<typeof i18n>` (dùng instance riêng tạo bằng `i18next.createInstance()` để test không dính nhau, `fallbackLng: 'vi'`, `interpolation.escapeValue: false`), `setLanguage(lang: Language)`.
- Nội dung `vi.json` / `en.json` (dùng đúng khóa này):

```json
{
  "app": { "title": "Quản lý tài khoản", "tagline": "Dùng nhiều tài khoản web song song, mỗi tài khoản một phiên riêng." },
  "language": { "label": "Ngôn ngữ", "vi": "Tiếng Việt", "en": "English" },
  "sidebar": { "empty": "Chưa có loại tài khoản nào." },
  "main": { "placeholder": "Chọn một tài khoản ở thanh bên để mở." }
}
```

```json
{
  "app": { "title": "Account Manager", "tagline": "Use many web accounts side by side, each in its own session." },
  "language": { "label": "Language", "vi": "Tiếng Việt", "en": "English" },
  "sidebar": { "empty": "No account types yet." },
  "main": { "placeholder": "Pick an account in the sidebar to open it." }
}
```

Commit: `feat(i18n): add vietnamese and english translations with saved language`.

## Task 4: Giao diện khung + đổi ngôn ngữ (test trước)

- Test trước `LanguageSwitcher.test.tsx`: hiển thị `<select>` có nhãn truy cập được (`getByLabelText('Ngôn ngữ')`), 2 lựa chọn; chọn `en` → nhãn đổi thành `Language` và localStorage lưu `en`.
- Test trước `App.test.tsx`: render `App` (bọc `I18nextProvider` với instance đã init) → thấy tiêu đề `Quản lý tài khoản` (role heading), thấy chữ `Chưa có loại tài khoản nào.` và `Chọn một tài khoản ở thanh bên để mở.`; đổi sang `en` → thấy `Account Manager`.
- `App.tsx`: bố cục 2 cột: `<aside>` thanh bên rộng 260px (tiêu đề app + dòng trống `sidebar.empty`), `<main>` vùng chính (`main.placeholder`), `LanguageSwitcher` ở chân thanh bên. Khi đổi ngôn ngữ thì cập nhật `document.documentElement.lang`.
- `main.tsx`: `await initI18n()` rồi render `<I18nextProvider>`.
- `styles.css`: font hệ thống (`"Segoe UI", system-ui, sans-serif`), nền sáng trung tính, thanh bên màu xám nhạt có viền phải; không dùng thư viện UI.
- Commit: `feat(ui): add app shell with sidebar and language switcher`.

## Task 5: ESLint, Prettier, husky, commitlint

- `eslint.config.mjs` (flat): bỏ qua `out/`, `dist/`, `release/`, `node_modules/`, `coverage/`; `@eslint/js` recommended; `typescript-eslint` `recommendedTypeChecked` với `parserOptions.projectService: true`; `react-hooks` recommended cho renderer; globals node cho main/preload/config, browser cho renderer; tắt luật kiểu-type cho file `*.config.*` nếu gây lỗi.
- `.prettierrc.json` như bảng phiên bản; `.prettierignore` gồm `out`, `dist`, `release`, `coverage`, `package-lock.json`, `docs` (tài liệu tiếng Việt giữ nguyên định dạng tay).
- `commitlint.config.mjs`: `extends: ['@commitlint/config-conventional']`, `scope-enum` mức cảnh báo (1) với `['db','ipc','tabs','partition','ui','i18n','metrics','mcp','main','build','ci','docs','deps','release']`.
- `.husky/pre-commit`: `npx lint-staged`; `.husky/commit-msg`: `npx --no -- commitlint --edit "$1"`.
- `lint-staged` trong package.json: `*.{ts,tsx,mjs}` → `eslint --fix`, `prettier --write`; `*.{json,css,html,yml,md}` (trừ docs) → `prettier --write`.
- Chạy `npm run format` một lần; lệnh kiểm tra chuẩn phải xanh.
- Commit: `build: add eslint, prettier, husky and commitlint`.

## Task 6: CI và mẫu PR

- `.github/workflows/ci.yml`, chạy trên `pull_request` và `push` vào `main`:
  - Job `check` trên `windows-latest`: checkout, setup-node (`node-version-file: .nvmrc`, `cache: npm`), `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
  - Job `secrets` trên `ubuntu-latest`: checkout với `fetch-depth: 0`, chạy `gitleaks/gitleaks-action@v2` (biến `GITHUB_TOKEN`).
  - Dùng action bản chính (`actions/checkout@v5`, `actions/setup-node@v5` hoặc bản mới nhất hiện có); `permissions: contents: read`.
- `.github/pull_request_template.md` với 4 mục tiếng Việt: `## Làm gì`, `## Vì sao`, `## Cách kiểm tra`, `## Ghi chú cho người dùng` (gợi ý: "1–3 câu người dùng nhận thấy gì; ghi Không nếu chỉ là việc nội bộ").
- Commit: `ci: add windows build workflow, secret scan and pr template`.

## Task 7: Tài liệu

- `README.md`: thêm mục "Phát triển" với yêu cầu Node 22, các lệnh `npm ci`, `npm run dev`, lệnh kiểm tra chuẩn.
- **Không** sửa `CLAUDE.md`, `docs/quyet-dinh.md`, `CHANGELOG.md` (Claude cập nhật).
- Commit: `docs: add development commands to readme`.

## Điều kiện xong đợt

- [ ] Lệnh kiểm tra chuẩn xanh.
- [ ] `npm run dev` mở cửa sổ có tiêu đề "Quản lý tài khoản", đổi được sang tiếng Anh, khởi động lại vẫn nhớ tiếng Anh.
- [ ] Không có `.env`, khóa API hay file dữ liệu trong commit nào.
- [ ] 7 commit đúng định dạng Conventional Commits.
