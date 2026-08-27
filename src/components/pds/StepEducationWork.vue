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
          @click="eduDialog.open"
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
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="eduDialog.removeItem(cellProps.rowIndex)"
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
          @click="eligDialog.open"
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
          <q-td :props="cellProps" class="text-right">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="eligDialog.removeItem(cellProps.rowIndex)"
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
          <q-td :props="cellProps" class="text-right">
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

    <!-- Add Education Dialog -->
    <q-dialog persistent v-model="eduDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Education</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>

        <q-separator />

        <q-card-section class="row q-col-gutter-sm">
          <div class="col-12 col-sm-4">
            <q-select
              v-model="eduDialog.form.education"
              :options="EDUCATION_LEVEL_OPTIONS"
              label="Level"
              outlined
              dense
            />
          </div>

          <div class="col-12 col-sm-8">
            <q-input v-model="eduDialog.form.school" label="Name of School" outlined dense />
          </div>

          <div class="col-12">
            <q-select
              v-model="eduDialog.form.degree"
              label="Basic Education / Degree / Course"
              outlined
              dense
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              new-value-mode="add-unique"
              :options="educationOptions"
              :option-label="
                (opt) => (opt ? (typeof opt === 'object' ? opt.description || '' : opt) : '')
              "
              :option-value="(opt) => (opt ? (typeof opt === 'object' ? opt.code || '' : opt) : '')"
              @filter="filterEducationOptions"
              @input-value="
                (val) => {
                  if (!val) eduDialog.form.degree = ''
                }
              "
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
              type="date"
              v-model="eduDialog.form.date_attended"
              label="Period of Attendance From"
              outlined
              dense
            />
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              type="date"
              v-model="eduDialog.form.year_level"
              label="Period of Attendance To"
              outlined
              dense
            />
          </div>

          <div :class="eduDialog.form.graduated === 'NO' ? 'col-12 col-sm-6' : 'col-12'">
            <q-select
              v-model="eduDialog.form.graduated"
              :options="['YES', 'NO']"
              label="Graduated?"
              outlined
              dense
              @update:model-value="
                (val) => {
                  if (val === 'YES') eduDialog.form.num_units = 0
                }
              "
            />
          </div>

          <div v-if="eduDialog.form.graduated === 'NO'" class="col-12 col-sm-6">
            <q-input
              v-model.number="eduDialog.form.num_units"
              type="number"
              label="Highest Level / Units Earned"
              outlined
              dense
            />
          </div>

          <div class="col-12">
            <q-input
              v-model="eduDialog.form.honors"
              label="Scholarship / Honors Received"
              outlined
              dense
            />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="eduDialog.addItem" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Add Eligibility Dialog -->
    <q-dialog persistent v-model="eligDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Civil Service Eligibility</div>
          <q-btn v-close-popup icon="close" flat round dense />
        </q-card-section>

        <q-separator />

        <q-card-section class="row q-col-gutter-sm">
          <div class="col-12">
            <q-select
              v-model="eligDialog.form.service"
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
              :option-label="
                (opt) => (opt ? (typeof opt === 'object' ? opt.description || '' : opt) : '')
              "
              :option-value="(opt) => (opt ? (typeof opt === 'object' ? opt.code || '' : opt) : '')"
              @filter="filterCivilServiceOptions"
              @input-value="
                (val) => {
                  if (!val) eligDialog.form.service = ''
                }
              "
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
              v-model.number="eligDialog.form.rates"
              type="number"
              step="0.01"
              label="Rating (if applicable)"
              outlined
              dense
            />
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              v-model="eligDialog.form.dates"
              type="date"
              label="Date of Examination"
              outlined
              dense
            />
          </div>

          <div class="col-12">
            <q-input v-model="eligDialog.form.place" label="Place of Examination" outlined dense />
          </div>

          <div class="col-12 col-sm-6">
            <q-input v-model="eligDialog.form.license_no" label="License Number" outlined dense />
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              v-model="eligDialog.form.license_date"
              type="date"
              label="Date of Validity"
              outlined
              dense
            />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="eligDialog.addItem" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Add Work Experience Dialog -->
    <q-dialog persistent v-model="workDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Add Work Experience</div>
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
            />
          </div>
          <div class="col-12 col-sm-6">
            <q-input v-model="workDialog.form.date_to" type="date" label="Date To" outlined dense />
          </div>

          <div class="col-12 col-sm-8">
            <q-input v-model="workDialog.form.position" label="Position Title" outlined dense />
          </div>
          <div class="col-12 col-sm-4">
            <q-select
              v-model="workDialog.form.is_government"
              :options="['YES', 'NO']"
              label="Gov't Service"
              outlined
              dense
            />
          </div>

          <div class="col-12">
            <q-input
              v-model="workDialog.form.company"
              label="Department / Agency / Company"
              outlined
              dense
            />
          </div>

          <div class="col-12 col-sm-6">
            <q-input
              v-model.number="workDialog.form.salary"
              type="number"
              label="Monthly Salary"
              outlined
              dense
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
            />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated color="primary" label="Add" @click="workDialog.addItem" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useTableDialog } from '@/composables/useTableDialog'
import { EDUCATION_COLUMNS, ELIGIBILITY_COLUMNS, VOLUNTARY_COLUMNS } from '@/constants/columns'
import { EDUCATION_LEVEL_OPTIONS } from '@/constants/pdsOptions'
import { useLookupStore } from '@/stores/lookupStore'
import { onMounted, ref } from 'vue'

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

const { filteredOptions: educationOptions, filter: filterEducationOptions } = useSelectFilter(
  rawEducationOptions,
  'description',
)
const { filteredOptions: civilServiceOptions, filter: filterCivilServiceOptions } = useSelectFilter(
  rawCivilServiceOptions,
  'description',
)

onMounted(async () => {
  rawEducationOptions.value = await lookupStore.fetchEducations()
  rawCivilServiceOptions.value = await lookupStore.fetchCivilServices()
})

// Dialog controls via useTableDialog
const eduDialog = useTableDialog(
  () => ({
    education: 'COLLEGE',
    school: '',
    code: '',
    degree: '',
    num_units: 0,
    year_level: '',
    date_attended: '',
    honors: '',
    graduated: 'YES',
    orders: 0,
  }),
  () => (props.modelValue.education ||= []),
  (payload, currentLength) => {
    const degreeVal =
      typeof payload.degree === 'object' && payload.degree !== null
        ? payload.degree.description
        : payload.degree || ''
    const codeVal =
      typeof payload.degree === 'object' && payload.degree !== null
        ? payload.degree.code
        : payload.code || ''
    return {
      ...payload,
      degree: degreeVal,
      code: codeVal,
      orders: currentLength + 1,
    }
  },
)

const eligDialog = useTableDialog(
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
  (payload) => {
    const serviceVal =
      typeof payload.service === 'object' && payload.service !== null
        ? payload.service.description
        : payload.service || ''
    const codeVal =
      typeof payload.service === 'object' && payload.service !== null
        ? payload.service.code
        : payload.code || ''
    return {
      ...payload,
      service: serviceVal,
      code: codeVal,
    }
  },
)

const workDialog = useTableDialog(
  () => ({
    date_from: '',
    date_to: '',
    position: '',
    company: '',
    salary: 0,
    grade: '',
    status: '',
    is_government: 'YES',
  }),
  () => (props.modelValue.experience ||= []),
)
</script>
