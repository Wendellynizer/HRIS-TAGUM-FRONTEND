import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

export default {
  getRegions() {
    return api.get(BASEURL.LOOKUP.REGION)
  },
  getProvinces(regionId) {
    return api.get(BASEURL.LOOKUP.PROVINCE, { params: { region_id: regionId } })
  },
  getMunicipalities(provinceId) {
    return api.get(BASEURL.LOOKUP.MUNICIPALITY, { params: { province_id: provinceId } })
  },
  getCities(provinceId) {
    return this.getMunicipalities(provinceId)
  },
  getBarangays(municipalityId) {
    return api.get(BASEURL.LOOKUP.BARANGAY, {
      params: { municipality_id: municipalityId, city_id: municipalityId },
    })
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

  getSalaryGrades() {
    return api.get(BASEURL.LOOKUP.SALARY_GRADE)
  },
}
