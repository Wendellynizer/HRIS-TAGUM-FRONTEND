<template>
  <q-dialog
    :model-value="modelValue"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="pds-modal-card pds-modal-card--view column no-wrap">
      <q-card-section
        class="pds-modal-header row items-center justify-between no-wrap q-pa-md border-none"
      >
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="pds-modal-avatar">
            <q-icon :name="modalIcon" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              {{ modalTitle }}
            </div>
          </div>
        </div>

        <q-btn flat round dense icon="close" color="white" @click="close" />
      </q-card-section>
      <q-card flat bordered class="detail-card q-mb-none q-pa-none">
        <q-card-section class="detail-head justify-between row">
          <div class="employee-header justify-start">
            <div class="employee-identity">
              <q-avatar
                size="64px"
                color="blue-grey-1"
                text-color="primary"
                class="employee-avatar"
              >
                <img
                  v-if="employeeProfilePicture"
                  :src="employeeProfilePicture"
                  alt="Employee profile"
                />
                <span v-else class="text-weight-bold text-h6">
                  {{ getInitials(employeeDisplayName) || '—' }}
                </span>
              </q-avatar>

              <div class="employee-copy">
                <div class="employee-title-row">
                  <div class="employee-name">
                    {{ employeeDisplayName || 'Employee information unavailable' }}
                  </div>
                  <q-badge color="blue-1" text-color="primary" class="employee-id-badge">
                    ID #{{ employeeControlNumber || '—' }}
                  </q-badge>
                </div>
              </div>
            </div>
          </div>
          <div class="justify-end items-center employee-actions q-gutter-xs">
            <template v-if="showApprovalActions">
              <q-btn outline color="negative" label="Reject" @click="$emit('reject')" size="13px" />
              <q-btn
                outline
                color="positive"
                label="Approve"
                :loading="approving"
                @click="$emit('approve')"
                size="13px"
              />
            </template>
          </div>
        </q-card-section>
      </q-card>

      <q-card-section class="col column no-wrap q-pa-none service-form-container relative-position">
        <div class="pending-status-line q-mx-xs q-mt-xs" :class="statusBarClass">
          <q-icon :name="statusBarIcon" size="16px" class="q-mr-xs" />
          <span class="text-weight-bold">{{ statusLabel }}</span>
          <span class="text-caption q-ml-xs pending-status-sub">
            — submitted {{ formatDate(request?.requestedAt) }}
          </span>
        </div>

        <div v-if="request?.status === 'rejected' && request?.remarks" class="remarks-box q-mx-md">
          <div class="text-caption text-weight-bold text-grey-8">Rejection Remarks</div>
          <div class="text-body2">{{ request.remarks }}</div>
        </div>

        <div class="service-view">
          <div v-for="section in viewSections" :key="section.title" class="form-section">
            <div class="section-title">
              <q-icon :name="section.icon" size="16px" />
              {{ section.title }}
            </div>
            <div class="view-grid" :class="{ 'view-grid--salary': section.layout === 'salary' }">
              <div
                v-for="field in section.fields"
                :key="field.key"
                class="view-field"
                :class="{
                  'view-field-pending': isFieldPending(field.key),
                  'view-field--salary-info':
                    section.layout === 'salary' && ['salary_grade', 'step'].includes(field.key),
                  'view-field--rate':
                    section.layout === 'salary' &&
                    ['daily_rate', 'monthly_rate', 'annual_rate'].includes(field.key),
                }"
              >
                <div class="view-field-label">{{ field.label }}</div>
                <div class="view-field-value">{{ viewFieldValue(field.key) }}</div>
                <div v-if="isFieldPending(field.key)" class="view-field-was">
                  <svg
                    class="view-field-change-arrow"
                    viewBox="0 0 16 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M16 12H11C8.2 12 6 9.8 6 7V2" />
                    <path d="M2.5 5.5 6 2l3.5 3.5" />
                  </svg>
                  <span class="was">Was: {{ previousValueFor(field.key) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- <q-card-actions class="service-form-actions row justify-end q-pa-sm q-pr-lg q-pb-none">
            <template v-if="showApprovalActions">
              <q-btn outline color="negative" label="Reject" @click="$emit('reject')" size="13px" />
              <q-btn
                outline
                color="positive"
                label="Approve"
                :loading="approving"
                @click="$emit('approve')"
                size="13px"
              />
            </template>
          </q-card-actions> -->
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'
import { getInitials } from '@/utils/stringUtils'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  request: { type: Object, default: null },
  subtitle: { type: String, default: '' },
  showApprovalActions: { type: Boolean, default: false },
  approving: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'approve', 'reject'])

function close() {
  emit('update:modelValue', false)
}

const employee = computed(
  () =>
    props.request?.employee ||
    props.request?.employeeProfile ||
    props.request?.profile ||
    props.request?.requested?.employee ||
    props.request?.requested?.employeeProfile ||
    {},
)

const employeeProfile = computed(
  () =>
    employee.value?.personal_info ??
    employee.value?.personalInfo ??
    employee.value?.employee_profile ??
    employee.value?.employeeProfile ??
    employee.value,
)

function employeeValue(...keys) {
  for (const source of [employeeProfile.value, employee.value]) {
    for (const key of keys) {
      const value = source?.[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
      if (typeof value === 'number') return String(value)
    }
  }
  return ''
}

const employeeDisplayName = computed(() => {
  const fullName =
    employeeValue('employee_name', 'employeeName', 'fullname', 'full_name', 'fullName', 'name') ||
    [
      employeeValue('firstname', 'first_name'),
      employeeValue('middlename', 'middle_name'),
      employeeValue('surname', 'last_name'),
    ]
      .filter(Boolean)
      .join(' ')

  return fullName || props.request?.name || props.subtitle
})

const employeeControlNumber = computed(
  () =>
    employeeValue('control_no', 'ControlNo', 'controlNo', 'pmid', 'PMID') ||
    props.request?.controlNo ||
    props.request?.employeeProfileId ||
    '',
)

const employeeProfilePicture = computed(() =>
  employeeValue('profile_picture', 'profilePicture', 'photo', 'avatar'),
)

const fieldLabels = {
  from_date: 'Date From',
  to_date: 'Date To',
  branch: 'Branch',
  office: 'Office',
  division: 'Division',
  section: 'Section',
  status: 'Status',
  designation: 'Designation',
  salary_grade: 'SG',
  step: 'Step',
  daily_rate: 'Daily Rate',
  monthly_rate: 'Monthly Rate',
  annual_rate: 'Yearly Rate',
  SepDate: 'Sep. Date',
  SepCause: 'Sep. Cause',
  LVRemarks: 'LV Remarks',
  renew: 'Renew',
  charges: 'Charges',
}

const fieldAliases = {
  from_date: ['from_date', 'FromDate'],
  to_date: ['to_date', 'ToDate'],
  branch: ['branch', 'branch_name', 'bran_code', 'branch_code', 'Branch', 'BranCode'],
  office: ['office', 'office_name', 'off_code', 'office_code', 'Office', 'OffCode'],
  division: [
    'division',
    'divisions',
    'division_name',
    'div_code',
    'division_code',
    'Division',
    'Divisions',
  ],
  section: [
    'section',
    'sections',
    'section_name',
    'sec_code',
    'section_code',
    'Section',
    'Sections',
  ],
  status: ['status', 'status_name', 'stat_code', 'status_code', 'Status', 'StatCode'],
  designation: [
    'designation',
    'designation_name',
    'desig_code',
    'designation_code',
    'Designation',
    'DesigCode',
  ],
  salary_grade: ['salary_grade', 'salaryGrade', 'grades', 'sg', 'grade'],
  step: ['step', 'steps', 'step_no', 'step_number'],
  daily_rate: ['daily_rate', 'rate_day', 'daily', 'rateDay'],
  monthly_rate: ['monthly_rate', 'rate_mon', 'rate_month', 'monthly', 'salary'],
  annual_rate: ['annual_rate', 'rate_year', 'rate_annual', 'annual'],
  SepDate: ['SepDate', 'separation_date', 'sep_date', 'sepDate'],
  SepCause: ['SepCause', 'separation_cause', 'sep_cause', 'sepCause'],
  LVRemarks: ['LVRemarks', 'leave_remarks', 'lv_remarks', 'lvRemarks'],
  renew: ['renew'],
  charges: ['charges', 'Charges'],
}

const viewSections = [
  {
    title: 'Assignment Details',
    icon: 'assignment_ind',
    fields: [
      { key: 'from_date', label: 'Date From' },
      { key: 'to_date', label: 'Date To' },
      { key: 'status', label: 'Status' },
      { key: 'designation', label: 'Designation' },
      { key: 'branch', label: 'Branch' },
      { key: 'office', label: 'Office' },
      { key: 'division', label: 'Division' },
      { key: 'section', label: 'Section' },
    ],
  },
  {
    title: 'Salary Details',
    icon: 'payments',
    layout: 'salary',
    fields: [
      { key: 'salary_grade', label: 'Salary Grade' },
      { key: 'step', label: 'Step' },
      { key: 'daily_rate', label: 'Daily Rate' },
      { key: 'monthly_rate', label: 'Monthly Rate' },
      { key: 'annual_rate', label: 'Yearly Rate' },
    ],
  },
  {
    title: 'Separation & Remarks',
    icon: 'description',
    fields: [
      { key: 'SepDate', label: 'Sep. Date' },
      { key: 'SepCause', label: 'Sep. Cause' },
      { key: 'LVRemarks', label: 'LV Remarks' },
      { key: 'renew', label: 'Renew' },
      { key: 'charges', label: 'Charges' },
    ],
  },
]

const RATE_KEYS = ['daily_rate', 'monthly_rate', 'annual_rate']

function normalizeDate(value) {
  return value ? String(value).split('T')[0] : ''
}

function fieldValue(source, key) {
  return (fieldAliases[key] || [key])
    .map((field) => source?.[field])
    .find((value) => value !== null && value !== undefined)
}

function displayFieldValue(value, key) {
  if (value === null || value === undefined || value === '') return '—'
  if (key === 'from_date' || key === 'to_date' || key === 'SepDate') return normalizeDate(value)
  return value
}

function normalizeComparisonText(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase()
}

function normalizeComparisonValue(value, key) {
  const normalized =
    key === 'from_date' || key === 'to_date' || key === 'SepDate' ? normalizeDate(value) : value
  return normalizeComparisonText(normalized)
}

// which source feeds the visible fields: requested data for create/edit, original for delete
const activeSource = computed(() => {
  const req = props.request
  if (!req) return {}
  return req.type === 'delete' ? req.original : req.requested
})

function viewFieldValue(key) {
  const value = fieldValue(activeSource.value, key)
  if (RATE_KEYS.includes(key)) {
    const num = Number(value)
    return Number.isFinite(num) && num > 0
      ? `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : '—'
  }
  return displayFieldValue(value, key)
}

function previousValueFor(key) {
  return displayFieldValue(fieldValue(props.request?.original, key), key)
}

const diffRows = computed(() => {
  const req = props.request
  if (!req || req.type !== 'edit') return []
  return Object.keys(fieldLabels)
    .filter(
      (key) =>
        normalizeComparisonValue(fieldValue(req.original, key), key) !==
        normalizeComparisonValue(fieldValue(req.requested, key), key),
    )
    .map((key) => ({
      key,
      label: fieldLabels[key],
      before: displayFieldValue(fieldValue(req.original, key), key),
      after: displayFieldValue(fieldValue(req.requested, key), key),
    }))
})

const diffKeys = computed(() => new Set(diffRows.value.map((r) => r.key)))

function isFieldPending(key) {
  return props.request?.type === 'edit' && diffKeys.value.has(key)
}

const modalIcon = computed(() => {
  const type = props.request?.type
  if (type === 'create') return 'add_card'
  if (type === 'delete') return 'delete_forever'
  return 'edit_note'
})

const modalTitle = computed(() => {
  const type = props.request?.type
  if (type === 'create') return 'Add Request'
  if (type === 'delete') return 'Delete Request'
  return 'Edit Request'
})

const statusLabel = computed(() => {
  const status = props.request?.status
  const type = props.request?.type
  if (status === 'approved') return 'Approved'
  if (status === 'rejected') return 'Rejected'
  if (type === 'create') return 'Pending addition approval'
  if (type === 'delete') return 'Pending deletion approval'
  return 'Pending edit approval'
})

const statusBarClass = computed(() => {
  const status = props.request?.status
  if (status === 'approved') return 'pending-status-line--create'
  if (status === 'rejected') return 'pending-status-line--delete'
  const type = props.request?.type
  if (type === 'create') return 'pending-status-line--create'
  if (type === 'delete') return 'pending-status-line--delete'
  return 'pending-status-line--edit'
})

const statusBarIcon = computed(() => {
  const status = props.request?.status
  if (status === 'approved') return 'check_circle'
  if (status === 'rejected') return 'cancel'
  const type = props.request?.type
  if (type === 'create') return 'add_circle'
  if (type === 'delete') return 'remove_circle'
  return 'create'
})

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '—'
}
</script>

<style scoped>
.pds-modal-card {
  width: 980px;
  max-width: 95vw;
  height: auto;
  min-height: 733px;
  max-height: calc(100vh - 32px);
  overflow: hidden;
  background: #f5f7fa;
}

.pds-modal-card--view {
  width: 900px;
  min-height: unset;
}

.pds-modal-header {
  background: linear-gradient(135deg, #1976d2, #1565c0);
  flex-shrink: 0;
}

.pds-modal-card--view .pds-modal-header {
  padding: 8px 12px;
}

.pds-modal-card--view .pds-modal-avatar {
  width: 30px;
  height: 30px;
  min-width: 30px;
  font-size: 17px;
}

.pds-modal-card--view .pds-modal-header .text-subtitle1 {
  font-size: 15px;
}

.detail-card {
  margin: 4px 14px 0;
  overflow: hidden;
  border-color: #e3e8ef;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.05);
}

.employee-header,
.employee-identity,
.employee-title-row,
.employee-meta,
.employee-actions,
.employee-meta-item {
  display: flex;
  align-items: center;
}

.employee-header {
  gap: 20px;
}

.employee-identity {
  min-width: 0;
  gap: 16px;
}

.employee-avatar {
  flex: 0 0 auto;
  border: 1px solid #dbeafe;
  border-radius: 50%;
}

.employee-avatar :deep(img) {
  object-fit: cover;
}

.employee-copy {
  min-width: 0;
}

.employee-title-row {
  flex-wrap: wrap;
  gap: 8px 12px;
}

.employee-name {
  color: #172033;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
}

.employee-id-badge {
  padding: 5px 8px;
  border: 1px solid #bfdbfe;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.25px;
}

.employee-meta {
  flex-wrap: wrap;
  gap: 6px 18px;
  margin-top: 8px;
}

.employee-meta-item {
  min-width: 0;
  gap: 6px;
  color: #667085;
  font-size: 12px;
  line-height: 1.4;
}

.employee-meta-item .q-icon {
  flex: 0 0 auto;
  color: #98a2b3;
}

.pds-modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.modal-subtitle {
  opacity: 0.82;
}

.service-form-container {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.pds-modal-card--view .pending-status-line {
  padding: 6px 10px;
  font-size: 11.5px;
  margin: 8px 16px;
}

.service-view {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 2px 16px 0 14px;
}

.pending-status-line {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 6px;
  font-size: 12px;
  margin: 10px 20px;
}

.detail-head {
  padding: 8px;
  background: linear-gradient(90deg, rgba(25, 118, 210, 0.1), rgba(255, 255, 255, 0) 52%), #ffffff;
}

.employee-avatar {
  border: 3px solid #ffffff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
}

.pending-status-sub {
  opacity: 0.75;
}

.pending-status-line--edit {
  background: #fef3c7;
  color: #b45309;
}

.pending-status-line--create {
  background: #dcfce7;
  color: #15803d;
}

.pending-status-line--delete {
  background: #fee2e2;
  color: #b91c1c;
}

.remarks-box {
  padding: 10px 12px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.form-section {
  margin-bottom: 10px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  color: #1976d2;
  background: #eaeff6;
  border-bottom: 1px solid #f2f4f8;
  font-size: 11.5px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.view-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 20px;
  padding: 12px;
}

.view-grid--salary {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.view-field {
  min-width: 0;
  padding-bottom: 4px;
  border-bottom: 1px dashed #e2e6ec;
}

.view-field--salary-info,
.view-field--rate {
  grid-column: span 1;
}

.view-field-label {
  color: #6b7280;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.view-field-value {
  margin-top: 1px;
  color: #1f2937;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  word-break: break-word;
  white-space: pre-wrap;
}

.view-field-was {
  display: flex;
  align-items: center;
  gap: 0;
  margin-top: 0px;
  color: #b45309;
  font-size: 10.5px;
}

.was {
  max-height: 10px;
  align-items: center;
  margin-left: 7px;
}

.view-field-change-arrow {
  width: 16px;
  height: 20px;
  flex: 0 0 auto;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.6;
}

.view-field-pending .view-field-value {
  color: #b45309;
}

.service-form-actions {
  position: sticky;
  bottom: 0;
  margin: 0 -20px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

@media (max-width: 700px) {
  .pds-modal-card {
    min-height: calc(100vh - 32px);
  }

  .detail-card {
    margin: 8px 8px 0;
  }

  .employee-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .employee-identity {
    align-items: flex-start;
  }

  .employee-avatar {
    width: 38%;
    height: 38px;
    min-width: 48px;
  }

  .employee-name {
    font-size: 16px;
  }

  .employee-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .view-grid--salary {
    grid-template-columns: 1fr;
  }

  .view-field--salary-info,
  .view-field--rate {
    grid-column: span 1;
  }
}
</style>
