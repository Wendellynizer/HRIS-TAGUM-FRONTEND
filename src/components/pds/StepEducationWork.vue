<template>
  <div v-if="modelValue" class="step-education-work q-gutter-y-lg">
    <!-- Educational Background -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Educational Background</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          label="ADD"
          class="q-px-md"
          @click="educationDialog.open"
        />
      </q-card-section>

      <q-separator />

      <q-table
        flat
        :rows="modelValue.education || []"
        :columns="EDUCATION_COLUMNS"
        row-key="orders"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="educationDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="educationDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Civil Service Eligibility -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Civil Service Eligibility</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          label="ADD"
          class="q-px-md"
          @click="eligibilityDialog.open"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.civil_service || []"
        :columns="ELIGIBILITY_COLUMNS"
        row-key="license_no"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="eligibilityDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="eligibilityDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Work Experience -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Work Experience</div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          label="ADD"
          class="q-px-md"
          @click="workDialog.open"
        />
      </q-card-section>
      <q-separator />
      <q-table
        flat
        :rows="modelValue.experience || []"
        :columns="VOLUNTARY_COLUMNS"
        row-key="company"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="workDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="workDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Add / Edit Education Dialog -->
    <q-dialog persistent v-model="educationDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="educationDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{ educationDialog.isEditing ? 'Edit Education' : 'Add Education' }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12 col-sm-4">
              <q-select
                v-model="educationDialog.form.education"
                :options="EDUCATION_LEVEL_OPTIONS"
                label="Level"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div class="col-12 col-sm-8">
              <q-input
                v-model="educationDialog.form.school"
                label="Name of School"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div class="col-12">
              <q-select
                v-model="educationDialog.form.degree"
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
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="educationDialog.form.date_attended"
                label="Period of Attendance (Year)"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="educationDialog.form.year_level"
                label="Year Graduated"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div :class="educationDialog.form.graduated === 'NO' ? 'col-12 col-sm-6' : 'col-12'">
              <q-select
                v-model="educationDialog.form.graduated"
                :options="['YES', 'NO']"
                label="Graduated?"
                outlined
                dense
                @update:model-value="
                  (val) => {
                    if (val === 'YES') {
                      educationDialog.form.num_units = 0
                      educationDialog.form.highest_level = ''
                    }
                  }
                "
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

            <div v-if="educationDialog.form.graduated === 'NO'" class="col-12 col-sm-6">
              <q-input
                v-model="educationDialog.form.highest_level"
                label="Highest Level / Units Earned"
                outlined
                dense
              />
            </div>

            <div class="col-12">
              <q-input
                v-model="educationDialog.form.honors"
                label="Scholarship / Honors Received"
                outlined
                dense
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="educationDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Add / Edit Eligibility Dialog -->
    <q-dialog persistent v-model="eligibilityDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="eligibilityDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{
                eligibilityDialog.isEditing
                  ? 'Edit Civil Service Eligibility'
                  : 'Add Civil Service Eligibility'
              }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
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
              >
                <template #no-option>
                  <q-item>
                    <q-item-section class="text-grey">
                      No matching options (press enter to use typed text)
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>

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

            <div class="col-12">
              <q-input
                v-model="eligibilityDialog.form.place"
                label="Place of Examination"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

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
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="eligibilityDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>

    <!-- Add / Edit Work Experience Dialog -->
    <q-dialog persistent v-model="workDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="workDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">
              {{ workDialog.isEditing ? 'Edit Work Experience' : 'Add Work Experience' }}
            </div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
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

            <div class="col-12">
              <q-input
                v-model="workDialog.form.company"
                label="Department / Agency / Company"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>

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

            <div class="col-12">
              <q-input
                v-model="workDialog.form.status"
                label="Status of Appointment"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="workDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useFormTableDialog } from '@/composables/useFormTableDialog'
import { EDUCATION_COLUMNS, ELIGIBILITY_COLUMNS, VOLUNTARY_COLUMNS } from '@/constants/columns'
import { EDUCATION_LEVEL_OPTIONS } from '@/constants/pdsOptions'
import { useLookupStore } from '@/stores/lookupStore'
import { onMounted, ref } from 'vue'
import { VALIDATION_ERROR_MESSAGE } from '@/constants/constants'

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

const lookupStore = useLookupStore()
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

// Dialog controls via useFormTableDialog
const educationDialog = useFormTableDialog(
  () => ({
    education: 'COLLEGE',
    school: '',
    code: findEducationCode('NONE'),
    degree: 'NONE',
    num_units: 0,
    year_level: '',
    date_attended: '',
    honors: '',
    graduated: 'YES',
    highest_level: '',
    orders: 0,
  }),
  () => (props.modelValue.education ||= []),
  (payload, currentLength) => {
    let numUnits = 0
    let yearLevel = payload.year_level?.trim() || ''

    if (payload.graduated === 'NO') {
      const val = (payload.highest_level || '').trim()
      if (/^\d+$/.test(val)) {
        numUnits = parseInt(val, 10)
      } else if (val) {
        yearLevel = val.toUpperCase()
      }
    }

    const degree = payload.degree?.trim() || 'NONE'
    const code = findEducationCode(degree) || payload.code || ''

    const item = {
      ...payload,
      num_units: numUnits,
      year_level: yearLevel,
      degree,
      code,
      orders: currentLength + 1,
    }
    delete item.highest_level
    return item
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
)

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
)
</script>
