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
  uploadPhoto(id, formData) {
    return api.post(`${BASEURL.PDS}/${id}/upload-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  uploadImage(id, payload) {
    return this.uploadPhoto(id, payload)
  },
}
