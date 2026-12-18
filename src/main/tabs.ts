// Quản lý tab: mỗi tài khoản một WebContentsView với partition riêng.
// Phần bảo mật (secureWebContents: popup, điều hướng) CHỈ CLAUDE sửa.
import type { WebContents } from 'electron'
import { NotFoundError } from '../shared/ipc-contract'
import type { Rect, TabState, TabsSnapshot } from '../shared/types'
import { isWebUrl, partitionFor } from './partitions'
import { createPopupWindowOptions } from './window-options'

/** Phần của WebContentsView mà TabManager dùng (để test được bằng đối tượng giả). */
export interface TabView {
  webContents: WebContents
  setBounds(rect: Rect): void
  setVisible(visible: boolean): void
}

export interface TabHost {
  addView(view: TabView): void
  removeView(view: TabView): void
  /** Gửi ảnh chụp trạng thái tab cho giao diện. */
  publish(snapshot: TabsSnapshot): void
}

export interface TabManagerDeps {
  host: TabHost
  /** Tạo view với createTabWebPreferences(partition) và đã cài quyền/UA cho session. */
  createView(partition: string): TabView
  /** uid và trang chủ của tài khoản chưa xóa; null nếu không có. */
  resolveAccount(accountId: number): { uid: string; homeUrl: string } | null
}

/**
 * Khóa một webContents của trang tài khoản: popup chỉ http(s) và mở trong cùng partition
 * (áp dụng lại cho popup con), không điều hướng ra scheme khác, không gắn webview.
 */
export function secureWebContents(wc: WebContents, partition: string): void {
  wc.setWindowOpenHandler(({ url }) =>
    isWebUrl(url)
      ? { action: 'allow', overrideBrowserWindowOptions: createPopupWindowOptions(partition) }
      : { action: 'deny' },
  )
  wc.on('did-create-window', (child) => secureWebContents(child.webContents, partition))
  const blockNonWeb = (event: { preventDefault(): void }, url: string): void => {
    if (!isWebUrl(url)) event.preventDefault()
  }
  wc.on('will-navigate', blockNonWeb)
  wc.on('will-redirect', blockNonWeb)
  wc.on('will-frame-navigate', (event) => {
    if (!isWebUrl(event.url)) event.preventDefault()
  })
  wc.on('will-attach-webview', (event) => event.preventDefault())
}

const STATE_EVENTS = [
  'did-start-loading',
  'did-stop-loading',
  'did-navigate',
  'did-navigate-in-page',
  'page-title-updated',
] as const

export class TabHiddenError extends Error {
  override name = 'TabHiddenError'
}

export class TabManager {
  private readonly tabs = new Map<number, TabView>()
  private activeId: number | null = null
  private area: Rect | null = null
  /** Kích thước gần nhất của vùng trang; tab ẩn vẫn giữ cỡ này để MCP chụp ảnh được. */
  private lastArea: Rect = { x: 0, y: 0, width: 1280, height: 800 }

  constructor(private readonly deps: TabManagerDeps) {}

  snapshot(): TabsSnapshot {
    return {
      tabs: [...this.tabs].map(([id, view]) => tabState(id, view.webContents)),
      activeId: this.activeId,
    }
  }

  /** Tab đang mở theo thứ tự, kèm pid tiến trình trang (null nếu chưa có). */
  processes(): { accountId: number; pid: number | null }[] {
    return [...this.tabs].map(([accountId, view]) => {
      const pid = view.webContents.getOSProcessId()
      return { accountId, pid: pid > 0 ? pid : null }
    })
  }

  has(accountId: number): boolean {
    return this.tabs.has(accountId)
  }

  open(accountId: number): void {
    if (!this.tabs.has(accountId)) {
      const account = this.deps.resolveAccount(accountId)
      if (!account) throw new NotFoundError(`account ${accountId} not found`)
      const partition = partitionFor(account.uid)
      const view = this.deps.createView(partition)
      secureWebContents(view.webContents, partition)
      for (const name of STATE_EVENTS) {
        view.webContents.on(name as 'did-start-loading', () => this.publish())
      }
      view.setVisible(false)
      this.deps.host.addView(view)
      this.tabs.set(accountId, view)
      view.webContents.loadURL(account.homeUrl).catch(() => undefined)
    }
    this.activate(accountId)
  }

  activate(accountId: number): void {
    this.get(accountId)
    this.activeId = accountId
    this.layout()
    this.publish()
  }

  close(accountId: number): void {
    const view = this.tabs.get(accountId)
    if (!view) return
    this.tabs.delete(accountId)
    this.deps.host.removeView(view)
    // Ghi cookie xuống đĩa ngay để mở lại (hoặc tắt app) vẫn còn đăng nhập.
    view.webContents.session.cookies.flushStore().catch(() => undefined)
    view.webContents.close()
    if (this.activeId === accountId) this.activeId = [...this.tabs.keys()].at(-1) ?? null
    this.layout()
    this.publish()
  }

  closeMany(accountIds: number[]): void {
    for (const id of accountIds) this.close(id)
  }

  closeAll(): void {
    this.closeMany([...this.tabs.keys()])
  }

  navigate(accountId: number, url: string): void {
    if (!isWebUrl(url)) throw new Error('only http and https URLs can be opened')
    this.get(accountId)
      .webContents.loadURL(url)
      .catch(() => undefined)
  }

  goBack(accountId: number): void {
    const history = this.get(accountId).webContents.navigationHistory
    if (history.canGoBack()) history.goBack()
  }

  goForward(accountId: number): void {
    const history = this.get(accountId).webContents.navigationHistory
    if (history.canGoForward()) history.goForward()
  }

  reload(accountId: number): void {
    this.get(accountId).webContents.reload()
  }

  setArea(rect: Rect | null): void {
    this.area = rect
    if (rect && rect.width > 0 && rect.height > 0) this.lastArea = rect
    this.layout()
  }

  /** webContents của tab đang mở (để MCP đọc chữ/chụp ảnh). Ném NotFoundError nếu chưa mở. */
  webContentsOf(accountId: number): WebContents {
    return this.get(accountId).webContents
  }

  /**
   * Chụp ảnh tab cho MCP. Chỉ chụp được tab đang hiện trên màn hình: trên Windows, chụp trang
   * đang ẩn trả ảnh rỗng hoặc treo, nên báo lỗi rõ thay vì thử.
   */
  async capture<T>(accountId: number, shoot: (wc: WebContents) => Promise<T>): Promise<T> {
    const view = this.get(accountId)
    const area = this.area
    const shown = area !== null && area.width > 0 && area.height > 0 && accountId === this.activeId
    if (!shown) {
      throw new TabHiddenError(
        `tab ${accountId} is not on screen: call switch_tab, and the user must be on the tab screen`,
      )
    }
    return shoot(view.webContents)
  }

  private get(accountId: number): TabView {
    const view = this.tabs.get(accountId)
    if (!view) throw new NotFoundError(`tab ${accountId} is not open`)
    return view
  }

  /** Chỉ tab đang chọn hiện, đúng vùng giao diện báo; vùng null/rỗng thì ẩn hết. */
  private layout(): void {
    const area = this.area
    const visible = area !== null && area.width > 0 && area.height > 0
    for (const [id, view] of this.tabs) {
      if (visible && id === this.activeId) {
        view.setBounds(area)
        view.setVisible(true)
      } else {
        view.setBounds(this.lastArea)
        view.setVisible(false)
      }
    }
  }

  private publish(): void {
    this.deps.host.publish(this.snapshot())
  }
}

function tabState(id: number, wc: WebContents): TabState {
  return {
    id,
    url: wc.getURL(),
    title: wc.getTitle(),
    loading: wc.isLoading(),
    canGoBack: wc.navigationHistory.canGoBack(),
    canGoForward: wc.navigationHistory.canGoForward(),
  }
}
