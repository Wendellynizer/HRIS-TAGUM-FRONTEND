import { reactive } from 'vue'
import { useLookupStore } from '@/stores/lookupStore'

export function useAddressLookup(prefix = 'r') {
  const lookupStore = useLookupStore()

  const state = reactive({
    regions: [],
    provinces: [],
    cities: [],
    barangays: [],
    loading: false,
  })

  const regionKey = `${prefix}region`
  const provinceKey = `${prefix}province`
  const cityKey = `${prefix}city`
  const barangayKey = `${prefix}barangay`

  async function loadRegions() {
    state.loading = true
    try {
      state.regions = await lookupStore.fetchRegions()
    } finally {
      state.loading = false
    }
  }

  function findRegionId(val) {
    if (!val && val !== 0) return ''

    if (typeof val === 'object') return val.region_id

    const found = state.regions.find((r) => r.region_name === val || r.region_id == val)
    return found?.region_id ?? val
  }

  function findProvinceId(val) {
    if (!val && val !== 0) return ''
    if (typeof val === 'object') return val.province_id
    const found = state.provinces.find((p) => p.province_name === val || p.province_id == val)
    return found?.province_id ?? val
  }

  function findCityId(val) {
    if (!val && val !== 0) return ''
    if (typeof val === 'object') return val.municipality_id
    const found = state.cities.find((c) => c.municipality_name === val || c.municipality_id == val)
    return found?.municipality_id ?? val
  }

  async function onRegionChange(regionVal, addressModel) {
    if (addressModel) {
      addressModel[provinceKey] = ''
      addressModel[cityKey] = ''
      addressModel[barangayKey] = ''
    }
    state.provinces = []
    state.cities = []
    state.barangays = []
    if (regionVal !== '' && regionVal !== null && regionVal !== undefined) {
      const regionId = findRegionId(regionVal)
      state.loading = true
      try {
        state.provinces = await lookupStore.fetchProvinces(regionId)
      } finally {
        state.loading = false
      }
    }
  }

  async function onProvinceChange(provinceVal, addressModel) {
    if (addressModel) {
      addressModel[cityKey] = ''
      addressModel[barangayKey] = ''
    }
    state.cities = []
    state.barangays = []
    if (provinceVal !== '' && provinceVal !== null && provinceVal !== undefined) {
      const provinceId = findProvinceId(provinceVal)
      state.loading = true
      try {
        state.cities = await lookupStore.fetchCities(provinceId)
      } finally {
        state.loading = false
      }
    }
  }

  async function onCityChange(cityVal, addressModel) {
    if (addressModel) {
      addressModel[barangayKey] = ''
    }
    state.barangays = []
    if (cityVal !== '' && cityVal !== null && cityVal !== undefined) {
      const municipalityId = findCityId(cityVal)
      state.loading = true
      try {
        state.barangays = await lookupStore.fetchBarangays(municipalityId)
      } finally {
        state.loading = false
      }
    }
  }

  async function hydrate(addressModel) {
    if (!addressModel) return

    await loadRegions()

    const regVal = addressModel[regionKey]
    if (regVal !== '' && regVal != null) {
      const regionId = findRegionId(regVal)
      state.provinces = await lookupStore.fetchProvinces(regionId)
    }

    const provVal = addressModel[provinceKey]
    if (provVal !== '' && provVal != null) {
      const provinceId = findProvinceId(provVal)
      state.cities = await lookupStore.fetchCities(provinceId)
    }

    const cityVal = addressModel[cityKey]
    if (cityVal !== '' && cityVal != null) {
      const municipalityId = findCityId(cityVal)
      state.barangays = await lookupStore.fetchBarangays(municipalityId)
    }
  }

  return {
    state,
    loadRegions,
    onRegionChange,
    onProvinceChange,
    onCityChange,
    hydrate,
  }
}
