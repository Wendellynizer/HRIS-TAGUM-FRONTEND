import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  get(params = {}) {
    return api.get(BASEURL.DASHBOARD, { params })
  },
}
