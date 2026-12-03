import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(module) {
    return api.get(BASEURL.DRAFTS, { params: { module } })
  },
  create(payload) {
    return api.post(BASEURL.DRAFTS, payload)
  },
  update(id, payload) {
    return api.post(BASEURL.DRAFT(id), payload)
  },
  destroy(id) {
    return api.post(BASEURL.DRAFT_DELETE(id))
  },
}
