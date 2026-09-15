<template>
  <q-dialog
    :model-value="modelValue"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card class="pds-modal-card column no-wrap">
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
            <div class="text-caption text-white modal-subtitle">
              {{ subtitle }}
            </div>
          </div>
        </div>

        <q-btn flat round dense icon="close" color="white" @click="close" />
      </q-card-section>

      <q-card-section class="col q-pa-none service-form-container relative-position">
        <div class="pending-status-line q-mx-xs q-mt-xs" :class="statusBarClass">
          <q-icon :name="statusBarIcon" size="16px" class="q-mr-xs" />
          <span class="text-weight-bold">{{ statusLabel }}</span>
          <span class="text-caption q-ml-xs pending-status-sub">
            — submitted {{ formatDate(request?.requestedAt) }}
          </span>
        </div>

        <div
          v-if="request?.status === 'rejected' && request?.remarks"
          class="remarks-box q-mx-md q-mt-md"
        >
          <div class="text-caption text-weight-bold text-grey-8">Rejection Remarks</div>
          <div class="text-body2">{{ request.remarks }}</div>
        </div>

        <!-- EDIT: diff panel, same look as ServiceRecordsList pending-changes-panel -->
        <!-- <div v-if="request?.type === 'edit'" class="pending-changes-panel q-mx-md q-mt-md">
          <div class="text-subtitle2 text-weight-bold">Changed data</div>
          <div v-if="diffRows.length === 0" class="text-body2 text-grey-7 q-mt-xs">
            No field differences found.
          </div>
          <div v-for="row in diffRows" :key="row.key" class="pending-change-row">
            <div class="text-caption text-weight-bold text-grey-8">{{ row.label }}</div>
            <div class="row items-center q-gutter-sm">
              <span class="col text-negative">Was: {{ row.before }}</span>
              <q-icon name="arrow_forward" size="16px" color="grey-6" />
              <span class="col text-positive text-weight-bold">Changed to: {{ row.after }}</span>
            </div>
          </div>
        </div> -->

        <div v-else class="q-mx-md q-mt-md">
          <div
            class="text-subtitle2 text-weight-bold"
            :class="{ 'text-negative': request?.type === 'delete' }"
          >
            {{ request?.type === 'delete' ? 'Record to be deleted' : 'Requested record details' }}
          </div>
        </div>

        <div class="service-form q-pt-sm">
          <div class="form-section">
            <div class="section-title">Assignment Details</div>
            <div class="form-grid1">
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('from_date')" class="pds-field-was"
                  >Was: {{ previousValueFor('from_date') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Date From"
                  :class="{ 'pds-field-pending': isFieldPending('from_date') }"
                  class="pds-field"
                  :model-value="displayValue('from_date')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('to_date')" class="pds-field-was"
                  >Was: {{ previousValueFor('to_date') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Date To"
                  :class="{ 'pds-field-pending': isFieldPending('to_date') }"
                  class="pds-field"
                  :model-value="displayValue('to_date')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('status')" class="pds-field-was"
                  >Was: {{ previousValueFor('status') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Status"
                  :class="{ 'pds-field-pending': isFieldPending('status') }"
                  class="pds-field"
                  :model-value="displayValue('status')"
                />
              </div>
              <div class="pds-field-wrap span-3">
                <span v-if="isFieldPending('designation')" class="pds-field-was"
                  >Was: {{ previousValueFor('designation') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Designation"
                  :class="{ 'pds-field-pending': isFieldPending('designation') }"
                  class="pds-field span-3"
                  :model-value="displayValue('designation')"
                />
              </div>
            </div>
            <div class="form-grid">
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('branch')" class="pds-field-was"
                  >Was: {{ previousValueFor('branch') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Branch"
                  :class="{ 'pds-field-pending': isFieldPending('branch') }"
                  class="pds-field"
                  :model-value="displayValue('branch')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('office')" class="pds-field-was"
                  >Was: {{ previousValueFor('office') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Office"
                  :class="{ 'pds-field-pending': isFieldPending('office') }"
                  class="pds-field"
                  :model-value="displayValue('office')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('division')" class="pds-field-was"
                  >Was: {{ previousValueFor('division') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Division"
                  :class="{ 'pds-field-pending': isFieldPending('division') }"
                  class="pds-field"
                  :model-value="displayValue('division')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('section')" class="pds-field-was"
                  >Was: {{ previousValueFor('section') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Section"
                  :class="{ 'pds-field-pending': isFieldPending('section') }"
                  class="pds-field"
                  :model-value="displayValue('section')"
                />
              </div>
            </div>
          </div>

          <div class="form-section">
            <div class="section-title">Salary Details</div>
            <div class="salary-grid">
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('salary_grade')" class="pds-field-was"
                  >Was: {{ previousValueFor('salary_grade') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="SG"
                  :class="{ 'pds-field-pending': isFieldPending('salary_grade') }"
                  class="pds-field"
                  :model-value="displayValue('salary_grade')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('step')" class="pds-field-was"
                  >Was: {{ previousValueFor('step') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Step"
                  :class="{ 'pds-field-pending': isFieldPending('step') }"
                  class="pds-field"
                  :model-value="displayValue('step')"
                />
              </div>
              <div class="pds-field-wrap span-2">
                <span v-if="isFieldPending('daily_rate')" class="pds-field-was"
                  >Was: {{ previousValueFor('daily_rate') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Daily Rate"
                  :class="{ 'pds-field-pending': isFieldPending('daily_rate') }"
                  class="pds-field"
                  :model-value="displayValue('daily_rate')"
                />
              </div>
              <div class="pds-field-wrap span-2">
                <span v-if="isFieldPending('monthly_rate')" class="pds-field-was"
                  >Was: {{ previousValueFor('monthly_rate') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Monthly Rate"
                  :class="{ 'pds-field-pending': isFieldPending('monthly_rate') }"
                  class="pds-field span-2"
                  :model-value="displayValue('monthly_rate')"
                />
              </div>
              <div class="pds-field-wrap span-2">
                <span v-if="isFieldPending('annual_rate')" class="pds-field-was"
                  >Was: {{ previousValueFor('annual_rate') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Yearly Rate"
                  :class="{ 'pds-field-pending': isFieldPending('annual_rate') }"
                  class="pds-field span-2"
                  :model-value="displayValue('annual_rate')"
                />
              </div>
            </div>
          </div>

          <div class="form-section">
            <div class="section-title">Separation & Remarks</div>
            <div class="form-grid">
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('SepDate')" class="pds-field-was"
                  >Was: {{ previousValueFor('SepDate') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Sep. Date"
                  :class="{ 'pds-field-pending': isFieldPending('SepDate') }"
                  class="pds-field"
                  :model-value="displayValue('SepDate')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('SepCause')" class="pds-field-was"
                  >Was: {{ previousValueFor('SepCause') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Sep. Cause"
                  :class="{ 'pds-field-pending': isFieldPending('SepCause') }"
                  class="pds-field"
                  :model-value="displayValue('SepCause')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('LVRemarks')" class="pds-field-was"
                  >Was: {{ previousValueFor('LVRemarks') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="LV Remarks"
                  :class="{ 'pds-field-pending': isFieldPending('LVRemarks') }"
                  class="pds-field"
                  :model-value="displayValue('LVRemarks')"
                />
              </div>
              <div class="pds-field-wrap">
                <span v-if="isFieldPending('renew')" class="pds-field-was"
                  >Was: {{ previousValueFor('renew') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Renew"
                  :class="{ 'pds-field-pending': isFieldPending('renew') }"
                  class="pds-field"
                  :model-value="displayValue('renew')"
                />
              </div>
              <div class="pds-field-wrap span-2">
                <span v-if="isFieldPending('charges')" class="pds-field-was"
                  >Was: {{ previousValueFor('charges') }}</span
                >
                <q-input
                  outlined
                  dense
                  readonly
                  label="Charges"
                  :class="{ 'pds-field-pending': isFieldPending('charges') }"
                  class="pds-field span-2"
                  :model-value="displayValue('charges')"
                />
              </div>
            </div>
          </div>

          <q-card-actions class="service-form-actions row justify-end q-pa-sm q-pb-none">
            <!-- <q-btn flat color="grey-8" label="Close" @click="close" /> -->
            <template v-if="showApprovalActions">
              <q-btn unelevated color="negative" label="Reject" @click="$emit('reject')" />
              <q-btn
                unelevated
                color="positive"
                icon="check_circle" 
                label="Approve"
                :loading="approving"
                @click="$emit('approve')"
              />
            </template>
          </q-card-actions>
        </div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed } from 'vue'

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

function displayValue(key) {
  return displayFieldValue(fieldValue(activeSource.value, key), key)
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
  min-height: 600px;
  max-height: calc(100vh - 32px);
  overflow: hidden;
  background: #f5f7fa;
}

.pds-modal-header {
  background: linear-gradient(135deg, #1976d2, #1565c0);
  flex-shrink: 0;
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
  overflow: hidden;
}

.service-form {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  padding-left: 18px;
  padding-right: 20px;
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

.pending-changes-panel {
  padding: 12px 14px;
  border: 1px solid #fcd34d;
  border-radius: 4px;
  background: #fffbeb;
}

.pending-change-row {
  padding: 8px 0;
  border-top: 1px solid #fde68a;
}

.remarks-box {
  padding: 10px 12px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
}

.form-section {
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  padding: 10px 14px;
  color: #1976d2;
  background: #eaeff6;
  border-bottom: 1px solid #f2f4f8;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.form-grid1 {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.salary-grid {
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.span-2 {
  grid-column: span 2;
}

.span-3 {
  grid-column: span 3;
}

.pds-field :deep(.q-field__control) {
  min-height: 40px;
  border-radius: 4px;
  background: #ffffff;
}

.pds-field :deep(.q-field__native),
.pds-field :deep(.q-field__input) {
  font-weight: 600;
  color: #1f2937;
}

.pds-field-pending :deep(.q-field__control) {
  border: 1.5px solid #ef4444 !important;
  background: #fff5f5;
}

.pds-field-wrap {
  position: relative;
}

.pds-field-was {
  position: absolute;
  top: -6px;
  right: 12px;
  z-index: 1;
  padding: 0 4px;
  background: #ffffff;
  color: #b45309;
  font-size: 11px;
  line-height: 1;
}

.service-form-actions {
  position: sticky;
  bottom: 0;
  margin: 0 -20px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

@media (max-width: 700px) {
  .form-grid,
  .form-grid1,
  .salary-grid {
    grid-template-columns: 1fr;
  }

  .span-2,
  .span-3 {
    grid-column: span 1;
  }
}
</style>
