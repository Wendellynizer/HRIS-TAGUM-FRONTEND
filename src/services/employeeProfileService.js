import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.EMPLOYEE_PROFILE, { params })
  },
  get(id) {
    return api.get(`${BASEURL.EMPLOYEE_PROFILE}/${id}`)
  },
  listDocuments(id) {
    return api.get(`${BASEURL.EMPLOYEE_PROFILE}/${id}/documents`)
  },
  uploadDocuments(id, payload) {
    return api.post(`${BASEURL.EMPLOYEE_PROFILE}/${id}/documents`, payload)
  },
  renameDocument(id, documentId, payload) {
    return api.patch(`${BASEURL.EMPLOYEE_PROFILE}/${id}/documents/${documentId}`, payload)
  },
  deleteDocument(id, documentId) {
    return api.delete(`${BASEURL.EMPLOYEE_PROFILE}/${id}/documents/${documentId}`)
  },
  update(id, payload) {
    return api.post(`${BASEURL.EMPLOYEE_PROFILE}/${id}`, payload)
  },
  addRemark(employeeProfileId, payload) {
    return api.post(`${BASEURL.EMPLOYEE_PROFILE}/${employeeProfileId}/remarks`, payload)
  },
  updateRemark(remarkId, payload) {
    return api.post(`${BASEURL.EMPLOYEE_PROFILE}/remarks/${remarkId}`, payload)
  },
  deleteRemark(remarkId) {
    return api.post(`${BASEURL.EMPLOYEE_PROFILE}/remarks/${remarkId}/delete`)
  },
}
