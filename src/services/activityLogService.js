import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.ACTIVITY_LOGS, { params })
  },
  get(id) {
    return api.get(BASEURL.ACTIVITY_LOG(id))
  },
}
