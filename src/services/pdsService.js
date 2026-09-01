import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.PDS, { params })
  },
  get(id) {
    return api.get(`${BASEURL.PDS}/${id}`)
  },
  create(payload) {
    return api.post(BASEURL.PDS, payload)
  },
  update(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}`, payload)
  },
  delete(id) {
    return api.post(`${BASEURL.PDS}/${id}/delete`)
  },
}
