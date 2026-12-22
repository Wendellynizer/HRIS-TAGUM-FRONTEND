import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

const REGION_ORDER = [
  '01',
  '02',
  '03',
  '4A',
  '4B',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
  '13',
  'NCR',
  'CAR',
  'BARMM',
]

let philippinesDataPromise = null

async function loadPhilippinesData() {
  if (!philippinesDataPromise) {
    philippinesDataPromise = import('@/assets/files/philippines.json')
      .then((mod) => mod.default || mod)
      .catch((err) => {
        philippinesDataPromise = null
        throw err
      })
  }
  return philippinesDataPromise
}

function normalizeText(val) {
  return String(val ?? '')
    .trim()
    .toUpperCase()
}

function findRegionEntry(data, regionName) {
  const target = normalizeText(regionName)
  if (!target) return null
  return data[target] || Object.values(data).find((region) => region.region_name === target) || null
}

function findProvinceEntry(data, provinceName, regionName = '') {
  const target = normalizeText(provinceName)
  if (!target) return null
  const inRegion = findRegionEntry(data, regionName)?.province_list[target]
  if (inRegion) return inRegion
  for (const region of Object.values(data)) {
    if (region.province_list[target]) return region.province_list[target]
  }
  return null
}

function findMunicipalityEntry(data, municipalityName, provinceName = '') {
  const target = normalizeText(municipalityName)
  if (!target) return null
  const inProvince = findProvinceEntry(data, provinceName)?.municipality_list[target]
  if (inProvince) return inProvince
  for (const region of Object.values(data)) {
    for (const province of Object.values(region.province_list)) {
      if (province.municipality_list[target]) return province.municipality_list[target]
    }
  }
  return null
}

export default {
  async getRegions() {
    const data = await loadPhilippinesData()
    const regions = Object.entries(data)
      .sort(([keyA], [keyB]) => REGION_ORDER.indexOf(keyA) - REGION_ORDER.indexOf(keyB))
      .map(([, region]) => ({ region_name: region.region_name }))
    return { data: regions }
  },
  async getProvinces(params) {
    const regionName = typeof params === 'string' ? params : params?.region_name
    const data = await loadPhilippinesData()
    const region = findRegionEntry(data, regionName)
    const provinces = region
      ? Object.keys(region.province_list)
          .sort((a, b) => a.localeCompare(b))
          .map((province_name) => ({ province_name }))
      : []
    return { data: provinces }
  },
  async getMunicipalities(params) {
    const query = typeof params === 'string' ? { province_name: params } : params || {}
    const data = await loadPhilippinesData()
    const province = findProvinceEntry(data, query.province_name, query.region_name)
    const municipalities = province
      ? Object.keys(province.municipality_list)
          .sort((a, b) => a.localeCompare(b))
          .map((municipality_name) => ({ municipality_name }))
      : []
    return { data: municipalities }
  },
  getCities(params) {
    return this.getMunicipalities(params)
  },
  async getBarangays(params) {
    const query = typeof params === 'string' ? { municipality_name: params } : params || {}
    const data = await loadPhilippinesData()
    const municipality = findMunicipalityEntry(data, query.municipality_name, query.province_name)
    const barangays = municipality
      ? [...municipality.barangay_list]
          .sort((a, b) => a.localeCompare(b))
          .map((barangay_name) => ({ barangay_name }))
      : []
    return { data: barangays }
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

  getOffices(params = {}) {
    return api.get(BASEURL.LOOKUP.OFFICE, Object.keys(params || {}).length ? { params } : undefined)
  },

  getOfficeAssignments(params = {}) {
    return api.get(
      BASEURL.LOOKUP.OFFICE_ASSIGNMENTS,
      Object.keys(params || {}).length ? { params } : undefined,
    )
  },

  getFunds() {
    return api.get(BASEURL.LOOKUP.FUND)
  },
  getRenewalCharges(status, params = {}) {
    return api.get(
      status === 'HONORARIUM' ? '/lookups/honorarium-charges' : '/lookups/contractual-charges',
      Object.keys(params || {}).length ? { params } : undefined,
    )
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
