import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.APPOINTMENTS, { params })
  },
  show(plantCodeId, params = {}) {
    return api.get(BASEURL.APPOINTMENT(plantCodeId), { params })
  },
  create(payload) {
    return api.post(BASEURL.APPOINTMENTS, payload)
  },
  update(plantCodeId, payload) {
    return api.post(BASEURL.APPOINTMENT(plantCodeId), payload)
  },
  destroy(plantCodeId, payload) {
    return api.post(BASEURL.APPOINTMENT_DELETE(plantCodeId), payload)
  },
  getSections(params = {}) {
    return api.get(BASEURL.LOOKUPS_SECTIONS, { params })
  },
}
