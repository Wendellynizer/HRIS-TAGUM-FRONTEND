import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

let inFlightPreview = null
let inFlightPreviewKey = null

export default {
  list(params = {}) {
    return api.get(BASEURL.NOTIFICATIONS, { params })
  },
  preview(params = {}) {
    const key = JSON.stringify(params || {})
    if (inFlightPreview && inFlightPreviewKey === key) {
      return inFlightPreview
    }

    inFlightPreviewKey = key
    inFlightPreview = api.get(BASEURL.NOTIFICATIONS_PREVIEW, { params }).finally(() => {
      inFlightPreview = null
      inFlightPreviewKey = null
    })

    return inFlightPreview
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
