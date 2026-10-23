import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.NOTIFICATIONS, { params })
  },
  preview(params = {}) {
    return api.get(BASEURL.NOTIFICATIONS_PREVIEW, { params })
  },
  markAsRead(id) {
    return api.post(BASEURL.NOTIFICATION_READ(id))
  },
  markAllAsRead() {
    return api.post(BASEURL.NOTIFICATION_READ_ALL)
  },
  remove(id) {
    return api.post(BASEURL.NOTIFICATION_DELETE(id))
  },
}
