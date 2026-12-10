import { defineStore } from 'pinia'
import activityLogService from '@/services/activityLogService'

export const useActivityLogsStore = defineStore('activityLogs', {
  state: () => ({
    logs: [],
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: 10,
      total: 0,
    },
    loading: false,
    error: null,
  }),

  actions: {
    // GET /activity-logs  -> paginated, filterable list of activity logs.
    // Params: page, per_page, search, log_name, event, causer_id, date_from, date_to.
    async fetchLogs(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await activityLogService.list(params)
        const payload = response.data || {}

        this.logs = Array.isArray(payload.data) ? payload.data : []
        this.meta = {
          current_page: Number(payload.meta?.current_page) || 1,
          last_page: Math.max(1, Number(payload.meta?.last_page) || 1),
          per_page: Number(payload.meta?.per_page) || Number(params.per_page ?? params.perPage) || 10,
          total: Number(payload.meta?.total) || 0,
        }

        return this.logs
      } catch (error) {
        this.error =
          error.response?.data?.message || error.message || 'Unable to load activity logs.'
        this.logs = []
        console.error('Failed to fetch activity logs:', error)
        return []
      } finally {
        this.loading = false
      }
    },
  },
})
