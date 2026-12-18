// API an toàn cho giao diện. CHỈ CLAUDE sửa file này.
// Chỉ expose các hàm gọi kênh cố định; không expose ipcRenderer hay bất cứ API Node nào.
import { contextBridge, ipcRenderer } from 'electron'
import { IPC, type AccApi } from '../shared/ipc-contract'

const api: AccApi = {
  listAccountTypes: () => ipcRenderer.invoke(IPC.accountTypesList),
  createAccountType: (input) => ipcRenderer.invoke(IPC.accountTypesCreate, input),
  updateAccountType: (id, patch) => ipcRenderer.invoke(IPC.accountTypesUpdate, id, patch),
  removeAccountType: (id) => ipcRenderer.invoke(IPC.accountTypesRemove, id),
  listAccounts: (typeId) => ipcRenderer.invoke(IPC.accountsList, typeId),
  searchAccounts: (query) => ipcRenderer.invoke(IPC.accountsSearch, query),
  createAccount: (input) => ipcRenderer.invoke(IPC.accountsCreate, input),
  updateAccount: (id, patch) => ipcRenderer.invoke(IPC.accountsUpdate, id, patch),
  removeAccount: (id) => ipcRenderer.invoke(IPC.accountsRemove, id),
}

contextBridge.exposeInMainWorld('api', api)
