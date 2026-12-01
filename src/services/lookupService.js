import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'
// import regions from '@/lookups/regions.json'

export default {
  getRegions() {
    // return Promise.resolve({ data: regions })

    return api.get(BASEURL.LOOKUP.REGION)
  },
  getProvinces(params) {
    const query = typeof params === 'string' ? { region_name: params } : params
    return api.get(BASEURL.LOOKUP.PROVINCE, { params: query })
  },
  getMunicipalities(params) {
    const query = typeof params === 'string' ? { province_name: params } : params
    return api.get(BASEURL.LOOKUP.MUNICIPALITY, { params: query })
  },
  getCities(params) {
    return this.getMunicipalities(params)
  },
  getBarangays(params) {
    const query = typeof params === 'string' ? { municipality_name: params } : params
    return api.get(BASEURL.LOOKUP.BARANGAY, { params: query })
  },

  getEducations() {
    return api.get(BASEURL.LOOKUP.EDUCATION)
  },

  getCivilServices() {
    return api.get(BASEURL.LOOKUP.CIVIL_SERVICE)
  },

  getBranches() {
    return api.get(BASEURL.LOOKUP.BRANCH)
  },

  getOffices() {
    return api.get(BASEURL.LOOKUP.OFFICE)
  },

  getFunds() {
    return api.get(BASEURL.LOOKUP.FUND)
  },

  getSalaryGrades() {
    return api.get(BASEURL.LOOKUP.SALARY_GRADE)
  },

  getSalarySchedules() {
    return api.get(BASEURL.LOOKUPS_SALARY_SCHEDULES)
  },

  getEmploymentStatus() {
    return api.get(BASEURL.LOOKUPS_STATUS)
  },

  getSections(params = {}) {
    return api.get(BASEURL.LOOKUPS_SECTIONS, { params })
  },

  getActiveEmployees(params = {}) {
    return api.get(BASEURL.LOOKUP.ACTIVE_EMPLOYEES, { params })
  },

  getEmployees(params = {}) {
    return api.get(BASEURL.LOOKUP.EMPLOYEES, { params })
  },
}
