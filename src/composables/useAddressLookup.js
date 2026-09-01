import { reactive } from 'vue'
import { useLookupStore } from '@/stores/lookupStore'
import provincesData from '@/lookups/provinces.json'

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

  function normalizeRegionName(val) {
    if (!val && val !== 0) return ''
    if (typeof val === 'object') {
      return val.region_name || val.name || val.region_description || ''
    }
    const str = String(val).trim().toUpperCase()
    const found = state.regions.find(
      (r) =>
        String(r.region_name).trim().toUpperCase() === str ||
        String(r.region_description).trim().toUpperCase() === str ||
        String(r.region_id) === str,
    )
    return found ? found.region_name : val
  }

  function inferRegionFromProvince(provinceVal) {
    if (!provinceVal) return ''
    const pStr = String(typeof provinceVal === 'object' ? provinceVal.province_name || provinceVal.name : provinceVal).trim().toUpperCase()
    const foundProv = provincesData.find(
      (p) => String(p.province_name).trim().toUpperCase() === pStr,
    )
    if (!foundProv) return ''
    const foundReg = state.regions.find((r) => r.region_id === foundProv.region_id)
    return foundReg ? foundReg.region_name : ''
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

    const normalizedRegion = normalizeRegionName(regionVal)
    if (addressModel && normalizedRegion && addressModel[regionKey] !== normalizedRegion) {
      addressModel[regionKey] = normalizedRegion
    }

    if (normalizedRegion) {
      state.loading = true
      try {
        state.provinces = await lookupStore.fetchProvinces(normalizedRegion)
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

    if (provinceVal) {
      const regionName = addressModel ? normalizeRegionName(addressModel[regionKey]) : ''
      state.loading = true
      try {
        state.cities = await lookupStore.fetchCities(provinceVal, regionName)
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

    if (cityVal) {
      const provinceName = addressModel ? addressModel[provinceKey] : ''
      state.loading = true
      try {
        state.barangays = await lookupStore.fetchBarangays(cityVal, provinceName)
      } finally {
        state.loading = false
      }
    }
  }

  async function populateAll(addressModel) {
    if (!addressModel) return

    await loadRegions()

    let rawRegVal = addressModel[regionKey]
    if (!rawRegVal && addressModel[provinceKey]) {
      const inferred = inferRegionFromProvince(addressModel[provinceKey])
      if (inferred) {
        addressModel[regionKey] = inferred
        rawRegVal = inferred
      }
    }

    const regVal = normalizeRegionName(rawRegVal)
    if (regVal && addressModel[regionKey] !== regVal) {
      addressModel[regionKey] = regVal
    }

    if (regVal) {
      state.provinces = await lookupStore.fetchProvinces(regVal)
    }

    const provVal = addressModel[provinceKey]
    if (provVal) {
      state.cities = await lookupStore.fetchCities(provVal, regVal)
    }

    const cityVal = addressModel[cityKey]
    if (cityVal) {
      state.barangays = await lookupStore.fetchBarangays(cityVal, provVal)
    }
  }

  const hydrate = populateAll

  return {
    state,
    loadRegions,
    onRegionChange,
    onProvinceChange,
    onCityChange,
    populateAll,
    hydrate,
  }
}
