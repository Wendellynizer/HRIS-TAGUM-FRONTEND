<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="renewal-edit-card column no-wrap">
      <q-card-section class="modal-header row items-center justify-between no-wrap q-pa-md">
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="modal-avatar">
            <q-icon name="edit_note" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              {{ title }}
            </div>
            <div class="text-caption text-white modal-subtitle">
              {{ subtitleText }}
            </div>
          </div>
        </div>

        <q-btn
          flat
          round
          dense
          icon="close"
          color="white"
          aria-label="Close"
          @click="closeDialog"
        />
      </q-card-section>

      <q-card-section class="col q-pa-none modal-body-wrap">
        <q-form class="edit-form" @submit.prevent="submitForm">
          <div class="form-section">
            <div class="section-title">
              <q-icon name="assignment_ind" size="16px" />
              Assignment Details
            </div>
            <div class="assignment-grid">
              <q-input
                :model-value="placement.office"
                outlined
                dense
                readonly
                label="Office"
                class="field-control field-readonly span-full"
              />

              <q-input
                :model-value="placement.division"
                outlined
                dense
                readonly
                label="Division"
                class="field-control field-readonly"
              />

              <q-input
                :model-value="placement.section"
                outlined
                dense
                readonly
                label="Section"
                class="field-control field-readonly"
              />
              <q-select
                v-model="form.designation"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Designation"
                :input-value="comboInputs.designation"
                :options="filteredDesignationOptions"
                class="field-control span-full"
                @input-value="comboInputs.designation = $event || ''"
                @update:model-value="selectDesignation($event)"
                @blur="commitDesignation()"
                @popup-hide="commitDesignation()"
              />
            </div>
          </div>

          <div class="form-section relative-position">
            <div class="section-title row items-center justify-between">
              <div class="row items-center q-gutter-xs">
                <q-icon name="payments" size="16px" />
                <span>Salary Details</span>
              </div>
              <div v-if="loading" class="salary-reference row items-center q-gutter-xs">
                <q-spinner size="14px" color="primary" />
                <span>Loading current salary...</span>
              </div>
              <div
                v-else-if="hasCurrentRates"
                class="salary-reference row items-center q-gutter-xs"
              >
                <q-btn
                  v-if="rateChanged"
                  flat
                  dense
                  no-caps
                  size="xs"
                  color="primary"
                  icon="restart_alt"
                  label="Reset to current"
                  @click="resetToCurrentRates"
                />
              </div>
            </div>
            <div class="salary-grid">
              <q-select
                v-model="form.salary_grade"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="SG"
                :disable="loading"
                :input-value="comboInputs.salary_grade"
                :options="filteredSalaryGradeOptions"
                class="field-control"
                @input-value="comboInputs.salary_grade = $event || ''"
                @update:model-value="handleSalaryGradeChange"
                @blur="commitComboAndApplySalary('salary_grade')"
                @popup-hide="commitComboAndApplySalary('salary_grade')"
              />

              <q-select
                v-model="form.step"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Step"
                :disable="loading"
                :input-value="comboInputs.step"
                :options="filteredStepOptions"
                class="field-control"
                @input-value="comboInputs.step = $event || ''"
                @update:model-value="handleStepChange"
                @blur="commitComboAndApplySalary('step')"
                @popup-hide="commitComboAndApplySalary('step')"
              />

              <q-input
                :model-value="form.daily_rate"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Daily Rate"
                :disable="loading"
                class="field-control span-2"
                @update:model-value="handleRateInput('daily', $event)"
              />

              <q-input
                :model-value="form.monthly_rate"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Monthly Rate"
                :disable="loading"
                class="field-control span-2"
                @update:model-value="handleRateInput('monthly', $event)"
              />

              <q-input
                :model-value="form.annual_rate"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Yearly Rate"
                :disable="loading"
                class="field-control span-2"
                @update:model-value="handleRateInput('annual', $event)"
              />
            </div>
          </div>

          <q-card-actions class="modal-actions row justify-end q-pa-sm q-pb-none">
            <q-btn flat color="grey-8" label="CANCEL" @click="closeDialog" />
            <q-btn
              unelevated
              color="primary"
              icon="save"
              label="APPLY CHANGES"
              type="submit"
              :disable="loading"
            />
          </q-card-actions>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import {
  getAppointmentSalaryBreakdown,
  getAppointmentSalaryGradeOptions,
  getAppointmentStepOptions,
} from '@/utils/appointmentSalaries'
import { lookupDescription, normalizeComparisonText } from '@/utils/serviceRecordLookups'
import {
  cleanRenewalField,
  computeRatesFromField,
  extractEmployeeRates,
  normalizeStepValue,
  resolveCurrentEmployeeRates,
} from '@/utils/renewalEmployeeEdit'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: 'Edit Renewal Details' },
  defaultSubtitle: { type: String, default: 'Employee renewal' },
  employee: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  status: { type: String, default: '' },
  salaries: { type: Array, default: () => [] },
  salarySchedules: { type: Array, default: () => [] },
  employmentStatuses: { type: Array, default: () => [] },
  defaultOffice: { type: String, default: '' },
  defaultDivision: { type: String, default: '' },
  defaultSection: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'save'])

const form = reactive({
  designation: '',
  salary_grade: '',
  step: '',
  daily_rate: 0,
  monthly_rate: 0,
  annual_rate: 0,
})

const comboInputs = reactive({
  designation: '',
  salary_grade: '',
  step: '',
})

const designationEdited = ref(false)
const salaryEdited = ref(false)

const subtitleText = computed(() => {
  const pmis = cleanRenewalField(props.employee?.pmis || props.employee?.control_no)
  const name = cleanRenewalField(props.employee?.name || props.employee?.fullname)
  return [pmis ? `PMID ${pmis}` : '', name].filter(Boolean).join(' | ') || props.defaultSubtitle
  })

const placement = computed(() => {
  const employee = props.employee || {}
  return {
    office: cleanRenewalField(employee.office) || cleanRenewalField(props.defaultOffice) || '—',
    division:
      cleanRenewalField(employee.division || employee.divisions) ||
      cleanRenewalField(props.defaultDivision) ||
      '—',
    section:
      cleanRenewalField(employee.section || employee.sections) ||
      cleanRenewalField(props.defaultSection) ||
      '—',
  }
})

const currentRates = computed(() => resolveCurrentEmployeeRates(props.employee || {}))
const hasCurrentRates = computed(
  () =>
    currentRates.value.daily_rate > 0 ||
    currentRates.value.monthly_rate > 0 ||
    currentRates.value.annual_rate > 0,
)
const rateChanged = computed(() => {
  const cur = currentRates.value
  return (
    Math.abs(Number(form.daily_rate || 0) - cur.daily_rate) > 0.009 ||
    Math.abs(Number(form.monthly_rate || 0) - cur.monthly_rate) > 0.009 ||
    Math.abs(Number(form.annual_rate || 0) - cur.annual_rate) > 0.009
  )
})

function uniqueLabels(values) {
  const map = new Map()
  for (const val of values) {
    const label = cleanRenewalField(val).replace(/\s+/g, ' ')
    const key = normalizeComparisonText(label)
    if (label && !map.has(key)) map.set(key, label)
  }
  return [...map.values()]
}

const designationOptions = computed(() => {
  const targetStatus = normalizeComparisonText(props.status)
  const fromStatuses = (props.employmentStatuses || [])
    .filter(
      (item) => !targetStatus || normalizeComparisonText(lookupDescription(item)) === targetStatus,
    )
    .flatMap((item) => (item.designations || []).map(lookupDescription))
  return uniqueLabels([...fromStatuses, form.designation])
})

const salaryGradeOptions = computed(() => {
  const options = getAppointmentSalaryGradeOptions({
    status: props.status,
    salaries: props.salaries,
    salarySchedules: props.salarySchedules,
  })
  return uniqueLabels([...options, form.salary_grade])
})

const stepOptions = computed(() => {
  const options = getAppointmentStepOptions({
    status: props.status,
    salaryGrade: form.salary_grade,
    salaries: props.salaries,
    salarySchedules: props.salarySchedules,
  }).map((step) => normalizeStepValue(step))
  return uniqueLabels([...options, form.step])
})

function filterList(sourceOptions, inputKey) {
  const raw = comboInputs[inputKey] || ''
  const query = raw.toLowerCase().trim()
  if (!query || normalizeComparisonText(raw) === normalizeComparisonText(form[inputKey])) {
    return sourceOptions
  }
  return sourceOptions.filter((option) => String(option).toLowerCase().includes(query))
}

const filteredDesignationOptions = computed(() =>
  filterList(designationOptions.value, 'designation'),
)
const filteredSalaryGradeOptions = computed(() =>
  filterList(salaryGradeOptions.value, 'salary_grade'),
)
const filteredStepOptions = computed(() => filterList(stepOptions.value, 'step'))

function resetComboInputs() {
  Object.keys(comboInputs).forEach((key) => {
    comboInputs[key] = ''
  })
}

function populateSalaryFields(employee = {}) {
  const rates = extractEmployeeRates(employee)
  form.salary_grade = cleanRenewalField(
    employee.salary_grade ?? employee.grade ?? employee.grades ?? employee.salaryGrade,
  )
  form.step = normalizeStepValue(employee.step ?? employee.steps ?? employee.step_no)
  form.daily_rate = rates.daily_rate
  form.monthly_rate = rates.monthly_rate
  form.annual_rate = rates.annual_rate
  comboInputs.salary_grade = ''
  comboInputs.step = ''
}

function populateAllFields() {
  const employee = props.employee || {}
  designationEdited.value = false
  salaryEdited.value = false
  form.designation = cleanRenewalField(employee.designation)
  populateSalaryFields(employee)
  resetComboInputs()
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) populateAllFields()
  },
  { immediate: true },
)

watch(
  () => props.employee,
  (employee) => {
    if (!props.modelValue || !employee) return
    if (!designationEdited.value) {
      form.designation = cleanRenewalField(employee.designation)
      comboInputs.designation = ''
    }
    if (!salaryEdited.value) {
      populateSalaryFields(employee)
    }
  },
)

function selectDesignation(value) {
  designationEdited.value = true
  form.designation = cleanRenewalField(value)
  comboInputs.designation = ''
}

function commitDesignation() {
  const value = cleanRenewalField(comboInputs.designation)
  if (value) {
    designationEdited.value = true
    form.designation = value
  }
  comboInputs.designation = ''
}

function applyScheduleRates() {
  const breakdown = getAppointmentSalaryBreakdown({
    status: props.status,
    salaryGrade: form.salary_grade,
    step: form.step,
    salaries: props.salaries,
    salarySchedules: props.salarySchedules,
  })
  if (breakdown.monthly > 0 || breakdown.daily > 0) {
    form.daily_rate = breakdown.daily
    form.monthly_rate = breakdown.monthly
    form.annual_rate = breakdown.annual
  }
}

function handleSalaryGradeChange(value) {
  salaryEdited.value = true
  form.salary_grade = cleanRenewalField(value)
  comboInputs.salary_grade = ''
  if (form.step && !stepOptions.value.includes(form.step)) {
    form.step = stepOptions.value[0] || ''
  }
  applyScheduleRates()
}

function handleStepChange(value) {
  salaryEdited.value = true
  form.step = normalizeStepValue(value)
  comboInputs.step = ''
  applyScheduleRates()
}

function commitComboAndApplySalary(field) {
  const value = cleanRenewalField(comboInputs[field])
  comboInputs[field] = ''
  if (!value) return
  if (field === 'salary_grade') handleSalaryGradeChange(value)
  else if (field === 'step') handleStepChange(value)
}

function handleRateInput(source, rawValue) {
  const numeric = rawValue === '' || rawValue === null ? 0 : Number(rawValue)
  if (!Number.isFinite(numeric)) return
  salaryEdited.value = true
  const computedRates = computeRatesFromField(source, numeric)
  if (source === 'daily') {
    form.daily_rate = rawValue === '' ? 0 : numeric
    form.monthly_rate = computedRates.monthly_rate
    form.annual_rate = computedRates.annual_rate
  } else if (source === 'monthly') {
    form.daily_rate = computedRates.daily_rate
    form.monthly_rate = rawValue === '' ? 0 : numeric
    form.annual_rate = computedRates.annual_rate
  } else {
    form.daily_rate = computedRates.daily_rate
    form.monthly_rate = computedRates.monthly_rate
    form.annual_rate = rawValue === '' ? 0 : numeric
  }
}

function resetToCurrentRates() {
  salaryEdited.value = true
  const cur = currentRates.value
  form.daily_rate = cur.daily_rate
  form.monthly_rate = cur.monthly_rate
  form.annual_rate = cur.annual_rate
}

function closeDialog() {
  emit('update:modelValue', false)
}

function submitForm() {
  commitDesignation()
  commitComboAndApplySalary('salary_grade')
  commitComboAndApplySalary('step')

  emit('save', {
    designation: form.designation,
    salary_grade: form.salary_grade,
    step: form.step,
    daily_rate: form.daily_rate,
    monthly_rate: form.monthly_rate,
    annual_rate: form.annual_rate,
  })
  closeDialog()
}
</script>

<style scoped>
.renewal-edit-card {
  width: 820px;
  max-width: 95vw;
  max-height: calc(100vh - 32px);
  overflow: hidden;
  background: #f5f7fa;
  border-radius: 10px;
}

.modal-header {
  background: linear-gradient(135deg, #1b8a3e, #44b868);
  flex-shrink: 0;
}

.modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
}

.modal-subtitle {
  opacity: 0.88;
}

.modal-body-wrap {
  flex: 1;
  overflow: hidden;
}

.edit-form {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px 18px 12px;
}

.form-section {
  margin-bottom: 14px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 10px 14px;
  color: #004d25;
  background: #eaeff6;
  border-bottom: 1px solid #f2f4f8;
  font-size: 12.5px;
  font-weight: 800;
  text-transform: uppercase;
}

.salary-reference {
  font-size: 11px;
  font-weight: 600;
  text-transform: none;
  color: #365743;
}

.assignment-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.salary-grid {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.span-full {
  grid-column: 1 / -1;
}

.span-2 {
  grid-column: span 2;
}

.field-control :deep(.q-field__control) {
  min-height: 40px;
  border-radius: 4px;
  background: #ffffff;
}

.field-readonly :deep(.q-field__control) {
  background: #f8fafc;
}

.field-readonly :deep(.q-field__native) {
  color: #475569;
  font-weight: 500;
}

.field-control :deep(.q-field__native),
.field-control :deep(.q-field__input) {
  font-weight: 600;
  color: #1f2937;
}

.modal-actions {
  position: sticky;
  bottom: 0;
  margin: 0 -18px;
  padding: 10px 18px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

@media (max-width: 700px) {
  .assignment-grid,
  .salary-grid {
    grid-template-columns: 1fr;
  }

  .span-2,
  .span-full {
    grid-column: span 1;
  }
}
</style>
