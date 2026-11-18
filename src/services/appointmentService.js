import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.APPOINTMENTS, { params })
  },
  show(plantCodeId, params = {}) {
    return api.get(`${BASEURL.APPOINTMENTS}/${plantCodeId}`, { params })
  },
  create(payload) {
    return api.post(BASEURL.APPOINTMENTS, payload)
  },
  getSections(params = {}) {
    return api.get(BASEURL.LOOKUPS_SECTIONS, { params })
  },
}
