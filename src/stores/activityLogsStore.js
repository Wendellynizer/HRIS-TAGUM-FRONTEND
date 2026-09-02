import { defineStore } from 'pinia'
import { useUserStore } from '@/stores/userStore.js'

const STORAGE_KEY = 'hris_activity_logs'
const MAX_LOGS = 200

function readStoredLogs() {
  if (typeof localStorage === 'undefined') return []

  try {
    const parsedLogs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsedLogs) ? parsedLogs : []
  } catch {
    return []
  }
}

function persistLogs(logs) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(0, MAX_LOGS)))
}

export const useActivityLogsStore = defineStore('activityLogs', {
  state: () => ({
    logs: readStoredLogs(),
  }),

  actions: {
    addLog(action, details, user) {
      const userStore = useUserStore()
      const activeUser = user || userStore.fullName || userStore.email || 'System User'
      const nextId =
        this.logs.length > 0 ? Math.max(...this.logs.map((log) => Number(log.id) || 0)) + 1 : 1

      this.logs.unshift({
        id: nextId,
        created_at: new Date().toISOString(),
        user: activeUser,
        action,
        details,
      })

      this.logs = this.logs.slice(0, MAX_LOGS)
      persistLogs(this.logs)
    },

    refreshLogs() {
      this.logs = readStoredLogs()
    },

    clearLogs() {
      this.logs = []
      persistLogs(this.logs)
    },
  },
})
