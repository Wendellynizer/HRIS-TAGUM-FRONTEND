import { defineStore } from 'pinia'
import lookupService from '@/services/lookupService'
import regionsData from '@/lookups/regions.json'
import provincesData from '@/lookups/provinces.json'

function extractArray(res) {
  const raw = res?.data
  if (Array.isArray(raw)) return raw
  if (Array.isArray(raw?.data)) return raw.data
  return []
}

export const useLookupStore = defineStore('lookup', {
  state: () => ({
    regions: regionsData,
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
      const foundProv = provincesData.find(
        (p) => String(p.province_name).trim().toUpperCase() === pStr,
      )
      if (!foundProv) return ''
      const foundReg = this.regions.find((r) => r.region_id === foundProv.region_id)
      return foundReg ? foundReg.region_name : ''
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

    async populateAddress(addressModel) {
      if (!addressModel) return
      await this.fetchRegions()

      // Residential address normalization & lookup
      if (!addressModel.rregion && addressModel.rprovince) {
        const inferred = this.inferRegionFromProvince(addressModel.rprovince)
        if (inferred) addressModel.rregion = inferred
      }
      const normalizedRRegion = this.normalizeRegionName(addressModel.rregion)
      if (normalizedRRegion && addressModel.rregion !== normalizedRRegion) {
        addressModel.rregion = normalizedRRegion
      }
      if (normalizedRRegion) {
        await this.fetchProvinces(normalizedRRegion)
      }
      if (addressModel.rprovince) {
        await this.fetchCities(addressModel.rprovince, normalizedRRegion)
      }
      if (addressModel.rcity) {
        await this.fetchBarangays(addressModel.rcity, addressModel.rprovince)
      }

      // Permanent address normalization & lookup
      if (!addressModel.pregion && addressModel.pprovince) {
        const inferred = this.inferRegionFromProvince(addressModel.pprovince)
        if (inferred) addressModel.pregion = inferred
      }
      const normalizedPRegion = this.normalizeRegionName(addressModel.pregion)
      if (normalizedPRegion && addressModel.pregion !== normalizedPRegion) {
        addressModel.pregion = normalizedPRegion
      }
      if (normalizedPRegion) {
        await this.fetchProvinces(normalizedPRegion)
      }
      if (addressModel.pprovince) {
        await this.fetchCities(addressModel.pprovince, normalizedPRegion)
      }
      if (addressModel.pcity) {
        await this.fetchBarangays(addressModel.pcity, addressModel.pprovince)
      }
    },
  },
})
