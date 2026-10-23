import { defineStore } from 'pinia'
import notificationService from '@/services/notificationService'
import { useAuthStore } from '@/stores/authStore'

export const useRequestCountsStore = defineStore('requestCounts', {
  state: () => ({
    servicePending: 0,
    pdsPending: 0,
    loading: false,
    loaded: false,
  }),

  getters: {
    totalPending: (state) => state.servicePending + state.pdsPending,
  },

  actions: {
    async fetchCounts({ force = false } = {}) {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) return
      if (this.loading || (this.loaded && !force)) return

      const canService = authStore.isSuperadmin || authStore.can('servicerecords', 'view')
      const canPds = authStore.isSuperadmin || authStore.can('employeesPDS', 'view')

      if (!canService && !canPds) {
        this.servicePending = 0
        this.pdsPending = 0
        this.loaded = true
        return
      }

      this.loading = true
      try {
        const response = await notificationService.preview()
        const counts = response?.data?.data || {}

        this.servicePending = canService
          ? Number(counts.pending_service_record_change_count) || 0
          : 0
        this.pdsPending = canPds ? Number(counts.pending_pds_update_count) || 0 : 0
        this.loaded = true
      } catch (error) {
        console.error('Failed to fetch pending request counts:', error)
      } finally {
        this.loading = false
      }
    },

    reset() {
      this.servicePending = 0
      this.pdsPending = 0
      this.loaded = false
    },
  },
})
