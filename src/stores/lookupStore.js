import { defineStore } from 'pinia'
import lookupService from '@/services/lookupService'

function extractArray(res) {
  const raw = res?.data
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.data)) return raw.data
  return []
}

export const useLookupStore = defineStore('lookup', {
  state: () => ({
    regions: [],
    provincesByRegion: {},
    municipalitiesByProvince: {},
    barangaysByMunicipality: {},

    educations: [],
    civilServices: [],
    branches: [],
    offices: [],
    salaryGrades: [],
    employmentStatus: [],

    activeEmployees: [],

    loading: false,
  }),

  actions: {
    async fetchActiveEmployees() {
      if (this.activeEmployees.length > 0) return this.activeEmployees

      this.loading = true

      try {
        const response = await lookupService.getActiveEmployees()
        this.activeEmployees = extractArray(response)
        return this.activeEmployees
      } catch (error) {
        console.error('Failed to fetch active employees:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchRegions() {
      if (this.regions.length > 0) return this.regions

      this.loading = true

      try {
        const response = await lookupService.getRegions()
        this.regions = extractArray(response)
        return this.regions
      } catch (error) {
        console.error('Failed to fetch regions:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    normalizeRegionName(val) {
      if (!val && val !== 0) return ''
      if (typeof val === 'object') {
        return val.region_name || val.name || val.region_description || ''
      }
      const str = String(val).trim().toUpperCase()
      const found = this.regions.find(
        (r) =>
          String(r.region_name).trim().toUpperCase() === str ||
          String(r.region_description).trim().toUpperCase() === str ||
          String(r.region_id) === str,
      )
      return found ? found.region_name : val
    },

    inferRegionFromProvince(provinceVal) {
      if (!provinceVal) return ''
      const pStr = String(
        typeof provinceVal === 'object'
          ? provinceVal.province_name || provinceVal.name
          : provinceVal,
      )
        .trim()
        .toUpperCase()

      for (const [regionName, provinces] of Object.entries(this.provincesByRegion)) {
        const found = (provinces || []).find(
          (p) =>
            String(p.province_name || p.name || p)
              .trim()
              .toUpperCase() === pStr,
        )
        if (found) return regionName
      }
      return ''
    },

    async fetchProvinces(regionName) {
      if (!regionName) return []

      if (this.provincesByRegion[regionName]?.length > 0) return this.provincesByRegion[regionName]

      this.loading = true

      try {
        const response = await lookupService.getProvinces({ region_name: regionName })

        const list = response.data

        if (list.length > 0) this.provincesByRegion[regionName] = list

        return list
      } catch (error) {
        console.error(`Failed to fetch provinces for region ${regionName}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchMunicipalities(provinceName, regionName = '') {
      if (!provinceName) return []

      const cacheKey = regionName ? `${regionName}:${provinceName}` : `${provinceName}`
      if (this.municipalitiesByProvince[cacheKey]?.length > 0)
        return this.municipalitiesByProvince[cacheKey]

      this.loading = true

      try {
        const params = { province_name: provinceName }

        if (regionName) params.region_name = regionName

        const response = await lookupService.getCities(params)

        const list = response.data

        if (list.length > 0) this.municipalitiesByProvince[cacheKey] = list

        return list
      } catch (error) {
        console.error(`Failed to fetch municipalities/cities for province ${provinceName}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchBarangays(municipalityName, provinceName = '') {
      if (!municipalityName) return []

      const cacheKey = provinceName ? `${provinceName}:${municipalityName}` : `${municipalityName}`

      if (this.barangaysByMunicipality[cacheKey]?.length > 0)
        return this.barangaysByMunicipality[cacheKey]

      this.loading = true

      try {
        const params = { municipality_name: municipalityName }
        if (provinceName) params.province_name = provinceName
        const response = await lookupService.getBarangays(params)
        const list = response.data

        if (list.length > 0) this.barangaysByMunicipality[cacheKey] = list

        return list
      } catch (error) {
        console.error(`Failed to fetch barangays for municipality ${municipalityName}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchEducations() {
      if (this.educations.length > 0) return this.educations

      this.loading = true

      try {
        const res = await lookupService.getEducations()
        this.educations = extractArray(res)
        return this.educations
      } catch (error) {
        console.error('Failed to fetch educations:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchOffices() {
      if (this.offices.length > 0) return this.offices

      this.loading = true

      try {
        const res = await lookupService.getOffices()
        this.offices = extractArray(res)
        return this.offices
      } catch (error) {
        console.error('Failed to fetch offices:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchEmploymentStatus() {
      if (this.employmentStatus.length > 0) return this.employmentStatus

      this.loading = true

      try {
        const res = await lookupService.getEmploymentStatus()
        this.employmentStatus = extractArray(res)
        return this.employmentStatus
      } catch (error) {
        console.error('Failed to fetch employment status:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchCivilServices() {
      if (this.civilServices.length > 0) return this.civilServices

      this.loading = true

      try {
        const res = await lookupService.getCivilServices()
        this.civilServices = extractArray(res)
        return this.civilServices
      } catch (error) {
        console.error('Failed to fetch civil services:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    // populates address fields in view/edit using data from returned PDS
    async populateAddressFields(addressModel) {
      if (!addressModel) return

      await this.ensureAddressInLookup(addressModel, 'r')
      await this.ensureAddressInLookup(addressModel, 'p')
    },

    async ensureAddressInLookup(model, prefix) {
      if (!model) return

      await this.fetchRegions()

      const region = model[prefix + 'region']
      const province = model[prefix + 'province']
      const municipality = model[prefix + 'city']

      if (region) {
        await this.fetchProvinces(region)
      }

      if (province) {
        await this.fetchMunicipalities(province, region)
      }

      if (municipality) {
        await this.fetchBarangays(municipality, province)
      }
    },
  },
})
