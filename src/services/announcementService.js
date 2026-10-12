import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.ANNOUNCEMENTS, { params })
  },
  create(payload) {
    return api.post(BASEURL.ANNOUNCEMENTS, payload)
  },
  update(id, payload) {
    return api.post(`${BASEURL.ANNOUNCEMENTS}/${id}`, payload)
  },
  delete(id) {
    return api.post(`${BASEURL.ANNOUNCEMENTS}/${id}/delete`)
  },
}
