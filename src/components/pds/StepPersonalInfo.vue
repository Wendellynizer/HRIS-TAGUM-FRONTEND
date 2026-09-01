<template>
  <div v-if="modelValue && modelValue.personal_addt" class="step-personal-info q-gutter-y-md">
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Personal Information</div>
      </q-card-section>
      <q-separator />

      <q-card-section class="q-gutter-y-md q-pt-md">
        <!-- Names -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.surname"
              label="SURNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field"
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.firstname"
              label="FIRSTNAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              hide-bottom-space
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.middlename"
              label="MIDDLENAME"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field"
            />
          </div>
        </div>

        <!-- Birth -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-6">
            <q-input
              v-model="modelValue.birthdate"
              type="date"
              label="Date of Birth"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>

          <div class="col-12 col-md-6">
            <q-input
              v-model="modelValue.birth_place"
              label="PLACE OF BIRTH"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field"
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
        </div>

        <!-- Sex & Civil Status -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-6">
            <q-select
              v-model="modelValue.sex"
              :options="SEX_OPTIONS"
              label="Sex"
              outlined
              dense
              :readonly="readonly"
              hide-bottom-space
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>

          <div class="col-12 col-md-6">
            <q-select
              v-model="modelValue.civil_status"
              :options="CIVIL_STATUS_OPTIONS"
              label="Civil Status"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
        </div>

        <!-- Gender Preference, Height, Weight -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-6">
            <q-select
              v-model="modelValue.personal_addt.gender"
              :options="GENDER_PREFERENCE_OPTIONS"
              label="Gender Preference"
              outlined
              dense
              :readonly="readonly"
              hide-bottom-space
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="modelValue.heights"
              type="number"
              step="0.01"
              label="Height (m)"
              outlined
              dense
              :readonly="readonly"
              hide-bottom-space
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <q-input
              v-model.number="modelValue.weights"
              type="number"
              step="0.1"
              label="Weight (kg)"
              outlined
              dense
              :readonly="readonly"
              hide-bottom-space
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
        </div>

        <!-- Blood type, Telephone, Cellphone, Email -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-sm-6 col-md-2">
            <q-select
              v-model="modelValue.blood_type"
              :options="BLOOD_TYPE_OPTIONS"
              label="BLOOD TYPE"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-2">
            <q-input
              v-model="modelValue.tel_no"
              label="Telephone Number"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.mobile_no"
              label="Cellphone Number"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              type="email"
              v-model="modelValue.personal_addt.email_add"
              label="Email Address"
              debounce="500"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
              :rules="[
                (val) =>
                  !val ||
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ||
                  'Please enter a valid email address',
              ]"
            />
          </div>
        </div>

        <q-separator />

        <!-- Government IDs Row 1 -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.gsis_no"
              label="GSIS ID NO."
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.pagibig_no"
              label="PAGIBIG ID NO."
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.phealth_no"
              label="PHILHEALTH ID NO."
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
        </div>

        <!-- Government IDs Row 2 -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-12 col-md-4">
            <q-input
              v-model="modelValue.sss_no"
              label="SSS NO."
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>

          <div class="col-12 col-12 col-md-4">
            <q-input
              v-model="modelValue.tin_no"
              label="TIN NO."
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>

          <div class="col-12 col-12 col-md-4">
            <q-input
              v-model="modelValue.control_no"
              label="AGENCY EMPLOYEE NO."
              outlined
              dense
              readonly
              class="pds-field"
            />
          </div>
        </div>

        <q-separator />

        <!-- Citizenship -->
        <div class="row q-col-gutter-sm items-center">
          <div class="col-12 col-md-6">
            <q-select
              v-model="modelValue.citizenship"
              :options="CITIZENSHIP_OPTIONS"
              label="Citizenship"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>

          <!-- If Filipino: show by birth / by naturalization -->
          <div
            v-if="modelValue.citizenship === 'FILIPINO'"
            class="col-12 col-md-6 row items-center q-gutter-md q-pl-sm"
          >
            <q-radio
              v-model="modelValue.personal_addt.citizenship_status"
              val="byBirth"
              label="by birth"
              :disable="readonly"
            />
            <q-radio
              v-model="modelValue.personal_addt.citizenship_status"
              val="byNaturalization"
              label="by naturalization"
              :disable="readonly"
            />
          </div>

          <!-- If Dual Citizenship: show country input on right -->
          <div v-else-if="modelValue.citizenship === 'DUAL CITIZENSHIP'" class="col-12 col-md-6">
            <q-input
              v-model="modelValue.personal_addt.birth_country"
              label="PLEASE INDICATE COUNTRY"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field"
            />
          </div>
        </div>

        <!-- If Filipino and by naturalization: show country input below -->
        <div
          v-if="
            modelValue.citizenship === 'FILIPINO' &&
            modelValue.personal_addt.citizenship_status === 'byNaturalization'
          "
          class="row q-col-gutter-sm"
        >
          <div class="col-12 col-md-6">
            <q-input
              v-model="modelValue.personal_addt.birth_country"
              label="PLEASE INDICATE COUNTRY"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field"
            />
          </div>
        </div>

        <!-- Religious Sector -->
        <div class="text-subtitle2 text-weight-bold">Religion</div>
        <div class="row q-col-gutter-sm items-center">
          <div
            :class="
              selectedReligion === 'OTHER RELIGIOUS AFFILIATIONS' ? 'col-12 col-md-6' : 'col-12'
            "
          >
            <q-select
              v-model="selectedReligion"
              :options="RELIGION_OPTIONS"
              label="Religious Sector"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              class="pds-field full-width"
              @update:model-value="onReligionSelect"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>

          <div v-if="selectedReligion === 'OTHER RELIGIOUS AFFILIATIONS'" class="col-12 col-md-6">
            <q-input
              v-model="customReligion"
              label="OTHER RELIGIOUS AFFILIATIONS"
              outlined
              dense
              :readonly="readonly"
              class="pds-field upper-field full-width"
              hide-bottom-space
              @update:model-value="onCustomReligionInput"
              :rules="
                selectedReligion === 'OTHER RELIGIOUS AFFILIATIONS'
                  ? [(val) => !!val || VALIDATION_ERROR_MESSAGE]
                  : []
              "
            />
          </div>
        </div>

        <!-- Residential Address -->
        <q-separator class="q-my-sm" />

        <div class="text-subtitle2 text-weight-bold">Residential Address:</div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rregion"
              :options="residentialAddr.state.regions"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.region_name || opt?.name || opt?.region_description || ''
                    : opt || ''
              "
              :option-value="
                (opt) => (typeof opt === 'object' ? opt?.region_name || opt?.name || '' : opt || '')
              "
              emit-value
              map-options
              label="Region"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              class="pds-field"
              @update:model-value="onResidentialRegionChange"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rprovince"
              :options="residentialAddr.state.provinces"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.province_name || opt?.name || opt?.province || ''
                    : opt || ''
              "
              :option-value="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.province_name || opt?.name || opt?.province || ''
                    : opt || ''
              "
              emit-value
              map-options
              :disable="
                modelValue.personal_addt.rregion == null || modelValue.personal_addt.rregion === ''
              "
              label="Province"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              class="pds-field"
              @update:model-value="onResidentialProvinceChange"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rcity"
              :options="residentialAddr.state.cities"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.municipality_name ||
                      opt?.city_name ||
                      opt?.name ||
                      opt?.municipality ||
                      ''
                    : opt || ''
              "
              :option-value="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.municipality_name ||
                      opt?.city_name ||
                      opt?.name ||
                      opt?.municipality ||
                      ''
                    : opt || ''
              "
              emit-value
              map-options
              :disable="
                modelValue.personal_addt.rprovince == null ||
                modelValue.personal_addt.rprovince === ''
              "
              label="City/Municipality"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              class="pds-field"
              @update:model-value="onResidentialCityChange"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.rbarangay"
              :options="residentialAddr.state.barangays"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.barangay_name || opt?.name || opt?.barangay || ''
                    : opt || ''
              "
              :option-value="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.barangay_name || opt?.name || opt?.barangay || ''
                    : opt || ''
              "
              emit-value
              map-options
              :disable="
                modelValue.personal_addt.rcity == null || modelValue.personal_addt.rcity === ''
              "
              label="Barangay"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              class="pds-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.rsubdivision"
              label="Subdivision/Village"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.rstreet"
              label="Street/Purok"
              outlined
              dense
              :readonly="readonly"
              class="pds-field"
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
              :readonly="readonly"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.rzip"
              label="Zip Code"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
        </div>

        <!-- Permanent Address -->
        <q-separator class="q-my-sm" />
        <div class="row items-center justify-between">
          <div class="text-subtitle2 text-weight-bold">Permanent Address:</div>
          <q-checkbox
            v-model="sameAsResidential"
            label="Same as Residential Address"
            :disable="readonly"
            dense
            @update:model-value="copyResidential"
          />
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pregion"
              :options="permanentAddr.state.regions"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.region_name || opt?.name || opt?.region_description || ''
                    : opt || ''
              "
              :option-value="
                (opt) => (typeof opt === 'object' ? opt?.region_name || opt?.name || '' : opt || '')
              "
              emit-value
              map-options
              label="Region"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly || sameAsResidential"
              :disable="sameAsResidential"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              @update:model-value="onPermRegionChange"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pprovince"
              :options="permanentAddr.state.provinces"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.province_name || opt?.name || opt?.province || ''
                    : opt || ''
              "
              :option-value="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.province_name || opt?.name || opt?.province || ''
                    : opt || ''
              "
              emit-value
              map-options
              :disable="
                modelValue.personal_addt.pregion == null ||
                modelValue.personal_addt.pregion === '' ||
                sameAsResidential
              "
              label="Province"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly || sameAsResidential"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              @update:model-value="onPermProvinceChange"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pcity"
              :options="permanentAddr.state.cities"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.municipality_name ||
                      opt?.city_name ||
                      opt?.name ||
                      opt?.municipality ||
                      ''
                    : opt || ''
              "
              :option-value="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.municipality_name ||
                      opt?.city_name ||
                      opt?.name ||
                      opt?.municipality ||
                      ''
                    : opt || ''
              "
              emit-value
              map-options
              :disable="
                modelValue.personal_addt.pprovince == null ||
                modelValue.personal_addt.pprovince === '' ||
                sameAsResidential
              "
              label="City/Municipality"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly || sameAsResidential"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              @update:model-value="onPermCityChange"
            />
          </div>
        </div>

        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-select
              v-model="modelValue.personal_addt.pbarangay"
              :options="permanentAddr.state.barangays"
              :option-label="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.barangay_name || opt?.name || opt?.barangay || ''
                    : opt || ''
              "
              :option-value="
                (opt) =>
                  typeof opt === 'object'
                    ? opt?.barangay_name || opt?.name || opt?.barangay || ''
                    : opt || ''
              "
              emit-value
              map-options
              :disable="
                modelValue.personal_addt.pcity == null ||
                modelValue.personal_addt.pcity === '' ||
                sameAsResidential
              "
              label="Barangay"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly || sameAsResidential"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.psubdivision"
              label="Subdivision/Village"
              outlined
              dense
              :readonly="readonly || sameAsResidential"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.pstreet"
              label="Street/Purok"
              outlined
              dense
              :readonly="readonly || sameAsResidential"
              class="pds-field"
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
              :readonly="readonly || sameAsResidential"
              class="pds-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.pzip"
              label="Zip Code"
              outlined
              dense
              hide-bottom-space
              :readonly="readonly || sameAsResidential"
              class="pds-field"
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
        </div>
      </q-card-section>
    </q-card>
  </div>
</template>

<script setup>
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'
import {
  SEX_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
  BLOOD_TYPE_OPTIONS,
  CITIZENSHIP_OPTIONS,
  RELIGION_OPTIONS,
} from '@/constants/pdsOptions'
import { useAddressLookup } from '@/composables/useAddressLookup'
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

// TODO: find a way to dedup api callings
// Address Lookups for Residential and Permanent
const residentialAddr = useAddressLookup('r')
const permanentAddr = useAddressLookup('p')

onMounted(() => {
  if (props.modelValue?.personal_addt) {
    residentialAddr.populateAll(props.modelValue.personal_addt)
    permanentAddr.populateAll(props.modelValue.personal_addt)
  }
})

watch(
  () => [
    props.modelValue?.id,
    props.modelValue?.personal_addt?.rregion,
    props.modelValue?.personal_addt?.rprovince,
    props.modelValue?.personal_addt?.rcity,
    props.modelValue?.personal_addt?.pregion,
    props.modelValue?.personal_addt?.pprovince,
    props.modelValue?.personal_addt?.pcity,
  ],
  () => {
    if (props.modelValue?.personal_addt) {
      residentialAddr.populateAll(props.modelValue.personal_addt)
      permanentAddr.populateAll(props.modelValue.personal_addt)
    }
  },
  { immediate: true },
)

function onResidentialRegionChange(val) {
  console.log(val)
  residentialAddr.onRegionChange(val, props.modelValue?.personal_addt)
}

function onResidentialProvinceChange(val) {
  residentialAddr.onProvinceChange(val, props.modelValue?.personal_addt)
}

function onResidentialCityChange(val) {
  residentialAddr.onCityChange(val, props.modelValue?.personal_addt)
}

function onPermRegionChange(val) {
  permanentAddr.onRegionChange(val, props.modelValue?.personal_addt)
}

function onPermProvinceChange(val) {
  permanentAddr.onProvinceChange(val, props.modelValue?.personal_addt)
}

function onPermCityChange(val) {
  permanentAddr.onCityChange(val, props.modelValue?.personal_addt)
}

// Religion logic
const selectedReligion = ref('')
const customReligion = ref('')

function syncReligionFromProp() {
  const currentVal = props.modelValue?.religion || ''
  if (!currentVal) {
    selectedReligion.value = ''
    customReligion.value = ''
  } else if (
    RELIGION_OPTIONS.includes(currentVal) &&
    currentVal !== 'OTHER RELIGIOUS AFFILIATIONS'
  ) {
    selectedReligion.value = currentVal
    customReligion.value = ''
  } else {
    selectedReligion.value = 'OTHER RELIGIOUS AFFILIATIONS'
    customReligion.value = currentVal === 'OTHER RELIGIOUS AFFILIATIONS' ? '' : currentVal
  }
}

watch(
  () => props.modelValue?.religion,
  () => {
    syncReligionFromProp()
  },
  { immediate: true },
)

function onReligionSelect(val) {
  if (val !== 'OTHER RELIGIOUS AFFILIATIONS') {
    if (props.modelValue) props.modelValue.religion = val
    customReligion.value = ''
  } else {
    if (props.modelValue) {
      props.modelValue.religion = customReligion.value || 'OTHER RELIGIOUS AFFILIATIONS'
    }
  }
}

function onCustomReligionInput(val) {
  if (props.modelValue) {
    props.modelValue.religion = val || 'OTHER RELIGIOUS AFFILIATIONS'
  }
}

// Same as Residential logic
const sameAsResidential = ref(false)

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

    permanentAddr.state.provinces = [...residentialAddr.state.provinces]
    permanentAddr.state.cities = [...residentialAddr.state.cities]
    permanentAddr.state.barangays = [...residentialAddr.state.barangays]
  }
}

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
</script>

<style scoped>
.section-title {
  color: #2c3e50;
  letter-spacing: 0.5px;
}
.pds-field :deep(.q-field__control) {
  background: #f8fafc;
}
</style>
