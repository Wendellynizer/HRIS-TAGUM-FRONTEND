<template>
  <q-form ref="innerForm" @submit.prevent>
    <div v-if="modelValue && modelValue.personal_addt">
      <div class="q-gutter-y-md">
        <!-- Residential Address -->
        <div class="row q-col-gutter-sm">
          <PDSSectionTitle title="Residential Address" icon="home" class="col-12" />

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rregion"
              :options="regions"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.rregion)"
              emit-value
              map-options
              label="Region"
              outlined
              dense
              hide-bottom-space
              :rules="requiredRules"
              class="pds-field upper-field"
              @update:model-value="onResidentialRegionChange"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rprovince"
              :options="residentialProvinces"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.rprovince)"
              emit-value
              map-options
              :disable="!modelValue.personal_addt.rregion"
              label="Province"
              outlined
              dense
              hide-bottom-space
              :rules="requiredRules"
              class="pds-field upper-field"
              @update:model-value="onResidentialProvinceChange"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rcity"
              :options="residentialCities"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.rcity)"
              emit-value
              map-options
              :disable="!modelValue.personal_addt.rprovince"
              label="City/Municipality"
              outlined
              dense
              hide-bottom-space
              :rules="requiredRules"
              class="pds-field upper-field"
              @update:model-value="onResidentialMunicipalityChange"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rbarangay"
              :options="residentialBarangays"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.rbarangay)"
              emit-value
              map-options
              :disable="!modelValue.personal_addt.rcity"
              label="Barangay"
              outlined
              dense
              hide-bottom-space
              :rules="requiredRules"
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.rsubdivision"
              label="Subdivision/Village"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.rstreet"
              label="Street/Purok"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-8">
            <q-input
              v-model="modelValue.personal_addt.rhouse"
              label="House/Block/Lot No."
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.rzip"
              label="Zip Code"
              outlined
              dense
              hide-bottom-space
              class="pds-field upper-field"
              :rules="requiredRules"
              mask="######"
            />
          </div>
        </div>

        <!-- Permanent Address -->
        <q-separator class="q-my-sm" />

        <div class="row q-col-gutter-sm">
          <PDSSectionTitle title="Permanent Address" icon="home" class="col-12">
            <template #actions>
              <q-checkbox
                v-model="sameAsResidential"
                label="Same as Residential Address"
                dense
                @update:model-value="copyResidential"
              />
            </template>
          </PDSSectionTitle>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pregion"
              :options="regions"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.pregion)"
              emit-value
              map-options
              label="Region"
              outlined
              dense
              hide-bottom-space
              :readonly="sameAsResidential"
              :disable="sameAsResidential"
              class="pds-field upper-field"
              :rules="requiredRules"
              @update:model-value="onPermRegionChange"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pprovince"
              :options="permanentProvinces"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.pprovince)"
              emit-value
              map-options
              :disable="!modelValue.personal_addt.pregion || sameAsResidential"
              label="Province"
              outlined
              dense
              hide-bottom-space
              :readonly="sameAsResidential"
              class="pds-field upper-field"
              :rules="requiredRules"
              @update:model-value="onPermProvinceChange"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pcity"
              :options="permanentCities"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.pcity)"
              emit-value
              map-options
              :disable="!modelValue.personal_addt.pprovince || sameAsResidential"
              label="City/Municipality"
              outlined
              dense
              hide-bottom-space
              :readonly="sameAsResidential"
              class="pds-field upper-field"
              :rules="requiredRules"
              @update:model-value="onPermCityChange"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pbarangay"
              :options="permanentBarangays"
              :option-label="getAddressLabel"
              :option-value="getAddressLabel"
              :display-value="getAddressLabel(modelValue.personal_addt.pbarangay)"
              emit-value
              map-options
              :disable="!modelValue.personal_addt.pcity || sameAsResidential"
              label="Barangay"
              outlined
              dense
              hide-bottom-space
              :readonly="sameAsResidential"
              class="pds-field upper-field"
              :rules="requiredRules"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.psubdivision"
              label="Subdivision/Village"
              outlined
              dense
              :readonly="sameAsResidential"
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.pstreet"
              label="Street/Purok"
              outlined
              dense
              :readonly="sameAsResidential"
              class="pds-field upper-field"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-8">
            <q-input
              v-model="modelValue.personal_addt.phouse"
              label="House/Block/Lot No."
              outlined
              dense
              :readonly="sameAsResidential"
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.pzip"
              label="Zip Code"
              outlined
              dense
              hide-bottom-space
              :readonly="sameAsResidential"
              class="pds-field upper-field"
              :rules="requiredRules"
              mask="######"
            />
          </div>
        </div>
      </div>
    </div>
  </q-form>
</template>

<script setup>
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'
import { useLookupStore } from '@/stores/lookupStore'
import { ref, computed, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const innerForm = ref(null)
defineExpose({ validate: () => innerForm.value?.validate() })

const lookupStore = useLookupStore()

const requiredRules = [(val) => !!val || VALIDATION_ERROR_MESSAGE]

const sameAsResidential = ref(false)

function getAddressLabel(val) {
  if (!val) return undefined
  if (typeof val === 'string') return val
  return (
    val.region_name ||
    val.province_name ||
    val.municipality_name ||
    val.barangay_name ||
    val.name ||
    val
  )
}

const regions = computed(() => lookupStore.regions)

onMounted(async () => {
  // Only fetch if lookup store doesn't already have regions loaded
  if (!lookupStore.regions || lookupStore.regions.length === 0) {
    await lookupStore.fetchRegions()
  }

  // If there are already pre-filled values in modelValue, ensure child lookups are loaded if not in store
  const addt = props.modelValue?.personal_addt
  if (addt) {
    if (
      addt.rregion &&
      (!lookupStore.provincesByRegion[addt.rregion] ||
        lookupStore.provincesByRegion[addt.rregion].length === 0)
    ) {
      lookupStore.fetchProvinces(addt.rregion)
    }
    if (addt.rprovince) {
      const cityKey = `${addt.rregion}:${addt.rprovince}`
      if (
        !lookupStore.municipalitiesByProvince[cityKey]?.length &&
        !lookupStore.municipalitiesByProvince[addt.rprovince]?.length
      ) {
        lookupStore.fetchMunicipalities(addt.rprovince, addt.rregion)
      }
    }
    if (addt.rcity) {
      const brgyKey = `${addt.rprovince}:${addt.rcity}`
      if (
        !lookupStore.barangaysByMunicipality[brgyKey]?.length &&
        !lookupStore.barangaysByMunicipality[addt.rcity]?.length
      ) {
        lookupStore.fetchBarangays(addt.rcity, addt.rprovince)
      }
    }
  }
})

const residentialProvinces = computed(() => {
  const regionName = getAddressLabel(props.modelValue?.personal_addt?.rregion)
  return regionName ? lookupStore.provincesByRegion[regionName] || [] : []
})

const residentialCities = computed(() => {
  const addt = props.modelValue?.personal_addt
  const rprovince = getAddressLabel(addt?.rprovince)
  const rregion = getAddressLabel(addt?.rregion)
  if (!rprovince) return []
  return (
    lookupStore.municipalitiesByProvince[`${rregion}:${rprovince}`] ||
    lookupStore.municipalitiesByProvince[rprovince] ||
    []
  )
})

const residentialBarangays = computed(() => {
  const addt = props.modelValue?.personal_addt
  const rcity = getAddressLabel(addt?.rcity)
  const rprovince = getAddressLabel(addt?.rprovince)
  if (!rcity) return []
  return (
    lookupStore.barangaysByMunicipality[`${rprovince}:${rcity}`] ||
    lookupStore.barangaysByMunicipality[rcity] ||
    []
  )
})

const permanentProvinces = computed(() => {
  const regionName = getAddressLabel(props.modelValue?.personal_addt?.pregion)
  return regionName ? lookupStore.provincesByRegion[regionName] || [] : []
})

const permanentCities = computed(() => {
  const addt = props.modelValue?.personal_addt
  const pprovince = getAddressLabel(addt?.pprovince)
  const pregion = getAddressLabel(addt?.pregion)
  if (!pprovince) return []
  return (
    lookupStore.municipalitiesByProvince[`${pregion}:${pprovince}`] ||
    lookupStore.municipalitiesByProvince[pprovince] ||
    []
  )
})

const permanentBarangays = computed(() => {
  const addt = props.modelValue?.personal_addt
  const pcity = getAddressLabel(addt?.pcity)
  const pprovince = getAddressLabel(addt?.pprovince)
  if (!pcity) return []
  return (
    lookupStore.barangaysByMunicipality[`${pprovince}:${pcity}`] ||
    lookupStore.barangaysByMunicipality[pcity] ||
    []
  )
})

watch(
  () => props.modelValue?.personal_addt,
  (newAddt) => {
    if (sameAsResidential.value && newAddt) {
      newAddt.pregion = newAddt.rregion || ''
      newAddt.pprovince = newAddt.rprovince || ''
      newAddt.pcity = newAddt.rcity || ''
      newAddt.pbarangay = newAddt.rbarangay || ''
      newAddt.psubdivision = newAddt.rsubdivision || ''
      newAddt.pstreet = newAddt.rstreet || ''
      newAddt.phouse = newAddt.rhouse || ''
      newAddt.pzip = newAddt.rzip || ''
    }
  },
  { deep: true },
)

watch(
  () => props.modelValue?.control_no,
  (controlNo) => {
    if (controlNo) {
      lookupStore.populateAddressFields(props.modelValue.personal_addt)
    }
  },
  { immediate: true },
)

function onResidentialRegionChange(region) {
  const personal_addt = props.modelValue.personal_addt
  const regionName = getAddressLabel(region)

  personal_addt.rprovince = ''
  personal_addt.rcity = ''
  personal_addt.rbarangay = ''

  if (regionName) {
    if (
      !lookupStore.provincesByRegion[regionName] ||
      lookupStore.provincesByRegion[regionName].length === 0
    ) {
      lookupStore.fetchProvinces(regionName)
    }
  }
}

function onResidentialProvinceChange(province) {
  const addt = props.modelValue?.personal_addt
  const provinceName = getAddressLabel(province)
  const regionName = getAddressLabel(addt?.rregion)

  addt.rcity = ''
  addt.rbarangay = ''

  if (provinceName) {
    const cacheKey = regionName ? `${regionName}:${provinceName}` : `${provinceName}`
    if (
      !lookupStore.municipalitiesByProvince[cacheKey] ||
      lookupStore.municipalitiesByProvince[cacheKey].length === 0
    ) {
      lookupStore.fetchMunicipalities(provinceName, regionName)
    }
  }
}

function onResidentialMunicipalityChange(city) {
  const addt = props.modelValue?.personal_addt
  const cityName = getAddressLabel(city)
  const provinceName = getAddressLabel(addt?.rprovince)

  addt.rbarangay = ''

  if (cityName) {
    const cacheKey = provinceName ? `${provinceName}:${cityName}` : `${cityName}`
    if (
      !lookupStore.barangaysByMunicipality[cacheKey] ||
      lookupStore.barangaysByMunicipality[cacheKey].length === 0
    ) {
      lookupStore.fetchBarangays(cityName, provinceName)
    }
  }
}

function onPermRegionChange(region) {
  const addt = props.modelValue?.personal_addt
  const regionName = getAddressLabel(region)

  addt.pprovince = ''
  addt.pcity = ''
  addt.pbarangay = ''

  if (regionName) {
    if (
      !lookupStore.provincesByRegion[regionName] ||
      lookupStore.provincesByRegion[regionName].length === 0
    ) {
      lookupStore.fetchProvinces(regionName)
    }
  }
}

function onPermProvinceChange(province) {
  const addt = props.modelValue?.personal_addt
  const provinceName = getAddressLabel(province)
  const regionName = getAddressLabel(addt?.pregion)

  addt.pcity = ''
  addt.pbarangay = ''

  if (provinceName) {
    const cacheKey = regionName ? `${regionName}:${provinceName}` : `${provinceName}`
    if (
      !lookupStore.municipalitiesByProvince[cacheKey] ||
      lookupStore.municipalitiesByProvince[cacheKey].length === 0
    ) {
      lookupStore.fetchMunicipalities(provinceName, regionName)
    }
  }
}

function onPermCityChange(city) {
  const addt = props.modelValue?.personal_addt
  const cityName = getAddressLabel(city)
  const provinceName = getAddressLabel(addt?.pprovince)

  addt.pbarangay = ''

  if (cityName) {
    const cacheKey = provinceName ? `${provinceName}:${cityName}` : `${cityName}`
    if (
      !lookupStore.barangaysByMunicipality[cacheKey] ||
      lookupStore.barangaysByMunicipality[cacheKey].length === 0
    ) {
      lookupStore.fetchBarangays(cityName, provinceName)
    }
  }
}

function copyResidential(val) {
  if (val && props.modelValue?.personal_addt) {
    const addt = props.modelValue.personal_addt
    addt.pregion = addt.rregion || ''
    addt.pprovince = addt.rprovince || ''
    addt.pcity = addt.rcity || ''
    addt.pbarangay = addt.rbarangay || ''
    addt.psubdivision = addt.rsubdivision || ''
    addt.pstreet = addt.rstreet || ''
    addt.phouse = addt.rhouse || ''
    addt.pzip = addt.rzip || ''
  }
}
</script>

<style scoped>
.pds-field :deep(.q-field__control) {
  background: #f8fafc;
}
</style>
