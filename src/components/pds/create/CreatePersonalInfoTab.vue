<template>
  <div v-if="modelValue && modelValue.personal_addt">
    <div class="q-gutter-y-md">
      <!-- Basic info -->
      <div class="row q-col-gutter-md">
        <PDSSectionTitle title="Basic Information" icon="person" class="col-12" />

        <!-- Left Column: Photo -->
        <div class="col-12 col-md-3">
          <input
            ref="photoInput"
            type="file"
            accept="image/*"
            style="display: none"
            @change="onPhotoSelected"
          />

          <div
            class="pds-photo-box flex flex-center relative-position cursor-pointer full-width"
            @click="triggerPhotoUpload"
          >
            <img
              v-if="modelValue.profile_pic"
              :src="modelValue.profile_pic"
              alt="PDS Photo"
              class="pds-photo-img"
            />
            <div v-else class="text-center text-grey-5 q-pa-sm">
              <q-icon name="account_box" size="56px" />
              <div class="text-caption text-grey-6 text-weight-medium">No Photo</div>
            </div>

            <q-btn
              v-if="!modelValue.profile_pic"
              class="absolute-bottom-right edit-photo-btn q-ma-sm"
              icon="edit"
              color="primary"
              size="sm"
              padding="sm"
              @click.stop="triggerPhotoUpload"
            />

            <q-btn
              v-if="modelValue.profile_pic"
              round
              dense
              color="negative"
              icon="close"
              size="xs"
              class="absolute-top-right q-ma-xs"
              @click.stop="removePhoto"
            >
              <q-tooltip>Remove Picture</q-tooltip>
            </q-btn>
          </div>

          <div class="text-center text-caption text-grey-6">Accepts .jpg, .jpeg, .png only</div>
          <div class="text-center text-caption text-grey-6">max 5MB</div>
        </div>

        <!-- Right Column: Fields -->
        <div class="col-12 col-md-9">
          <!-- Row 1: Names -->
          <div class="row q-col-gutter-sm">
            <div class="col-12 col-md-4">
              <q-input
                v-model="modelValue.surname"
                label="Surname"
                outlined
                dense
                class="pds-field upper-field"
                hide-bottom-space
                :rules="requiredRules"
              />
            </div>

            <div class="col-12 col-md-4">
              <q-input
                v-model="modelValue.firstname"
                label="First Name"
                outlined
                dense
                class="pds-field upper-field"
                :rules="requiredRules"
                hide-bottom-space
              />
            </div>

            <div class="col-12 col-md-4">
              <q-input
                v-model="modelValue.middlename"
                label="Middle Name"
                outlined
                dense
                class="pds-field upper-field"
              />
            </div>
          </div>

          <!-- Maiden Name (for Married Females) -->
          <div class="row q-col-gutter-sm q-mt-xs">
            <div class="col-12">
              <q-input
                v-model="modelValue.maidenname"
                label="Maiden Name"
                outlined
                dense
                class="pds-field upper-field"
                hide-bottom-space
                :rules="requiredRules"
                :disable="!(modelValue.sex === 'FEMALE' && modelValue.civil_status === 'MARRIED')"
              />
              <q-tooltip
                v-if="!(modelValue.sex === 'FEMALE' && modelValue.civil_status === 'MARRIED')"
                anchor="top middle"
              >
                Enables for FEMALE and MARRIED
              </q-tooltip>
            </div>
          </div>

          <!-- Row 2: Birth -->
          <div class="row q-col-gutter-sm q-mt-xs">
            <div class="col-12 col-md-6">
              <q-input
                v-model="modelValue.birthdate"
                type="date"
                label="Date of Birth"
                outlined
                dense
                class="pds-field upper-field"
                hide-bottom-space
                :rules="requiredRules"
              />
            </div>

            <div class="col-12 col-md-6">
              <q-input
                v-model="modelValue.birth_place"
                label="Place of Birth"
                outlined
                dense
                class="pds-field upper-field"
                hide-bottom-space
                :rules="requiredRules"
              />
            </div>
          </div>

          <!-- Row 3: Sex & Civil Status -->
          <div class="row q-col-gutter-sm q-mt-xs">
            <div class="col-12 col-md-4">
              <q-field
                stack-label
                borderless
                dense
                hide-bottom-space
                :rules="requiredRules"
                v-model="modelValue.sex"
              >
                <template v-slot:control>
                  <div class="q-gutter-sm row items-center full-width">
                    <q-radio
                      v-for="opt in SEX_OPTIONS"
                      :key="opt"
                      v-model="modelValue.sex"
                      :val="opt"
                      :label="opt"
                      dense
                    />
                  </div>
                </template>
              </q-field>
            </div>

            <div class="col-12 col-md-4">
              <q-select
                v-model="modelValue.civil_status"
                :options="CIVIL_STATUS_OPTIONS"
                label="Civil Status"
                outlined
                dense
                hide-bottom-space
                class="pds-field upper-field"
                :rules="requiredRules"
              />
            </div>

            <div class="col-12 col-md-4">
              <q-select
                v-model="modelValue.personal_addt.gender"
                :options="GENDER_PREFERENCE_OPTIONS"
                label="Gender Preference"
                outlined
                dense
                hide-bottom-space
                class="pds-field upper-field"
                :rules="requiredRules"
              />
            </div>
          </div>

          <!-- Height & Weight (Row 4) -->
          <div class="row q-col-gutter-sm q-mt-xs">
            <div class="col-12 col-md-4">
              <q-input
                v-model.number="modelValue.heights"
                type="number"
                step="0.01"
                label="Height (m)"
                outlined
                dense
                hide-bottom-space
                class="pds-field upper-field"
              >
                <template v-slot:append>
                  <q-btn flat round dense icon="straighten" color="primary" class="q-pa-none">
                    <q-tooltip anchor="top middle" self="bottom middle"> Converter </q-tooltip>

                    <q-menu
                      ref="heightMenuRef"
                      anchor="top middle"
                      self="bottom middle"
                      :offset="[0, 8]"
                      class="height-converter-menu shadow-8 rounded-borders"
                      @before-show="onMenuBeforeShow"
                    >
                      <div class="q-pa-sm" style="min-width: 290px; max-width: 330px">
                        <!-- Header -->
                        <div
                          class="row items-center justify-between q-pb-xs q-mb-xs border-bottom-subtle"
                        >
                          <div class="row items-center q-gutter-x-xs">
                            <q-icon name="straighten" color="primary" size="18px" />
                            <span class="text-subtitle2 text-weight-bold text-grey-9">
                              Converter
                            </span>
                          </div>
                          <q-btn
                            icon="close"
                            flat
                            round
                            dense
                            v-close-popup
                            size="xs"
                            color="grey-6"
                          />
                        </div>

                        <!-- Toggle ft vs cm -->
                        <q-btn-toggle
                          v-model="converterUnit"
                          spread
                          dense
                          no-caps
                          rounded
                          unelevated
                          toggle-color="primary"
                          color="grey-2"
                          text-color="grey-8"
                          :options="[
                            { label: 'Feet (ft)', value: 'ft' },
                            { label: 'Centimeters (cm)', value: 'cm' },
                          ]"
                          class="q-my-sm"
                        />

                        <!-- Feet only input -->
                        <div v-if="converterUnit === 'ft'" class="row q-col-gutter-xs q-my-xs">
                          <div class="col-12">
                            <q-input
                              v-model.number="heightFt"
                              type="number"
                              min="0"
                              step="0.01"
                              label="Height in Feet (ft)"
                              outlined
                              dense
                              hide-bottom-space
                              placeholder="e.g. 5.6"
                            >
                              <template v-slot:append>
                                <span class="text-caption text-grey-6">ft</span>
                              </template>
                            </q-input>
                          </div>
                        </div>

                        <!-- Centimeters input -->
                        <div v-else class="row q-col-gutter-xs q-my-xs">
                          <div class="col-12">
                            <q-input
                              v-model.number="heightCm"
                              type="number"
                              min="0"
                              step="0.5"
                              label="Centimeters (cm)"
                              outlined
                              dense
                              hide-bottom-space
                              placeholder="e.g. 170"
                            >
                              <template v-slot:append>
                                <span class="text-caption text-grey-6">cm</span>
                              </template>
                            </q-input>
                          </div>
                        </div>

                        <!-- Result Preview Box -->
                        <div class="converter-result-box q-pa-xs q-mt-sm rounded-borders">
                          <div class="row items-center justify-between q-px-xs">
                            <span class="text-caption text-grey-7">Meters:</span>
                            <span class="text-subtitle1 text-weight-semibold text-primary">
                              {{ calculatedMeters !== null ? `${calculatedMeters} m` : '-' }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </q-menu>
                  </q-btn>
                </template>
              </q-input>
            </div>

            <div class="col-12 col-md-4">
              <q-input
                v-model.number="modelValue.weights"
                type="number"
                step="0.1"
                label="Weight (kg)"
                outlined
                dense
                hide-bottom-space
                class="pds-field upper-field"
              />
            </div>

            <div class="col-12 col-md-4">
              <q-select
                v-model="modelValue.blood_type"
                :options="BLOOD_TYPE_OPTIONS"
                label="Blood Type"
                outlined
                dense
                hide-bottom-space
                class="pds-field upper-field"
                :rules="requiredRules"
              />
            </div>
          </div>
        </div>
      </div>

      <q-separator />

      <!-- Telephone, Cellphone, Email -->
      <div class="row q-col-gutter-sm">
        <PDSSectionTitle title="Contact Details" icon="call" class="col-12" />

        <div class="col-12 col-sm-6 col-md-4">
          <q-input
            v-model="modelValue.tel_no"
            label="Telephone Number"
            mask="###############"
            outlined
            dense
            hide-bottom-space
            class="pds-field upper-field"
          />
        </div>

        <div class="col-12 col-sm-6 col-md-4">
          <q-input
            v-model="modelValue.personal_addt.mobile_no"
            label="Cellphone Number"
            mask="###########"
            outlined
            dense
            hide-bottom-space
            class="pds-field upper-field"
          />
        </div>

        <div class="col-12 col-sm-6 col-md-4">
          <q-input
            type="email"
            v-model="modelValue.personal_addt.email_add"
            label="Email Address (if any)"
            debounce="500"
            outlined
            dense
            hide-bottom-space
            class="pds-field upper-field"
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
        <PDSSectionTitle title="Government IDs" icon="badge" class="col-12" />

        <div class="col-12 col-md-4">
          <q-input
            v-model="modelValue.gsis_no"
            label="GSIS ID No."
            mask="####################"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>

        <div class="col-12 col-md-4">
          <q-input
            v-model="modelValue.pagibig_no"
            label="PAGIBIG ID No."
            mask="####################"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>

        <div class="col-12 col-md-4">
          <q-input
            v-model="modelValue.phealth_no"
            label="PhilHealth ID No."
            mask="####################"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>
      </div>

      <!-- Government IDs Row 2 -->
      <div class="row q-col-gutter-sm">
        <div class="col-12 col-12 col-md-4">
          <q-input
            v-model="modelValue.sss_no"
            label="SSS No."
            mask="####################"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>

        <div class="col-12 col-12 col-md-4">
          <q-input
            v-model="modelValue.tin_no"
            label="TIN No."
            mask="###-###-###-#####"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>

        <div class="col-12 col-md-4">
          <q-input
            v-model="modelValue.personal_addt.philsys_no"
            label="PhilSys No."
            mask="####-####-####-####"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>
      </div>

      <q-separator />

      <!-- Citizenship -->
      <div class="row q-col-gutter-sm items-center">
        <PDSSectionTitle title="Citizenship" icon="public" class="col-12" />
        <div class="col-12 col-md-6">
          <q-select
            v-model="modelValue.citizenship"
            :options="CITIZENSHIP_OPTIONS"
            label="Citizenship"
            outlined
            dense
            hide-bottom-space
            class="pds-field upper-field"
          />
        </div>

        <!-- If Dual Citizenship: show by birth / by naturalization -->
        <div
          v-if="modelValue.citizenship === 'DUAL CITIZENSHIP'"
          class="col-12 col-md-6 row items-center q-gutter-md q-pl-sm"
        >
          <q-radio
            v-model="modelValue.personal_addt.citizenship_status"
            val="byBirth"
            label="By Birth"
          />
          <q-radio
            v-model="modelValue.personal_addt.citizenship_status"
            val="byNaturalization"
            label="By Naturalization"
          />
        </div>
      </div>

      <!-- If Dual Citizenship: show country input below -->
      <div v-if="modelValue.citizenship === 'DUAL CITIZENSHIP'" class="row q-col-gutter-sm">
        <div class="col-12 col-md-6">
          <q-input
            v-model="modelValue.personal_addt.birth_country"
            label="Please Indicate Country"
            outlined
            dense
            class="pds-field upper-field"
          />
        </div>
      </div>

      <q-separator />

      <!-- Religious Sector -->
      <div class="row q-col-gutter-sm items-center">
        <PDSSectionTitle title="Religion" icon="church" class="col-12" />

        <div class="col-12 col-md-6">
          <q-select
            v-model="selectedReligion"
            :options="RELIGION_OPTIONS"
            label="Religious Sector"
            outlined
            dense
            hide-bottom-space
            class="pds-field upper-field"
            @update:model-value="onReligionSelect"
            :rules="requiredRules"
          />
        </div>

        <div v-if="selectedReligion === 'OTHER RELIGIOUS AFFILIATIONS'" class="col-12 col-md-6">
          <q-input
            autofocus
            v-model="customReligion"
            label="Other Religious Affiliation"
            outlined
            dense
            class="pds-field full-width"
            hide-bottom-space
            @update:model-value="onCustomReligionInput"
            :rules="selectedReligion === 'OTHER RELIGIOUS AFFILIATIONS' ? requiredRules : []"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Notify } from 'quasar'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'
import {
  SEX_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
  BLOOD_TYPE_OPTIONS,
  CITIZENSHIP_OPTIONS,
  RELIGION_OPTIONS,
} from '@/constants/pdsOptions'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const requiredRules = [(val) => !!val || VALIDATION_ERROR_MESSAGE]

const photoInput = ref(null)
const selectedReligion = ref('')
const customReligion = ref('')

// Height Converter State (via q-menu)
const heightMenuRef = ref(null)
const converterUnit = ref('ft') // 'ft' or 'cm'
const heightFt = ref(null)
const heightCm = ref(null)

const calculatedMeters = computed(() => {
  if (converterUnit.value === 'ft') {
    const ft = parseFloat(heightFt.value) || 0
    if (ft <= 0) return null
    // 1 foot = 0.3048 meters
    const meters = ft * 0.3048
    return Math.round(meters * 100) / 100
  } else {
    const cm = parseFloat(heightCm.value) || 0
    if (cm <= 0) return null
    const meters = cm / 100
    return Math.round(meters * 100) / 100
  }
})

function onMenuBeforeShow() {
  const currentVal = parseFloat(props.modelValue?.heights)
  if (!isNaN(currentVal) && currentVal > 0) {
    // Populate cm & ft from current value in meters
    const totalCm = currentVal * 100
    heightCm.value = Math.round(totalCm * 10) / 10
    const totalFt = currentVal / 0.3048
    heightFt.value = Math.round(totalFt * 100) / 100
  } else {
    heightFt.value = null
    heightCm.value = null
  }
}

// Automatically sync calculated value directly into the height field
watch(calculatedMeters, (newVal) => {
  if (newVal !== null && newVal > 0) {
    props.modelValue.heights = newVal
  }
})

// Ensure defaults: sex = MALE, gender = MAN, civil status = SINGLE
watch(
  () => props.modelValue,
  (val) => {
    if (!val) return
    if (!val.sex) {
      val.sex = 'MALE'
    }
    if (!val.civil_status) {
      val.civil_status = 'SINGLE'
    }
    if (val.personal_addt && !val.personal_addt.gender) {
      val.personal_addt.gender = val.sex === 'FEMALE' ? 'WOMAN' : 'MAN'
    }
  },
  { immediate: true },
)

// When sex changes: if MALE -> MAN, if FEMALE -> WOMAN
watch(
  () => props.modelValue?.sex,
  (newSex) => {
    if (!props.modelValue?.personal_addt) return
    if (newSex === 'MALE') {
      props.modelValue.personal_addt.gender = 'MAN'
    } else if (newSex === 'FEMALE') {
      props.modelValue.personal_addt.gender = 'WOMAN'
    }
  },
)

watch(
  () => props.modelValue?.religion,
  () => {
    syncReligionFromProp()
  },
  { immediate: true },
)

function triggerPhotoUpload() {
  if (photoInput.value) {
    photoInput.value.click()
  }
}

function onPhotoSelected(e) {
  const file = e.target?.files?.[0]
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']
  if (!allowedTypes.includes(file.type)) {
    Notify.create({ type: 'negative', message: 'Only .jpg, .jpeg, and .png formats are allowed.' })
    if (photoInput.value) {
      photoInput.value.value = ''
    }
    return
  }

  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    Notify.create({ type: 'negative', message: 'File size must not exceed 5MB.' })
    if (photoInput.value) {
      photoInput.value.value = ''
    }
    return
  }

  props.modelValue._photoFile = file

  const reader = new FileReader()
  reader.onload = (event) => {
    props.modelValue.profile_pic = event.target?.result || ''
  }
  reader.readAsDataURL(file)
}

function removePhoto() {
  props.modelValue.profile_pic = ''
  props.modelValue._photoFile = null

  if (photoInput.value) {
    photoInput.value.value = ''
  }
}

// function syncReligionFromProp() {
//   const currentVal = props.modelValue?.religion

//   if (!currentVal) {
//     selectedReligion.value = ''
//     customReligion.value = ''
//     return
//   }

//   const isStandard = RELIGION_OPTIONS.find((opt) => opt === currentVal)
//   if (isStandard && currentVal !== 'OTHER RELIGIOUS AFFILIATIONS') {
//     selectedReligion.value = currentVal
//     customReligion.value = ''
//   } else {
//     selectedReligion.value = 'OTHER RELIGIOUS AFFILIATIONS'
//     customReligion.value = currentVal
//   }
// }

function syncReligionFromProp() {
  const currentVal = props.modelValue?.religion

  if (!currentVal) {
    // If the selected religion is currently "Other" and they just cleared the text,
    // we want to keep the dropdown on "Other" so it doesn't randomly clear out.
    if (selectedReligion.value !== 'OTHER RELIGIOUS AFFILIATIONS') {
      selectedReligion.value = ''
    }
    customReligion.value = ''
    return
  }
  const isStandard = RELIGION_OPTIONS.find((opt) => opt === currentVal)
  if (isStandard && currentVal !== 'OTHER RELIGIOUS AFFILIATIONS') {
    selectedReligion.value = currentVal
    customReligion.value = ''
  } else {
    selectedReligion.value = 'OTHER RELIGIOUS AFFILIATIONS'
    // Prevent it from filling the input with the literal dropdown string if they match
    customReligion.value = currentVal === 'OTHER RELIGIOUS AFFILIATIONS' ? '' : currentVal
  }
}

function onReligionSelect(val) {
  if (val === 'OTHER RELIGIOUS AFFILIATIONS') {
    props.modelValue.religion = customReligion.value || ''
  } else {
    props.modelValue.religion = val
    customReligion.value = ''
  }
}

function onCustomReligionInput(val) {
  const upperVal = (val || '').toUpperCase()
  customReligion.value = upperVal

  if (selectedReligion.value === 'OTHER RELIGIOUS AFFILIATIONS') {
    props.modelValue.religion = upperVal
  }
}
</script>

<style scoped>
.pds-field :deep(.q-field__control) {
  background: #f8fafc;
}

.pds-photo-box {
  width: 200px;
  height: 200px;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  overflow: hidden;
}

.pds-photo-box:hover {
  border-color: #3b82f6;
  transition: border-color 0.2s ease;
}

.pds-photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.edit-photo-btn {
  opacity: 0;
  transform: scale(0.7) translate(10%, 10%);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
  pointer-events: none;
  border-radius: 8px;
}

.pds-photo-box:hover .edit-photo-btn {
  opacity: 1;
  transform: scale(1) translate(0, 0);
  pointer-events: auto;
}

.height-converter-card {
  border-radius: 12px;
  box-shadow:
    0 10px 25px -5px rgba(0, 0, 0, 0.1),
    0 8px 10px -6px rgba(0, 0, 0, 0.1);
}

.height-converter-menu {
  border-radius: 10px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
}

.border-bottom-subtle {
  border-bottom: 1px solid #f1f5f9;
}

.converter-result-box {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}
</style>
