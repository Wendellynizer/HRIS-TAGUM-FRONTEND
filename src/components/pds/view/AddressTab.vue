<template>
  <div class="address-tab">
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Residential Address" icon="home" />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.rregion"
            label="Region"
            field-name="personal_addt.rregion"
            :options="regions"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            required
            @change="onResidentialRegionChange"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.rprovince"
            label="Province"
            field-name="personal_addt.rprovince"
            :options="residentialProvinces"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            :disable="!residentialRegion"
            required
            @change="onResidentialProvinceChange"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.rcity"
            label="City / Municipality"
            field-name="personal_addt.rcity"
            :options="residentialCities"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            :disable="!residentialProvince"
            required
            @change="onResidentialCityChange"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.rbarangay"
            label="Barangay"
            field-name="personal_addt.rbarangay"
            :options="residentialBarangays"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            :disable="!residentialCity"
            required
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.rsubdivision"
            label="Subdivision / Village"
            field-name="personal_addt.rsubdivision"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.rstreet"
            label="Street / Purok"
            field-name="personal_addt.rstreet"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.rhouse"
            label="House / Block / Lot No."
            field-name="personal_addt.rhouse"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.rzip"
            label="Zip Code"
            field-name="personal_addt.rzip"
            mask="######"
            mono
            required
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Permanent Address" icon="location_city">
        <template #actions>
          <q-checkbox
            v-if="isEditing"
            v-model="sameAsResidential"
            label="Same as Residential Address"
            dense
            size="sm"
            class="text-caption text-weight-medium"
            @update:model-value="onSameAsResidentialToggle"
          />
        </template>
      </PDSSectionTitle>

      <div v-if="!sameAsResidential" class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.pregion"
            label="Region"
            field-name="personal_addt.pregion"
            :options="regions"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            required
            @change="onPermanentRegionChange"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.pprovince"
            label="Province"
            field-name="personal_addt.pprovince"
            :options="permanentProvinces"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            :disable="!permanentRegion"
            required
            @change="onPermanentProvinceChange"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.pcity"
            label="City / Municipality"
            field-name="personal_addt.pcity"
            :options="permanentCities"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            :disable="!permanentProvince"
            required
            @change="onPermanentCityChange"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableSelectField
            :model-value="addressInfo.personal_addt?.pbarangay"
            label="Barangay"
            field-name="personal_addt.pbarangay"
            :options="permanentBarangays"
            :option-label="getAddressLabel"
            :option-value="getAddressLabel"
            emit-value
            map-options
            :disable="!permanentCity"
            required
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.psubdivision"
            label="Subdivision / Village"
            field-name="personal_addt.psubdivision"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.pstreet"
            label="Street / Purok"
            field-name="personal_addt.pstreet"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.phouse"
            label="House / Block / Lot No."
            field-name="personal_addt.phouse"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            :model-value="addressInfo.personal_addt?.pzip"
            label="Zip Code"
            field-name="personal_addt.pzip"
            mask="######"
            mono
            required
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <div>
      <label class="block text-caption text-grey-7">Current Address</label>
      <p class="q-mt-sm text-weight-medium">{{ addressInfo.address || '-' }}</p>
    </div>
  </div>
</template>

<script setup>
import { shallowRef, computed, watch, inject } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import EditableTextField from '@/components/common/EditableTextField.vue'
import EditableSelectField from '@/components/common/EditableSelectField.vue'
import { useLookupStore } from '@/stores/lookupStore'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'

const ADDRESS_KEYS = [
  'region',
  'province',
  'city',
  'barangay',
  'subdivision',
  'street',
  'house',
  'zip',
]

const props = defineProps({
  addressInfo: {
    type: Object,
    required: true,
  },
})

const lookupStore = useLookupStore()
const draft = inject(EDITABLE_DRAFT_KEY, null)

const sameAsResidential = shallowRef(false)
const isEditing = computed(() => Boolean(draft?.isEditing?.value))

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

function getFieldValue(key) {
  const original = props.addressInfo?.personal_addt?.[key] ?? ''
  return draft ? draft.getValue(`personal_addt.${key}`, original) : original
}

function setFieldValue(key, val) {
  if (!draft) return
  const original = props.addressInfo?.personal_addt?.[key] ?? ''
  draft.setChange(`personal_addt.${key}`, val, original)
}

const residentialRegion = computed(() => getAddressLabel(getFieldValue('rregion')))
const residentialProvince = computed(() => getAddressLabel(getFieldValue('rprovince')))
const residentialCity = computed(() => getAddressLabel(getFieldValue('rcity')))

const permanentRegion = computed(() => getAddressLabel(getFieldValue('pregion')))
const permanentProvince = computed(() => getAddressLabel(getFieldValue('pprovince')))
const permanentCity = computed(() => getAddressLabel(getFieldValue('pcity')))

const regions = computed(() => lookupStore.regions)

function getProvinces(regionName) {
  return regionName ? lookupStore.provincesByRegion[regionName] || [] : []
}

function getCities(regionName, provinceName) {
  if (!provinceName) return []
  return (
    lookupStore.municipalitiesByProvince[`${regionName}:${provinceName}`] ||
    lookupStore.municipalitiesByProvince[provinceName] ||
    []
  )
}

function getBarangays(provinceName, cityName) {
  if (!cityName) return []
  return (
    lookupStore.barangaysByMunicipality[`${provinceName}:${cityName}`] ||
    lookupStore.barangaysByMunicipality[cityName] ||
    []
  )
}

const residentialProvinces = computed(() => getProvinces(residentialRegion.value))
const residentialCities = computed(() =>
  getCities(residentialRegion.value, residentialProvince.value),
)
const residentialBarangays = computed(() =>
  getBarangays(residentialProvince.value, residentialCity.value),
)

const permanentProvinces = computed(() => getProvinces(permanentRegion.value))
const permanentCities = computed(() => getCities(permanentRegion.value, permanentProvince.value))
const permanentBarangays = computed(() =>
  getBarangays(permanentProvince.value, permanentCity.value),
)

const residentialSnapshot = computed(() => ADDRESS_KEYS.map((key) => getFieldValue(`r${key}`)))

function prefetchLookups() {
  if (!lookupStore.regions?.length) {
    lookupStore.fetchRegions()
  }
  if (residentialRegion.value) lookupStore.fetchProvinces(residentialRegion.value)
  if (residentialProvince.value) {
    lookupStore.fetchMunicipalities(residentialProvince.value, residentialRegion.value)
  }
  if (residentialCity.value) {
    lookupStore.fetchBarangays(residentialCity.value, residentialProvince.value)
  }
  if (permanentRegion.value) lookupStore.fetchProvinces(permanentRegion.value)
  if (permanentProvince.value) {
    lookupStore.fetchMunicipalities(permanentProvince.value, permanentRegion.value)
  }
  if (permanentCity.value) {
    lookupStore.fetchBarangays(permanentCity.value, permanentProvince.value)
  }
}

watch(
  isEditing,
  (active) => {
    if (active) {
      prefetchLookups()
    } else {
      sameAsResidential.value = false
    }
  },
  { immediate: true },
)

function copyResidentialToPermanent() {
  ADDRESS_KEYS.forEach((key) => {
    setFieldValue(`p${key}`, getFieldValue(`r${key}`))
  })
}

function clearPermanentAddress() {
  ADDRESS_KEYS.forEach((key) => {
    setFieldValue(`p${key}`, '')
  })
}

watch(residentialSnapshot, () => {
  if (sameAsResidential.value) {
    copyResidentialToPermanent()
  }
})

function onSameAsResidentialToggle(checked) {
  if (checked) {
    copyResidentialToPermanent()
  } else {
    clearPermanentAddress()
  }
}

function onResidentialRegionChange({ value }) {
  setFieldValue('rprovince', '')
  setFieldValue('rcity', '')
  setFieldValue('rbarangay', '')
  if (value) lookupStore.fetchProvinces(getAddressLabel(value))
}

function onResidentialProvinceChange({ value }) {
  setFieldValue('rcity', '')
  setFieldValue('rbarangay', '')
  if (value) lookupStore.fetchMunicipalities(getAddressLabel(value), residentialRegion.value)
}

function onResidentialCityChange({ value }) {
  setFieldValue('rbarangay', '')
  if (value) lookupStore.fetchBarangays(getAddressLabel(value), residentialProvince.value)
}

function onPermanentRegionChange({ value }) {
  setFieldValue('pprovince', '')
  setFieldValue('pcity', '')
  setFieldValue('pbarangay', '')
  if (value) lookupStore.fetchProvinces(getAddressLabel(value))
}

function onPermanentProvinceChange({ value }) {
  setFieldValue('pcity', '')
  setFieldValue('pbarangay', '')
  if (value) lookupStore.fetchMunicipalities(getAddressLabel(value), permanentRegion.value)
}

function onPermanentCityChange({ value }) {
  setFieldValue('pbarangay', '')
  if (value) lookupStore.fetchBarangays(getAddressLabel(value), permanentProvince.value)
}
</script>

<style scoped>
.divider-soft {
  background-color: #e5e7eb;
}
</style>
