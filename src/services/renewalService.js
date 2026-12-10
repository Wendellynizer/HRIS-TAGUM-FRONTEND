import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}, { signal } = {}) {
    return api.get(BASEURL.RENEWALS, { params, signal })
  },
  expiringCounts() {
    return api.get(BASEURL.RENEWALS_EXPIRING_COUNTS)
  },
  expiringEmployees(status) {
    return api.get(BASEURL.RENEWALS_EXPIRING_EMPLOYEES, { params: { status } })
  },
  renew(payload) {
    return api.post(BASEURL.RENEWALS_RENEW, payload)
  },
}
