import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  list(params = {}) {
    return api.get(BASEURL.EMPLOYEE_PROFILE, { params })
  },
  get(id) {
    return api.get(`${BASEURL.EMPLOYEE_PROFILE}/${id}`)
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
