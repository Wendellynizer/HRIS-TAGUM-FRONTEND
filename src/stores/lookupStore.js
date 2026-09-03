import { defineStore } from 'pinia'
import lookupService from '@/services/lookupService'
// import regionsData from '@/lookups/regions.json'
import provincesData from '@/lookups/provinces.json'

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

    loading: false,
  }),

  actions: {
    async fetchRegions() {
      if (this.regions.length > 0) return this.regions

      this.loading = true

      try {
        const response = await lookupService.getRegions()

        this.regions = response.data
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
        const response = await lookupService.getProvinces({ region_name: regionName })

        const list = response.data

        console.log(list)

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

      const rawRegion = model[prefix + 'region']
      const region = this.normalizeRegionName(rawRegion) || rawRegion
      if (!region) return

      await this.fetchRegions()

      const province = model[prefix + 'province']
      if (!province) return

      await this.fetchProvinces(region)

      const municipality = model[prefix + 'city']
      if (!municipality) return

      await this.fetchMunicipalities(province, region)
      await this.fetchBarangays(municipality, province)
    },
  },
})
