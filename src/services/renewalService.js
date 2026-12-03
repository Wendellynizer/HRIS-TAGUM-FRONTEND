import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.RENEWALS, { params })
  },
  overview(params = {}) {
    return api.get(BASEURL.RENEWALS_OVERVIEW, { params })
  },
  renew(payload) {
    return api.post(BASEURL.RENEWALS_RENEW, payload)
  },
}
