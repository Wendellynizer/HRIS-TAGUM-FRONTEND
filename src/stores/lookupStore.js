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

        this.regions = res.data
        return this.regions
      } catch (error) {
        console.error('Failed to fetch regions:', error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchProvinces(regionId) {
      if (regionId === '' || regionId === null || regionId === undefined) return []
      if (this.provincesByRegion[regionId]?.length > 0) return this.provincesByRegion[regionId]
      this.loading = true
      try {
        const res = await lookupService.getProvinces(regionId)
        const list = extractArray(res)
        if (list.length > 0) this.provincesByRegion[regionId] = list
        return list
      } catch (error) {
        console.error(`Failed to fetch provinces for region ${regionId}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchCities(provinceId) {
      if (provinceId === '' || provinceId === null || provinceId === undefined) return []
      if (this.citiesByProvince[provinceId]?.length > 0) return this.citiesByProvince[provinceId]
      this.loading = true
      try {
        const res = await lookupService.getCities(provinceId)
        const list = extractArray(res)
        if (list.length > 0) this.citiesByProvince[provinceId] = list
        return list
      } catch (error) {
        console.error(`Failed to fetch municipalities/cities for province ${provinceId}:`, error)
        return []
      } finally {
        this.loading = false
      }
    },

    async fetchMunicipalities(provinceId) {
      return this.fetchCities(provinceId)
    },

    async fetchBarangays(municipalityId) {
      if (municipalityId === '' || municipalityId === null || municipalityId === undefined)
        return []
      if (this.barangaysByCity[municipalityId]?.length > 0)
        return this.barangaysByCity[municipalityId]
      this.loading = true
      try {
        const res = await lookupService.getBarangays(municipalityId)
        const list = extractArray(res)
        if (list.length > 0) this.barangaysByCity[municipalityId] = list
        return list
      } catch (error) {
        console.error(`Failed to fetch barangays for municipality ${municipalityId}:`, error)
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
