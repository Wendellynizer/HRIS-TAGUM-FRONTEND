import { defineStore } from 'pinia'
import notificationService from '@/services/notificationService'
import { useAuthStore } from '@/stores/authStore'
import { normalizeNotification } from '@/utils/notificationHelpers'

export const useNotificationStore = defineStore('notifications', {
  state: () => ({
    recent: [],
    unreadCount: 0,
    loading: false,
    loaded: false,
  }),

  actions: {
    async fetchRecent({ limit = 8, force = false } = {}) {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) return

      if (this.loading || (this.loaded && !force)) return

      this.loading = true
      try {
        const response = await notificationService.preview()
        const payload = response?.data?.data || {}

        this.recent = Array.isArray(payload.notifications)
          ? payload.notifications
              .slice(0, limit)
              .map((item, index) => normalizeNotification(item, index))
          : []
        this.unreadCount = Number(payload.unread_count) || 0
        this.loaded = true
      } catch (error) {
        this.recent = []
        this.unreadCount = 0
        this.loaded = true
        console.error('Failed to fetch notifications:', error)
      } finally {
        this.loading = false
      }
    },

    async markAsRead(id) {
      const notification = this.recent.find((item) => item.id === id)
      const alreadyRead = notification && notification.readAt

      try {
        await notificationService.markAsRead(id)

        if (notification && !notification.readAt) {
          notification.readAt = new Date().toISOString()
          this.unreadCount = Math.max(0, this.unreadCount - 1)
        }
      } catch (error) {
        if (!alreadyRead) {
          console.error('Failed to mark notification as read:', error)
        }
      }
    },

    async markAllAsRead() {
      try {
        await notificationService.markAllAsRead()

        const now = new Date().toISOString()
        this.recent.forEach((item) => {
          if (!item.readAt) item.readAt = now
        })
        this.unreadCount = 0
      } catch (error) {
        console.error('Failed to mark all notifications as read:', error)
        throw error
      }
    },

    async deleteNotification(id) {
      await notificationService.remove(id)

      const notification = this.recent.find((item) => item.id === id)
      this.recent = this.recent.filter((item) => item.id !== id)
      if (notification && !notification.readAt) {
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
    },

    reset() {
      this.recent = []
      this.unreadCount = 0
      this.loaded = false
    },
  },
})
