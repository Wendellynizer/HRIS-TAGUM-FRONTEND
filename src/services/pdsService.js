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

  listEmployeesWithPendingUpdates(params = {}) {
    return api.get(BASEURL.PDS_UPDATE_REQUESTS_EMPLOYEES, { params })
  },

  listUpdateRequestHistory(params = {}) {
    return api.get(BASEURL.PDS_UPDATE_REQUESTS_HISTORY, { params })
  },

  listUpdatedEmployeesHistory(params = {}) {
    return api.get(BASEURL.PDS_UPDATE_REQUESTS_HISTORY_EMPLOYEES, { params })
  },

  getEmployeeUpdateHistory(controlNo, params = {}) {
    return api.get(BASEURL.PDS_UPDATE_REQUESTS_EMPLOYEE_HISTORY(controlNo), { params })
  },

  listUpdateRequests(employee, params = {}) {
    return api.get(BASEURL.PDS_UPDATE_REQUESTS(employee), { params })
  },

  acceptUpdateRequest(section, id) {
    return api.post(BASEURL.PDS_UPDATE_REQUEST_APPROVE(section, id))
  },

  denyUpdateRequest(section, id, remarks = '') {
    return api.post(BASEURL.PDS_UPDATE_REQUEST_REJECT(section, id), { remarks })
  },

  // children
  createChild(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/children`, payload)
  },

  updateChildren(childId, payload) {
    return api.post(`${BASEURL.PDS}/${childId}/children/update`, payload)
  },

  deleteChildren(childId) {
    return api.post(`${BASEURL.PDS}/${childId}/children/delete`)
  },

  // education
  createEducation(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/education`, payload)
  },

  updateEducation(educationId, payload) {
    return api.post(`${BASEURL.PDS}/${educationId}/education/update`, payload)
  },

  deleteEducation(educationId) {
    return api.post(`${BASEURL.PDS}/${educationId}/education/delete`)
  },

  // civil service
  createCivilService(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/civil-service`, payload)
  },

  updateCivilService(civilServiceId, payload) {
    return api.post(`${BASEURL.PDS}/${civilServiceId}/civil-service/update`, payload)
  },

  deleteCivilService(civilServiceId) {
    return api.post(`${BASEURL.PDS}/${civilServiceId}/civil-service/delete`)
  },

  // work experience
  createWorkExperience(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/work-experience`, payload)
  },

  updateWorkExperience(workExpId, payload) {
    return api.post(`${BASEURL.PDS}/${workExpId}/work-experience/update`, payload)
  },

  deleteWorkExperience(workExpId) {
    return api.post(`${BASEURL.PDS}/${workExpId}/work-experience/delete`)
  },

  // ngo / voluntary
  createNgo(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/ngo`, payload)
  },

  updateNgo(ngoId, payload) {
    return api.post(`${BASEURL.PDS}/${ngoId}/ngo/update`, payload)
  },

  deleteNgo(ngoId) {
    return api.post(`${BASEURL.PDS}/${ngoId}/ngo/delete`)
  },

  // training
  createTraining(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/training`, payload)
  },

  updateTraining(trainingId, payload) {
    return api.post(`${BASEURL.PDS}/${trainingId}/training/update`, payload)
  },

  deleteTraining(trainingId) {
    return api.post(`${BASEURL.PDS}/${trainingId}/training/delete`)
  },

  // skills
  createSkill(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/skills`, payload)
  },

  updateSkill(skillId, payload) {
    return api.post(`${BASEURL.PDS}/${skillId}/skills/update`, payload)
  },

  deleteSkill(skillId) {
    return api.post(`${BASEURL.PDS}/${skillId}/skills/delete`)
  },

  // nonacademic
  createNonAcademic(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/non-academic`, payload)
  },

  updateNonAcademic(nonAcademicId, payload) {
    return api.post(`${BASEURL.PDS}/${nonAcademicId}/non-academic/update`, payload)
  },

  deleteNonAcademic(nonAcademicId) {
    return api.post(`${BASEURL.PDS}/${nonAcademicId}/non-academic/delete`)
  },

  // organization
  createOrganization(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/organization`, payload)
  },

  updateOrganization(organizationId, payload) {
    return api.post(`${BASEURL.PDS}/${organizationId}/organization/update`, payload)
  },

  deleteOrganization(organizationId) {
    return api.post(`${BASEURL.PDS}/${organizationId}/organization/delete`)
  },

  // references
  createReference(id, payload) {
    return api.post(`${BASEURL.PDS}/${id}/reference`, payload)
  },

  updateReference(referenceId, payload) {
    return api.post(`${BASEURL.PDS}/${referenceId}/reference/update`, payload)
  },

  deleteReference(referenceId) {
    return api.post(`${BASEURL.PDS}/${referenceId}/reference/delete`)
  },
}
