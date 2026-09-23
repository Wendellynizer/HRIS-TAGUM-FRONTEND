<template>
  <div class="inline-address-block relative-position">
    <!-- View Mode -->
    <div
      v-if="!isEditing"
      class="view-mode-container q-pa-sm rounded-borders cursor-pointer"
      @click="startEdit"
    >
      <!-- Residential Address -->
      <div class="row items-center q-mb-sm justify-between">
        <div class="text-subtitle2 text-weight-bold text-uppercase text-primary">
          <q-icon name="home" size="18px" class="q-mr-xs" /> Residential Address
        </div>
        <q-btn flat round dense icon="edit" size="sm" color="grey-7" class="edit-hover-btn" />
      </div>

      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Region</span>
            <p class="field-value">{{ modelValue.personal_addt?.rregion || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Province</span>
            <p class="field-value">{{ modelValue.personal_addt?.rprovince || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">City / Municipality</span>
            <p class="field-value">{{ modelValue.personal_addt?.rcity || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Barangay</span>
            <p class="field-value">{{ modelValue.personal_addt?.rbarangay || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Subdivision / Village</span>
            <p class="field-value">{{ modelValue.personal_addt?.rsubdivision || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Street / Purok</span>
            <p class="field-value">{{ modelValue.personal_addt?.rstreet || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">House / Block / Lot No.</span>
            <p class="field-value">{{ modelValue.personal_addt?.rhouse || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Zip Code</span>
            <p class="field-value font-mono">{{ modelValue.personal_addt?.rzip || '-' }}</p>
          </div>
        </div>
      </div>

      <q-separator class="q-my-md divider-soft" />

      <!-- Permanent Address -->
      <div class="row items-center q-mb-sm">
        <div class="text-subtitle2 text-weight-bold text-uppercase text-primary">
          <q-icon name="location_city" size="18px" class="q-mr-xs" /> Permanent Address
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Region</span>
            <p class="field-value">{{ modelValue.personal_addt?.pregion || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Province</span>
            <p class="field-value">{{ modelValue.personal_addt?.pprovince || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">City / Municipality</span>
            <p class="field-value">{{ modelValue.personal_addt?.pcity || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Barangay</span>
            <p class="field-value">{{ modelValue.personal_addt?.pbarangay || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Subdivision / Village</span>
            <p class="field-value">{{ modelValue.personal_addt?.psubdivision || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Street / Purok</span>
            <p class="field-value">{{ modelValue.personal_addt?.pstreet || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">House / Block / Lot No.</span>
            <p class="field-value">{{ modelValue.personal_addt?.phouse || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-md-4">
          <div class="data-field">
            <span class="field-label">Zip Code</span>
            <p class="field-value font-mono">{{ modelValue.personal_addt?.pzip || '-' }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Mode -->
    <div v-else class="q-pa-sm q-mb-md">
      <q-form @submit="save">
        <!-- Residential Address Edit -->
        <div class="row items-center q-mb-sm justify-between">
          <div class="text-subtitle2 text-weight-bold text-uppercase text-primary">
            <q-icon name="home" size="18px" class="q-mr-xs" /> Residential Address
          </div>
        </div>

        <div class="row q-col-gutter-sm q-mb-md">
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Region <span class="text-negative">*</span></span>
              <q-select
                v-model="draftAddt.rregion"
                :options="regions"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.rregion)"
                emit-value
                map-options
                outlined
                dense
                hide-bottom-space
                :rules="requiredRules"
                class="inline-q-input"
                @update:model-value="onResidentialRegionChange"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Province <span class="text-negative">*</span></span>
              <q-select
                v-model="draftAddt.rprovince"
                :options="residentialProvinces"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.rprovince)"
                emit-value
                map-options
                :disable="!draftAddt.rregion"
                outlined
                dense
                hide-bottom-space
                :rules="requiredRules"
                class="inline-q-input"
                @update:model-value="onResidentialProvinceChange"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label"
                >City / Municipality <span class="text-negative">*</span></span
              >
              <q-select
                v-model="draftAddt.rcity"
                :options="residentialCities"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.rcity)"
                emit-value
                map-options
                :disable="!draftAddt.rprovince"
                outlined
                dense
                hide-bottom-space
                :rules="requiredRules"
                class="inline-q-input"
                @update:model-value="onResidentialMunicipalityChange"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Barangay <span class="text-negative">*</span></span>
              <q-select
                v-model="draftAddt.rbarangay"
                :options="residentialBarangays"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.rbarangay)"
                emit-value
                map-options
                :disable="!draftAddt.rcity"
                outlined
                dense
                hide-bottom-space
                :rules="requiredRules"
                class="inline-q-input"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Subdivision / Village</span>
              <q-input
                v-model="draftAddt.rsubdivision"
                @update:model-value="
                  (val) =>
                    (draftAddt.rsubdivision = typeof val === 'string' ? val.toUpperCase() : val)
                "
                outlined
                dense
                hide-bottom-space
                class="inline-q-input"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Street / Purok</span>
              <q-input
                v-model="draftAddt.rstreet"
                @update:model-value="
                  (val) => (draftAddt.rstreet = typeof val === 'string' ? val.toUpperCase() : val)
                "
                outlined
                dense
                hide-bottom-space
                class="inline-q-input"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">House / Block / Lot No.</span>
              <q-input
                v-model="draftAddt.rhouse"
                @update:model-value="
                  (val) => (draftAddt.rhouse = typeof val === 'string' ? val.toUpperCase() : val)
                "
                outlined
                dense
                hide-bottom-space
                class="inline-q-input"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Zip Code <span class="text-negative">*</span></span>
              <q-input
                v-model="draftAddt.rzip"
                type="number"
                @keydown="preventInvalidNumberChars"
                outlined
                dense
                hide-bottom-space
                :rules="requiredRules"
                class="inline-q-input"
              />
            </div>
          </div>
        </div>

        <q-separator class="q-my-md divider-soft" />

        <!-- Permanent Address Edit -->
        <div class="row items-center q-mb-sm justify-between">
          <div class="text-subtitle2 text-weight-bold text-uppercase text-primary">
            <q-icon name="location_city" size="18px" class="q-mr-xs" /> Permanent Address
          </div>
          <q-checkbox
            v-model="sameAsResidential"
            label="Same as Residential Address"
            dense
            size="sm"
            @update:model-value="copyResidential"
            class="text-caption text-weight-medium q-ml-auto"
          />
        </div>

        <div class="row q-col-gutter-sm q-mb-md">
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Region <span class="text-negative">*</span></span>
              <q-select
                v-model="draftAddt.pregion"
                :options="regions"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.pregion)"
                emit-value
                map-options
                outlined
                dense
                hide-bottom-space
                :disable="sameAsResidential"
                class="inline-q-input"
                :rules="requiredRules"
                @update:model-value="onPermRegionChange"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Province <span class="text-negative">*</span></span>
              <q-select
                v-model="draftAddt.pprovince"
                :options="permanentProvinces"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.pprovince)"
                emit-value
                map-options
                :disable="!draftAddt.pregion || sameAsResidential"
                outlined
                dense
                hide-bottom-space
                class="inline-q-input"
                :rules="requiredRules"
                @update:model-value="onPermProvinceChange"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label"
                >City / Municipality <span class="text-negative">*</span></span
              >
              <q-select
                v-model="draftAddt.pcity"
                :options="permanentCities"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.pcity)"
                emit-value
                map-options
                :disable="!draftAddt.pprovince || sameAsResidential"
                outlined
                dense
                hide-bottom-space
                class="inline-q-input"
                :rules="requiredRules"
                @update:model-value="onPermCityChange"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Barangay <span class="text-negative">*</span></span>
              <q-select
                v-model="draftAddt.pbarangay"
                :options="permanentBarangays"
                :option-label="getAddressLabel"
                :option-value="getAddressLabel"
                :display-value="getAddressLabel(draftAddt.pbarangay)"
                emit-value
                map-options
                :disable="!draftAddt.pcity || sameAsResidential"
                outlined
                dense
                hide-bottom-space
                class="inline-q-input"
                :rules="requiredRules"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Subdivision / Village</span>
              <q-input
                v-model="draftAddt.psubdivision"
                @update:model-value="
                  (val) =>
                    (draftAddt.psubdivision = typeof val === 'string' ? val.toUpperCase() : val)
                "
                outlined
                dense
                hide-bottom-space
                :readonly="sameAsResidential"
                class="inline-q-input"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Street / Purok</span>
              <q-input
                v-model="draftAddt.pstreet"
                @update:model-value="
                  (val) => (draftAddt.pstreet = typeof val === 'string' ? val.toUpperCase() : val)
                "
                outlined
                dense
                hide-bottom-space
                :readonly="sameAsResidential"
                class="inline-q-input"
              />
            </div>
          </div>

          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">House / Block / Lot No.</span>
              <q-input
                v-model="draftAddt.phouse"
                @update:model-value="
                  (val) => (draftAddt.phouse = typeof val === 'string' ? val.toUpperCase() : val)
                "
                outlined
                dense
                hide-bottom-space
                :readonly="sameAsResidential"
                class="inline-q-input"
              />
            </div>
          </div>
          <div class="col-12 col-md-4">
            <div class="inline-input-wrapper">
              <span class="field-label">Zip Code <span class="text-negative">*</span></span>
              <q-input
                v-model="draftAddt.pzip"
                type="number"
                @keydown="preventInvalidNumberChars"
                outlined
                dense
                hide-bottom-space
                :readonly="sameAsResidential"
                class="inline-q-input"
                :rules="requiredRules"
              />
            </div>
          </div>
        </div>

        <div class="row justify-end q-mt-md q-gutter-x-sm">
          <q-btn
            flat
            round
            dense
            icon="check"
            color="positive"
            size="sm"
            type="submit"
            :loading="saving"
          >
            <q-tooltip>Save</q-tooltip>
          </q-btn>
          <q-btn
            flat
            round
            dense
            icon="close"
            color="negative"
            size="sm"
            @click="cancelEdit"
            :disable="saving"
          >
            <q-tooltip>Cancel</q-tooltip>
          </q-btn>
        </div>
      </q-form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import pdsService from '@/services/pdsService'
import { useLookupStore } from '@/stores/lookupStore'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'
import { useInlineField } from '@/composables/useInlineField'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})

const $q = useQuasar()
const lookupStore = useLookupStore()

const instanceId = Symbol('inline-address-block')
const { setActive, clearActive } = useInlineField(instanceId)

const isEditing = ref(false)
const saving = ref(false)
const sameAsResidential = ref(false)

const draftAddt = ref({})

const requiredRules = [(val) => !!val || VALIDATION_ERROR_MESSAGE]

function preventInvalidNumberChars(e) {
  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
    e.preventDefault()
  }
}

// Computed dropdown options
const regions = computed(() => lookupStore.regions)

const residentialProvinces = computed(() => {
  const regionName = draftAddt.value?.rregion
  return regionName ? lookupStore.provincesByRegion[regionName] || [] : []
})

const residentialCities = computed(() => {
  const rprovince = draftAddt.value?.rprovince
  const rregion = draftAddt.value?.rregion
  if (!rprovince) return []
  return (
    lookupStore.municipalitiesByProvince[`${rregion}:${rprovince}`] ||
    lookupStore.municipalitiesByProvince[rprovince] ||
    []
  )
})

const residentialBarangays = computed(() => {
  const rcity = draftAddt.value?.rcity
  const rprovince = draftAddt.value?.rprovince
  if (!rcity) return []
  return (
    lookupStore.barangaysByMunicipality[`${rprovince}:${rcity}`] ||
    lookupStore.barangaysByMunicipality[rcity] ||
    []
  )
})

const permanentProvinces = computed(() => {
  const regionName = draftAddt.value?.pregion
  return regionName ? lookupStore.provincesByRegion[regionName] || [] : []
})

const permanentCities = computed(() => {
  const pprovince = draftAddt.value?.pprovince
  const pregion = draftAddt.value?.pregion
  if (!pprovince) return []
  return (
    lookupStore.municipalitiesByProvince[`${pregion}:${pprovince}`] ||
    lookupStore.municipalitiesByProvince[pprovince] ||
    []
  )
})

const permanentBarangays = computed(() => {
  const pcity = draftAddt.value?.pcity
  const pprovince = draftAddt.value?.pprovince
  if (!pcity) return []
  return (
    lookupStore.barangaysByMunicipality[`${pprovince}:${pcity}`] ||
    lookupStore.barangaysByMunicipality[pcity] ||
    []
  )
})

function getAddressLabel(val) {
  if (!val) return undefined
  return val.region_name || val.province_name || val.municipality_name || val.barangay_name || val
}

// Cascading change handlers
function onResidentialRegionChange(region) {
  draftAddt.value.rprovince = ''
  draftAddt.value.rcity = ''
  draftAddt.value.rbarangay = ''
  if (region) {
    lookupStore.fetchProvinces(region)
  }
}

function onResidentialProvinceChange(province) {
  draftAddt.value.rcity = ''
  draftAddt.value.rbarangay = ''
  if (province) {
    lookupStore.fetchMunicipalities(province, draftAddt.value.rregion)
  }
}

function onResidentialMunicipalityChange(city) {
  draftAddt.value.rbarangay = ''
  if (city) {
    lookupStore.fetchBarangays(city, draftAddt.value.rprovince)
  }
}

function onPermRegionChange(region) {
  draftAddt.value.pprovince = ''
  draftAddt.value.pcity = ''
  draftAddt.value.pbarangay = ''
  if (region) {
    lookupStore.fetchProvinces(region)
  }
}

function onPermProvinceChange(province) {
  draftAddt.value.pcity = ''
  draftAddt.value.pbarangay = ''
  if (province) {
    lookupStore.fetchMunicipalities(province, draftAddt.value.pregion)
  }
}

function onPermCityChange(city) {
  draftAddt.value.pbarangay = ''
  if (city) {
    lookupStore.fetchBarangays(city, draftAddt.value.pprovince)
  }
}

// "Same as Residential" logic
function copyResidential(isSame) {
  if (isSame) {
    draftAddt.value.pregion = draftAddt.value.rregion || ''
    draftAddt.value.pprovince = draftAddt.value.rprovince || ''
    draftAddt.value.pcity = draftAddt.value.rcity || ''
    draftAddt.value.pbarangay = draftAddt.value.rbarangay || ''
    draftAddt.value.psubdivision = draftAddt.value.rsubdivision || ''
    draftAddt.value.pstreet = draftAddt.value.rstreet || ''
    draftAddt.value.phouse = draftAddt.value.rhouse || ''
    draftAddt.value.pzip = draftAddt.value.rzip || ''
  }
}

// Synchronize permanent address if "Same as Residential" is checked and residential changes
watch(
  () => draftAddt.value,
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

function startEdit() {
  setActive(cancelEdit)
  draftAddt.value = JSON.parse(JSON.stringify(props.modelValue.personal_addt || {}))
  sameAsResidential.value = false // Reset toggle on each edit start

  // Prefetch lookup data if fields have values
  if (draftAddt.value.rregion) lookupStore.fetchProvinces(draftAddt.value.rregion)
  if (draftAddt.value.rprovince)
    lookupStore.fetchMunicipalities(draftAddt.value.rprovince, draftAddt.value.rregion)
  if (draftAddt.value.rcity)
    lookupStore.fetchBarangays(draftAddt.value.rcity, draftAddt.value.rprovince)

  if (draftAddt.value.pregion) lookupStore.fetchProvinces(draftAddt.value.pregion)
  if (draftAddt.value.pprovince)
    lookupStore.fetchMunicipalities(draftAddt.value.pprovince, draftAddt.value.pregion)
  if (draftAddt.value.pcity)
    lookupStore.fetchBarangays(draftAddt.value.pcity, draftAddt.value.pprovince)

  isEditing.value = true
}

function cancelEdit() {
  isEditing.value = false
  clearActive()
}

onBeforeUnmount(() => {
  clearActive()
})

async function save() {
  if (!props.recordId) return

  saving.value = true
  try {
    const payload = {
      personal_addt: { ...draftAddt.value },
    }

    await pdsService.update(props.recordId, payload)

    // Update local state without reload
    if (props.modelValue && props.modelValue.personal_addt) {
      Object.assign(props.modelValue.personal_addt, draftAddt.value)

      const r = draftAddt.value
      const addressParts = [
        r.rhouse,
        r.rstreet,
        r.rsubdivision,
        r.rbarangay,
        r.rcity,
        r.rprovince,
      ].filter((p) => p && String(p).trim() !== '')

      props.modelValue.address = addressParts.join(', ')
    }

    $q.notify({
      type: 'positive',
      message: 'Address updated successfully',
      position: 'top',
      timeout: 1500,
    })
    cancelEdit()
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err.message || 'Failed to update address',
      position: 'top',
      timeout: 3000,
    })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.view-mode-container {
  border: 1px solid transparent;
  transition: all 0.2s ease;
}

.view-mode-container:hover {
  background: #f8fafc;
  border-color: #e2e8f0;
}

.edit-hover-btn {
  opacity: 0;
  transition: opacity 0.2s ease;
}

.view-mode-container:hover .edit-hover-btn {
  opacity: 1;
}

.edit-mode-container {
  border: 1px solid #1976d2;
}

.divider-soft {
  background-color: #e5e7eb;
}

/* Data Fields Formatting for View Mode */
.data-field {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  min-height: auto;
  display: flex;
  flex-direction: column;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.5px;
  color: #64748b;
  margin-bottom: 3px;
}

.field-value {
  font-size: 14.5px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

/* Custom Editable Inputs Style */
.inline-input-wrapper {
  width: 100%;
  padding: 2px 4px;
  display: flex;
  flex-direction: column;
}

.inline-q-input {
  margin-bottom: 0 !important;
}

.inline-q-input :deep(.q-field__bottom) {
  display: none !important;
}

.inline-q-input :deep(.q-field__control) {
  background: #ffffff;
  min-height: 32px !important;
  height: 32px !important;
  padding: 0 6px !important;
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.inline-q-input :deep(.q-field__control-container) {
  height: 100%;
  display: flex;
  align-items: center;
}

.inline-q-input :deep(.q-field__native) {
  font-size: 13.5px;
  min-height: auto !important;
  height: 100% !important;
  padding: 0 !important;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.inline-q-input :deep(.q-field__append) {
  min-height: auto !important;
  height: 100% !important;
  padding-left: 4px;
  display: flex;
  align-items: center;
}
</style>
