import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list() {
    return api.get(BASEURL.PDS)
  },
}
