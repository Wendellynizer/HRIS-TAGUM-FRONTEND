import { api } from '@/boot/api'

const BASE = '/libraries'

/**
 * Library (master data) endpoints.
 * Note: update/delete use POST routes on the backend, e.g.
 *   - update: POST /libraries/{resource}/{id}
 *   - delete: POST /libraries/{resource}/{id}/delete
 */
export default {
  // Eligibility
  getEligibilities(params) {
    return api.get(`${BASE}/eligibilities`, { params })
  },
  createEligibility(payload) {
    return api.post(`${BASE}/eligibilities`, payload)
  },
  updateEligibility(id, payload) {
    return api.post(`${BASE}/eligibilities/${id}`, payload)
  },
  deleteEligibility(id) {
    return api.post(`${BASE}/eligibilities/${id}/delete`)
  },

  // Office
  getOffices(params) {
    return api.get(`${BASE}/offices`, { params })
  },
  createOffice(payload) {
    return api.post(`${BASE}/offices`, payload)
  },
  updateOffice(id, payload) {
    return api.post(`${BASE}/offices/${id}`, payload)
  },
  deleteOffice(id) {
    return api.post(`${BASE}/offices/${id}/delete`)
  },

  // Division
  getDivisions(params) {
    return api.get(`${BASE}/divisions`, { params })
  },
  createDivision(payload) {
    return api.post(`${BASE}/divisions`, payload)
  },
  updateDivision(id, payload) {
    return api.post(`${BASE}/divisions/${id}`, payload)
  },
  deleteDivision(id) {
    return api.post(`${BASE}/divisions/${id}/delete`)
  },

  // Section
  getSections(params) {
    return api.get(`${BASE}/sections`, { params })
  },
  createSection(payload) {
    return api.post(`${BASE}/sections`, payload)
  },
  updateSection(id, payload) {
    return api.post(`${BASE}/sections/${id}`, payload)
  },
  deleteSection(id) {
    return api.post(`${BASE}/sections/${id}/delete`)
  },

  // Unit
  getUnits(params) {
    return api.get(`${BASE}/units`, { params })
  },
  createUnit(payload) {
    return api.post(`${BASE}/units`, payload)
  },
  updateUnit(id, payload) {
    return api.post(`${BASE}/units/${id}`, payload)
  },
  deleteUnit(id) {
    return api.post(`${BASE}/units/${id}/delete`)
  },

  // Employee Status
  getEmployeeStatuses(params) {
    return api.get(`${BASE}/employee-statuses`, { params })
  },
  createEmployeeStatus(payload) {
    return api.post(`${BASE}/employee-statuses`, payload)
  },
  updateEmployeeStatus(id, payload) {
    return api.post(`${BASE}/employee-statuses/${id}`, payload)
  },
  deleteEmployeeStatus(id) {
    return api.post(`${BASE}/employee-statuses/${id}/delete`)
  },

  // Salaries
  getSalaries(params) {
    return api.get(BASE + '/salaries', { params })
  },
  createSalary(payload) {
    return api.post(BASE + '/salaries', payload)
  },
  updateSalary(id, payload) {
    return api.post(BASE + '/salaries/' + id, payload)
  },
  deleteSalary(id) {
    return api.post(BASE + '/salaries/' + id + '/delete')
  },

  // Salary Schedule
  getSalarySchedules(params) {
    return api.get(`${BASE}/salary-schedules`, { params })
  },
  getSalarySchedule(employeeStatus, grade, params) {
    return api.get(
      `${BASE}/salary-schedules/${encodeURIComponent(employeeStatus)}/${encodeURIComponent(grade)}`,
      { params },
    )
  },
  createSalarySchedule(payload) {
    return api.post(`${BASE}/salary-schedules`, payload)
  },
  updateSalarySchedule(payload) {
    return api.post(`${BASE}/salary-schedules/update`, payload)
  },
  deleteSalarySchedule(payload) {
    return api.post(`${BASE}/salary-schedules/delete`, payload)
  },

  // Signatories
  getMayor() {
    return api.get(`${BASE}/signatory-mayor`)
  },
  saveMayor(payload) {
    return api.post(`${BASE}/signatory-mayors`, payload)
  },
  getViceMayor() {
    return api.get(`${BASE}/signatory-vice-mayor`)
  },
  saveViceMayor(payload) {
    return api.post(`${BASE}/signatory-vice-mayor`, payload)
  },
  getBudget() {
    return api.get(`${BASE}/signatory-budget`)
  },
  saveBudget(payload) {
    return api.post(`${BASE}/signatory-budget`, payload)
  },
  getAccountant() {
    return api.get(`${BASE}/signatory-accountant`)
  },
  saveAccountant(payload) {
    return api.post(`${BASE}/signatory-accountant`, payload)
  },
  getAppointment() {
    return api.get(`${BASE}/signatory-appointment`)
  },
  saveAppointment(payload) {
    return api.post(`${BASE}/signatory-appointment`, payload)
  },
}
