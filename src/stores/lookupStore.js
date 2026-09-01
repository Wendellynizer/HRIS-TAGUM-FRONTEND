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
    citiesByProvince: {},
    barangaysByCity: {},

    educations: [],
    civilServices: [],
    branches: [],
    offices: [],
    salaryGrades: [],

    loading: false,
  }),

  actions: {
    async fetchRegions() {
      if (this.regions.length > 0) return this.regions

      this.loading = true

      try {
        const res = await lookupService.getRegions()

        this.regions = extractArray(res)
        return this.regions
      } catch (error) {
        console.error('Failed to fetch regions:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchProvinces(regionName) {
      if (!regionName) return []
      if (this.provincesByRegion[regionName]?.length > 0) return this.provincesByRegion[regionName]
      this.loading = true
      try {
        const res = await lookupService.getProvinces({ region_name: regionName })
        const list = extractArray(res)
        if (list.length > 0) this.provincesByRegion[regionName] = list
        return list
      } catch (error) {
        console.error(`Failed to fetch provinces for region ${regionName}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchCities(provinceName, regionName = '') {
      if (!provinceName) return []
      const cacheKey = regionName ? `${regionName}:${provinceName}` : `${provinceName}`
      if (this.citiesByProvince[cacheKey]?.length > 0) return this.citiesByProvince[cacheKey]
      this.loading = true
      try {
        const params = { province_name: provinceName }
        if (regionName) params.region_name = regionName
        const res = await lookupService.getCities(params)
        const list = extractArray(res)
        if (list.length > 0) this.citiesByProvince[cacheKey] = list
        return list
      } catch (error) {
        console.error(`Failed to fetch municipalities/cities for province ${provinceName}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchMunicipalities(provinceName, regionName = '') {
      return this.fetchCities(provinceName, regionName)
    },

    async fetchBarangays(municipalityName, provinceName = '') {
      if (!municipalityName) return []
      const cacheKey = provinceName ? `${provinceName}:${municipalityName}` : `${municipalityName}`
      if (this.barangaysByCity[cacheKey]?.length > 0) return this.barangaysByCity[cacheKey]
      this.loading = true
      try {
        const params = { municipality_name: municipalityName }
        if (provinceName) params.province_name = provinceName
        const res = await lookupService.getBarangays(params)
        const list = extractArray(res)
        if (list.length > 0) this.barangaysByCity[cacheKey] = list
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
  },
})
