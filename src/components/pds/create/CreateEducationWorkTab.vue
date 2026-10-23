<template>
  <q-form ref="innerForm" @submit.prevent>
    <div v-if="modelValue" class="q-gutter-y-lg">
      <!-- Educational Background -->
      <div>
        <PDSSectionTitle title="Educational Background" icon="school" />

        <q-card class="card" flat bordered>
          <q-table
            wrap-cells
            flat
            dense
            :rows="modelValue.education || []"
            :columns="EDUCATION_COLUMNS"
            row-key="id"
            hide-pagination
            class="clean-view-table"
          >
            <template #no-data>
              <div class="full-width column flex-center q-py-lg text-center">
                <div class="text-caption text-weight-medium text-grey-7">
                  No Educational Records.
                </div>
                <div
                  class="text-caption text-grey-5 text-weight-regular q-mb-sm"
                  style="font-size: 11px"
                >
                  No educational records found for this profile.
                </div>
                <q-btn
                  unelevated
                  color="primary"
                  size="sm"
                  label="Create"
                  @click="educationDialog.open"
                />
              </div>
            </template>

            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right action-cell">
                <div class="action-btns">
                  <q-btn
                    flat
                    round
                    dense
                    icon="edit"
                    size="sm"
                    color="primary"
                    @click="educationDialog.editItem(cellProps.rowIndex)"
                  >
                    <q-tooltip>Edit</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    dense
                    icon="delete"
                    size="sm"
                    color="negative"
                    @click="educationDialog.removeItem(cellProps.rowIndex)"
                  >
                    <q-tooltip>Remove</q-tooltip>
                  </q-btn>
                </div>
              </q-td>
            </template>

            <template v-if="(modelValue.education || []).length > 0" #bottom-row>
              <q-tr>
                <q-td colspan="100%" class="q-pa-none" style="padding: 0 !important">
                  <q-btn
                    flat
                    no-caps
                    square
                    color="primary"
                    icon="add"
                    label="Add"
                    align="left"
                    class="full-width full-height"
                    style="border-radius: 0 !important"
                    @click="educationDialog.open"
                  />
                </q-td>
              </q-tr>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Civil Service Eligibility -->
      <div>
        <PDSSectionTitle title="Civil Service Eligibility" icon="verified" />

        <q-card class="card" flat bordered>
          <q-table
            wrap-cells
            flat
            dense
            :rows="modelValue.civil_service || []"
            :columns="ELIGIBILITY_COLUMNS"
            row-key="id"
            hide-pagination
            class="clean-view-table"
          >
            <template #no-data>
              <div class="full-width column flex-center q-py-lg text-center">
                <div class="text-caption text-weight-medium text-grey-7">
                  No Eligibility Records.
                </div>
                <div
                  class="text-caption text-grey-5 text-weight-regular q-mb-sm"
                  style="font-size: 11px"
                >
                  No civil service eligibility records found.
                </div>
                <q-btn
                  unelevated
                  color="primary"
                  size="sm"
                  label="Create"
                  @click="eligibilityDialog.open"
                />
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right action-cell">
                <div class="action-btns">
                  <q-btn
                    flat
                    round
                    dense
                    icon="edit"
                    size="sm"
                    color="primary"
                    @click="eligibilityDialog.editItem(cellProps.rowIndex)"
                  >
                    <q-tooltip>Edit</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    dense
                    icon="delete"
                    size="sm"
                    color="negative"
                    @click="eligibilityDialog.removeItem(cellProps.rowIndex)"
                  >
                    <q-tooltip>Remove</q-tooltip>
                  </q-btn>
                </div>
              </q-td>
            </template>
            <template v-if="(modelValue.civil_service || []).length > 0" #bottom-row>
              <q-tr>
                <q-td colspan="100%" class="q-pa-none" style="padding: 0 !important">
                  <q-btn
                    flat
                    no-caps
                    square
                    color="primary"
                    icon="add"
                    label="Add"
                    align="left"
                    class="full-width full-height"
                    style="border-radius: 0 !important"
                    @click="eligibilityDialog.open"
                  />
                </q-td>
              </q-tr>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Work Experience -->
      <div>
        <PDSSectionTitle title="Work Experience" icon="work" />

        <q-card class="card" flat bordered>
          <q-table
            wrap-cells
            flat
            dense
            :rows="modelValue.experience || []"
            :columns="VOLUNTARY_COLUMNS"
            row-key="id"
            hide-pagination
            class="clean-view-table"
          >
            <template #no-data>
              <div class="full-width column flex-center q-py-lg text-center">
                <div class="text-caption text-weight-medium text-grey-7">
                  No Work Experience Records.
                </div>
                <div
                  class="text-caption text-grey-5 text-weight-regular q-mb-sm"
                  style="font-size: 11px"
                >
                  No work experience records found.
                </div>
                <q-btn
                  unelevated
                  color="primary"
                  size="sm"
                  label="Create"
                  @click="workDialog.open"
                />
              </div>
            </template>
            <template #body-cell-actions="cellProps">
              <q-td :props="cellProps" class="text-right action-cell">
                <div class="action-btns">
                  <q-btn
                    flat
                    round
                    dense
                    icon="edit"
                    size="sm"
                    color="primary"
                    @click="workDialog.editItem(cellProps.rowIndex)"
                  >
                    <q-tooltip>Edit</q-tooltip>
                  </q-btn>
                  <q-btn
                    flat
                    round
                    dense
                    icon="delete"
                    size="sm"
                    color="negative"
                    @click="workDialog.removeItem(cellProps.rowIndex)"
                  >
                    <q-tooltip>Remove</q-tooltip>
                  </q-btn>
                </div>
              </q-td>
            </template>

            <template v-if="(modelValue.experience || []).length > 0" #bottom-row>
              <q-tr>
                <q-td colspan="100%" class="q-pa-none" style="padding: 0 !important">
                  <q-btn
                    flat
                    no-caps
                    square
                    color="primary"
                    icon="add"
                    label="Add"
                    align="left"
                    class="full-width full-height"
                    style="border-radius: 0 !important"
                    @click="workDialog.open"
                  />
                </q-td>
              </q-tr>
            </template>
          </q-table>
        </q-card>
      </div>

      <!-- Dialogs -->
      <AppDialog
        v-model="educationDialog.isOpen"
        :title="educationDialog.isEditing ? 'Edit Education Record' : 'Add Education Record'"
        :subtitle="
          educationDialog.isEditing ? 'Update education record' : 'Add new education record'
        "
        :save-label="educationDialog.isEditing ? 'Save Changes' : 'Save'"
        width="600px"
        :on-submit="submitEducation"
      >
        <q-form ref="educationFormRef">
          <div class="q-col-gutter-y-md">
            <div class="row q-col-gutter-x-sm">
              <q-select
                v-model="educationDialog.form.education"
                :options="EDUCATION_LEVEL_OPTIONS"
                label="Level"
                outlined
                dense
                hide-bottom-space
                class="col-4"
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
              <q-input
                v-model="educationDialog.form.school"
                label="Name of School"
                outlined
                dense
                hide-bottom-space
                class="col-8"
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <q-select
              v-model="educationDialog.form.degree"
              class="col"
              label="Basic Education / Degree / Course"
              outlined
              dense
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              new-value-mode="add-unique"
              :options="educationOptions"
              option-label="description"
              option-value="description"
              emit-value
              map-options
              @filter="filterEducationOptions"
              @update:model-value="onDegreeChange"
              @input-value="
                (val) => {
                  if (!val) {
                    educationDialog.form.degree = ''
                    educationDialog.form.code = ''
                  }
                }
              "
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            >
              <template #no-option>
                <q-item>
                  <q-item-section class="text-grey">
                    No matching options (press enter to use typed text)
                  </q-item-section>
                </q-item>
              </template>
            </q-select>

            <div class="row q-col-gutter-sm">
              <div class="col-6">
                <q-input
                  v-model="educationDialog.form.date_from"
                  label="From (Year)"
                  mask="####"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
              <div class="col-6">
                <q-input
                  v-model="educationDialog.form.date_to"
                  label="To (Year)"
                  mask="####"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-sm">
              <q-select
                v-model="educationDialog.form.graduated"
                :options="['YES', 'NO']"
                label="Graduated"
                outlined
                dense
                :class="{
                  'col-4': educationDialog.form.graduated === 'NO',
                  'col-12': educationDialog.form.graduated === 'YES',
                }"
                @update:model-value="
                  (val) => {
                    if (val === 'YES') {
                      educationDialog.form.highest_level = ''
                    }
                  }
                "
              />

              <template v-if="educationDialog.form.graduated === 'NO'">
                <q-input
                  v-model="educationDialog.form.highest_level"
                  label="Highest Level / Units Earned"
                  outlined
                  dense
                  class="col-8"
                />
              </template>
            </div>

            <q-input v-model="educationDialog.form.honors" label="Honors" outlined dense />
          </div>
        </q-form>
      </AppDialog>

      <AppDialog
        v-model="eligibilityDialog.isOpen"
        :title="eligibilityDialog.isEditing ? 'Edit Eligibility Record' : 'Add Eligibility Record'"
        :subtitle="
          eligibilityDialog.isEditing ? 'Update eligibility record' : 'Add new eligibility record'
        "
        :save-label="eligibilityDialog.isEditing ? 'Save Changes' : 'Save'"
        width="600px"
        :on-submit="submitEligibility"
      >
        <q-form ref="eligibilityFormRef">
          <div class="q-col-gutter-y-md">
            <q-select
              v-model="eligibilityDialog.form.service"
              label="Eligibility / Service"
              outlined
              dense
              clearable
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              new-value-mode="add-unique"
              :options="civilServiceOptions"
              option-label="description"
              option-value="description"
              emit-value
              map-options
              @filter="filterCivilServiceOptions"
              @update:model-value="onServiceChange"
              @input-value="
                (val) => {
                  if (!val) {
                    eligibilityDialog.form.service = ''
                    eligibilityDialog.form.code = ''
                  }
                }
              "
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="eligibilityDialog.form.rates"
                  type="number"
                  step="0.01"
                  label="Rating (if applicable)"
                  outlined
                  dense
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="eligibilityDialog.form.dates"
                  type="date"
                  label="Date of Examination"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
            </div>

            <q-input
              v-model="eligibilityDialog.form.place"
              label="Place of Examination"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="eligibilityDialog.form.license_no"
                  label="License Number"
                  outlined
                  dense
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="eligibilityDialog.form.license_date"
                  type="date"
                  label="Date of Validity"
                  outlined
                  dense
                />
              </div>
            </div>
          </div>
        </q-form>
      </AppDialog>

      <AppDialog
        v-model="workDialog.isOpen"
        :title="workDialog.isEditing ? 'Edit Work Experience' : 'Add Work Experience'"
        :subtitle="workDialog.isEditing ? 'Update work experience' : 'Add new work experience'"
        :save-label="workDialog.isEditing ? 'Save Changes' : 'Save'"
        width="600px"
        :on-submit="submitWork"
      >
        <q-form ref="workFormRef">
          <div class="q-col-gutter-y-md">
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="workDialog.form.date_from"
                  type="date"
                  label="Date From"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="workDialog.form.date_to"
                  type="date"
                  label="Date To"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
            </div>

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-8">
                <q-input
                  v-model="workDialog.form.position"
                  label="Position Title"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
              <div class="col-12 col-sm-4">
                <q-select
                  v-model="workDialog.form.is_government"
                  :options="['YES', 'NO']"
                  label="Gov't Service"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
            </div>

            <q-input
              v-model="workDialog.form.company"
              label="Department / Agency / Company"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="workDialog.form.salary"
                  type="number"
                  label="Monthly Salary"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input v-model="workDialog.form.grade" label="Salary Grade" outlined dense />
              </div>
            </div>

            <q-input
              v-model="workDialog.form.status"
              label="Status of Appointment"
              outlined
              dense
              hide-bottom-space
              :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
            />
          </div>
        </q-form>
      </AppDialog>
    </div>
  </q-form>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import { useFormTableDialog } from '@/composables/useFormTableDialog'
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useLookupStore } from '@/stores/lookupStore'
import { EDUCATION_COLUMNS, ELIGIBILITY_COLUMNS, VOLUNTARY_COLUMNS } from '@/constants/columns'
import { EDUCATION_LEVEL_OPTIONS } from '@/constants/pdsOptions'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'
import AppDialog from '@/components/common/AppDialog.vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

defineExpose({ validate: () => innerForm.value?.validate() })

const innerForm = ref(null)

const lookupStore = useLookupStore()

const educationFormRef = ref(null)
const eligibilityFormRef = ref(null)
const workFormRef = ref(null)

const rawEducationOptions = ref([])
const rawCivilServiceOptions = ref([])

const {
  filteredOptions: educationOptions,
  filter: filterEducationOptions,
  findCode: findEducationCode,
} = useSelectFilter(rawEducationOptions, 'description')

const {
  filteredOptions: civilServiceOptions,
  filter: filterCivilServiceOptions,
  findCode: findCivilServiceCode,
} = useSelectFilter(rawCivilServiceOptions, 'description')

onMounted(async () => {
  rawEducationOptions.value = await lookupStore.fetchEducations()
  rawCivilServiceOptions.value = await lookupStore.fetchCivilServices()
  if (educationDialog.form.degree === 'NONE') {
    educationDialog.form.code = findEducationCode('NONE')
  }
})

function onDegreeChange(val) {
  const degree = val?.trim() || 'NONE'
  educationDialog.form.degree = degree
  educationDialog.form.code = findEducationCode(degree)
}

function onServiceChange(val) {
  const service = val?.trim() || ''
  eligibilityDialog.form.service = service
  eligibilityDialog.form.code = findCivilServiceCode(service)
}

const educationDialog = useFormTableDialog(
  () => ({
    education: 'COLLEGE',
    school: '',
    code: findEducationCode('NONE'),
    degree: 'NONE',
    date_from: '',
    date_to: '',
    honors: '',
    graduated: 'YES',
    highest_level: '',
    orders: 0,
  }),
  () => (props.modelValue.education ||= []),
  (payload, currentLength) => {
    let numUnits = 0
    let yearLevel = ''

    if (payload.graduated === 'NO') {
      const val = (payload.highest_level || '').trim()
      if (/^\d+$/.test(val)) {
        numUnits = parseInt(val, 10)
      } else if (val) {
        yearLevel = val.toUpperCase()
      }
    } else {
      yearLevel = payload.date_to
    }

    const degree = payload.degree?.trim() || 'NONE'
    const code = findEducationCode(degree) || payload.code || ''

    return {
      ...payload,
      school: (payload.school || '').toUpperCase(),
      honors: (payload.honors || '').toUpperCase(),
      num_units: numUnits,
      year_level: yearLevel,
      degree,
      code,
      date_attended: `${payload.date_from || ''} - ${payload.date_to || ''}`,
      orders: payload.orders || currentLength + 1,
    }
  },
  (rawItem) => {
    const item = { ...rawItem }
    if (!item.highest_level) {
      if (item.num_units && Number(item.num_units) > 0) {
        item.highest_level = String(item.num_units)
      } else if (
        item.graduated === 'NO' &&
        item.year_level &&
        !/^\d{4}$/.test(String(item.year_level).trim())
      ) {
        item.highest_level = item.year_level
      }
    }
    return item
  },
)

async function submitEducation() {
  const success = await educationFormRef.value?.validate()
  if (success) educationDialog.saveItem()
}

const eligibilityDialog = useFormTableDialog(
  () => ({
    code: '',
    service: '',
    dates: '',
    rates: 0,
    place: '',
    license_no: '',
    license_date: '',
  }),
  () => (props.modelValue.civil_service ||= []),
  (payload) => ({
    ...payload,
    place: (payload.place || '').toUpperCase(),
  }),
)

async function submitEligibility() {
  const success = await eligibilityFormRef.value?.validate()
  if (success) eligibilityDialog.saveItem()
}

const workDialog = useFormTableDialog(
  () => ({
    date_from: '',
    date_to: '',
    position: '',
    company: '',
    salary: '',
    grade: '',
    status: '',
    is_government: 'YES',
  }),
  () => (props.modelValue.experience ||= []),
  (payload) => ({
    ...payload,
    position: (payload.position || '').toUpperCase(),
    company: (payload.company || '').toUpperCase(),
    grade: (payload.grade || '').toUpperCase(),
    status: (payload.status || '').toUpperCase(),
  }),
)

async function submitWork() {
  const success = await workFormRef.value?.validate()
  if (success) workDialog.saveItem()
}
</script>

<style scoped></style>
