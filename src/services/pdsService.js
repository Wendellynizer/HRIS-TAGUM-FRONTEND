import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.PDS.LIST, { params })
  },
  get(id) {
    return api.get(`${BASEURL.PDS.SHOW}/${id}}`)
  },
  create(payload) {
    return api.post(BASEURL.PDS.CREATE, payload)
  },
  update(id, payload) {
    return api.post(`${BASEURL.PDS.UPDATE}/${id}`, payload)
  },
  delete(id) {
    return api.post(`${BASEURL.PDS.DELETE}/${id}/delete`)
  },
}
