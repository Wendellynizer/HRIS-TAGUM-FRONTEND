<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="editor-dialog column no-wrap">
      <q-card-section class="editor-dialog-header row items-center no-wrap">
        <q-avatar size="40px" class="editor-header-icon">
          <q-icon name="edit_document" size="21px" />
        </q-avatar>
        <div class="q-ml-sm col min-w-0">
          <div class="text-subtitle1 text-weight-bold text-blue-grey-9 ellipsis">
            Appointment Editor
          </div>
        </div>
        <span v-if="plantCodeLabel" class="plant-code-badge q-mr-sm">
          {{ plantCodeLabel }}
        </span>
        <q-btn
          flat
          round
          dense
          icon="close"
          color="grey-7"
          aria-label="Close appointment editor"
          @click="closeDialog"
        />
      </q-card-section>

      <q-separator />

      <q-card-section class="editor-dialog-body col q-pa-none">
        <section class="renewal-workspace">
          <aside class="renewal-details">
            <div class="document-heading">
              <q-avatar size="34px" class="document-icon">
                <q-icon name="description" size="18px" />
              </q-avatar>
              <div>
                <div class="section-heading">Appointment document</div>
                <div class="text-caption">Document details and signatories</div>
              </div>
            </div>

            <div class="document-fields">
              <q-select
                v-model="form.type"
                :options="filteredNatureOptions"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                emit-value
                map-options
                new-value-mode="add-unique"
                label="Nature of appointment"
                :input-value="natureInput"
                @filter="filterNatureOptions"
                @new-value="addCustomNature"
                @input-value="natureInput = $event || ''"
                @blur="commitCustomNature"
                @popup-hide="commitCustomNature"
              />

              <q-select
                v-if="showOfficeAssignment"
                :model-value="form.officeAssignment"
                :options="filteredOfficeAssignments"
                outlined
                dense
                clearable
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Office assignment"
                :input-value="officeAssignmentInput"
                @update:model-value="updateOfficeAssignment"
                @filter="filterOfficeAssignments"
                @new-value="addCustomOfficeAssignment"
                @input-value="officeAssignmentInput = $event || ''"
                @blur="commitCustomOfficeAssignment"
                @popup-hide="commitCustomOfficeAssignment"
              >
                <template #no-option>
                  <q-item
                    v-if="officeAssignmentInput.trim()"
                    clickable
                    @click="commitCustomOfficeAssignment"
                  >
                    <q-item-section class="text-caption">
                      Use "{{ officeAssignmentInput.trim() }}"
                    </q-item-section>
                  </q-item>
                  <q-item v-else>
                    <q-item-section class="text-grey-7 text-caption">
                      Type an office assignment
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>

              <q-select
                v-model="form.fund"
                :options="computedFundOptions"
                outlined
                dense
                emit-value
                map-options
                label="Fund"
              />

              <q-input v-model="form.head" outlined dense label="Head" />
              <q-input v-model="form.hrm" outlined dense label="HRM" readonly />
              <q-input v-model="form.mayor" outlined dense label="Mayor" readonly />

              <div class="document-group-label">Document dates</div>
              <div class="document-dates">
                <q-input
                  v-model="form.datePrepared"
                  outlined
                  dense
                  type="date"
                  label="Date prepared"
                />
                <q-input v-model="form.dateIssued" outlined dense type="date" label="Date issued" />
              </div>

              <!-- <div class="document-group-label">Appointment period</div>
              <div class="document-dates">
                <q-input
                  v-model="form.appointmentFrom"
                  outlined
                  dense
                  type="date"
                  label="Appointment from"
                  @update:model-value="handleAppointmentFromChange"
                />
                <q-input
                  v-model="form.appointmentTo"
                  outlined
                  dense
                  type="date"
                  label="Appointment to"
                  :disable="!getAppointmentEndDate(form.appointmentFrom)"
                  :min="form.appointmentFrom || undefined"
                  :max="
                    form.appointmentFrom ? `${form.appointmentFrom.slice(0, 4)}-12-31` : undefined
                  "
                />
              </div> -->
            </div>
          </aside>

          <main class="renewal-main">
            <section class="renewal-filters">
              <div class="filter-title-row">
                <div class="section-heading">
                  <q-icon name="filter_alt" size="17px" /> Appointment selection
                </div>
                <q-btn
                  flat
                  round
                  dense
                  icon="refresh"
                  color="primary"
                  :loading="reloading"
                  @click="emit('reload')"
                >
                  <q-tooltip>Reload plant code employees</q-tooltip>
                </q-btn>
              </div>

              <div class="filters-stack">
                <div
                  class="filters-grid filters-grid--top"
                  :class="{ 'filters-grid--casual': isCasualStatus }"
                >
                  <q-select
                    v-model="form.status"
                    :options="statusOptions"
                    outlined
                    dense
                    readonly
                    emit-value
                    map-options
                    label="Employee status"
                  />

                  <q-select
                    v-if="!isCasualStatus"
                    v-model="form.charge"
                    :options="filteredChargeOptions"
                    outlined
                    dense
                    clearable
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    new-value-mode="add-unique"
                    label="Charges"
                    :input-value="chargeInput"
                    @filter="filterCharges"
                    @new-value="addCustomCharge"
                    @input-value="chargeInput = $event || ''"
                    @blur="commitCustomCharge"
                    @popup-hide="commitCustomCharge"
                  />
                </div>

                <div class="filters-grid filters-grid--placement">
                  <q-select
                    v-model="form.office"
                    :options="officeOptions"
                    outlined
                    dense
                    emit-value
                    map-options
                    use-input
                    hide-selected
                    fill-input
                    input-debounce="0"
                    label="Office"
                    @filter="filterOffices"
                  />
                  <q-select
                    v-model="form.division"
                    :options="divisionOptions"
                    outlined
                    dense
                    clearable
                    emit-value
                    map-options
                    label="Division"
                    :disable="!form.office"
                  />
                  <q-select
                    v-model="form.section"
                    :options="sectionOptions"
                    outlined
                    dense
                    clearable
                    emit-value
                    map-options
                    label="Section"
                    :disable="!form.division"
                    :loading="loadingSections"
                  />
                </div>
              </div>

              <div class="filter-status q-mt-sm">
                <q-icon name="tune" size="15px" />
                <span v-if="!activeChips.length">No selection detail set</span>
                <div v-else class="active-filter-list">
                  <span v-for="chip in activeChips" :key="chip.key" class="active-filter">
                    {{ chip.value }}
                    <q-btn
                      v-if="chip.removable"
                      flat
                      round
                      dense
                      size="xs"
                      icon="close"
                      class="active-filter-remove"
                      :aria-label="`Clear ${chip.label}`"
                      @click="clearChip(chip.key)"
                    />
                  </span>
                </div>
              </div>
            </section>

            <section class="employee-renewals q-mt-md">
              <div class="row items-center">
                <div class="section-heading">
                  <q-icon name="groups" size="17px" />
                  Employees in appointment
                </div>
                <q-space />
                <span class="text-caption text-primary q-mx-sm" role="status" aria-live="polite">
                  {{ selectedEmployeeCount }} of {{ editorEmployees.length }} selected
                </span>
                <q-btn
                  flat
                  dense
                  color="primary"
                  icon="person_add"
                  label="Insert"
                  @click="openEmployeePicker"
                />
                <q-btn
                  flat
                  dense
                  color="negative"
                  icon="remove_circle_outline"
                  label="Remove"
                  :disable="!selectedIds.length"
                  @click="removeSelected"
                />
              </div>

              <q-markup-table flat bordered dense class="renewal-table q-mt-sm">
                <thead>
                  <tr>
                    <th class="select-cell">
                      <q-checkbox
                        :model-value="allEmployeesSelected"
                        :indeterminate="someEmployeesSelected"
                        dense
                        color="primary"
                        aria-label="Select all employees"
                        @update:model-value="setAllEmployeesSelected"
                      />
                    </th>
                    <th class="text-left">PMIS No.</th>
                    <th class="text-left">Name</th>
                    <th class="text-left">Designation</th>
                    <th class="text-right">Daily Rate</th>
                    <th class="text-right">Monthly Rate</th>
                    <th class="text-right">Annual Rate</th>
                    <th class="text-center">From Date</th>
                    <th class="text-center">To Date</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="employee in filteredEmployeeRows"
                    :key="employee.id"
                    :class="{ selected: selectedIds.includes(employee.id) }"
                    @click="toggleEmployee(employee.id)"
                  >
                    <td class="select-cell">
                      <q-checkbox
                        :model-value="selectedIds.includes(employee.id)"
                        dense
                        color="primary"
                        @click.stop="toggleEmployee(employee.id)"
                      />
                    </td>
                    <td class="nowrap-cell">{{ employee.pmis }}</td>
                    <td class="text-weight-medium wrap-cell">
                      <div>{{ employee.name }}</div>
                      <EmployeeAgeFlag :employee="employee" />
                    </td>
                    <td class="wrap-cell">{{ employee.designation }}</td>
                    <td class="text-right nowrap-cell">{{ displayDailyRate(employee) }}</td>
                    <td class="text-right nowrap-cell">{{ displayMonthlyRate(employee) }}</td>
                    <td class="text-right nowrap-cell">{{ displayAnnualRate(employee) }}</td>
                    <td class="text-center nowrap-cell">{{ displayDateFrom(employee) }}</td>
                    <td class="text-center nowrap-cell">{{ displayDateTo(employee) }}</td>
                  </tr>
                  <tr v-if="!filteredEmployeeRows.length">
                    <td colspan="9" class="empty-row">
                      <q-spinner v-if="reloading" color="primary" size="28px" />
                      <q-icon v-else name="groups" size="28px" />
                      <span>{{
                        reloading
                          ? 'Reloading employees…'
                          : editorEmployees.length
                            ? 'No employees match your search.'
                            : 'No employees in this appointment. Click Insert to add employees.'
                      }}</span>
                    </td>
                  </tr>
                </tbody>
              </q-markup-table>
            </section>
          </main>
        </section>
      </q-card-section>

      <q-separator />

      <q-card-actions class="editor-dialog-footer row items-center justify-end q-px-lg q-py-sm">
        <div class="row items-center q-gutter-sm">
          <q-btn flat color="grey-8" label="Cancel" :disable="saving" @click="closeDialog" />
          <q-btn
            unelevated
            color="primary"
            icon="check"
            label="Apply"
            :loading="saving"
            :disable="reloading"
            @click="submitEditor"
          />
        </div>
      </q-card-actions>
    </q-card>
  </q-dialog>

  <q-dialog v-model="employeePickerOpen" transition-show="scale" transition-hide="scale">
    <q-card class="employee-picker-dialog">
      <q-card-section class="picker-header row items-center no-wrap">
        <q-avatar size="38px" class="picker-icon">
          <q-icon name="group_add" />
        </q-avatar>
        <div class="q-ml-sm col">
          <div class="text-subtitle1 text-weight-bold">Add employees</div>
          <div class="text-caption text-grey-7">
            Search and select employees for this appointment.
          </div>
        </div>
        <q-btn v-close-popup flat round dense icon="close" />
      </q-card-section>
      <q-separator />
      <q-card-section class="q-pa-md q-pb-sm">
        <q-input
          v-model="employeeSearch"
          outlined
          dense
          clearable
          debounce="180"
          :loading="loadingAvailableEmployees"
          placeholder="Search PMIS number or employee name"
          @update:model-value="loadAvailableEmployees"
        >
          <template #prepend>
            <q-icon name="search" />
          </template>
        </q-input>
        <div class="picker-meta q-mt-sm">
          <span>{{
            loadingAvailableEmployees
              ? 'Loading employees…'
              : `${filteredAvailableEmployees.length} available`
          }}</span>
          <span>{{ pendingEmployeeIds.length }} selected</span>
        </div>
        <q-markup-table flat bordered dense class="picker-table q-mt-sm">
          <thead>
            <tr>
              <th class="select-cell"></th>
              <th class="text-left">PMIS No.</th>
              <th class="text-left">Employee</th>
              <th class="text-left">Designation</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="employeeLookupError">
              <td colspan="4" class="text-center text-negative q-pa-md">
                {{ employeeLookupError }}
                <q-btn flat dense color="primary" label="Retry" @click="loadAvailableEmployees()" />
              </td>
            </tr>
            <tr v-else-if="!loadingAvailableEmployees && !filteredAvailableEmployees.length">
              <td colspan="4" class="text-center text-grey-7 q-pa-md">
                No available employees match your search.
              </td>
            </tr>
            <tr
              v-for="employee in filteredAvailableEmployees"
              :key="employee.id"
              :class="{ selected: pendingEmployeeIds.includes(employee.id) }"
              @click="togglePendingEmployee(employee.id)"
            >
              <td class="select-cell">
                <q-checkbox
                  :model-value="pendingEmployeeIds.includes(employee.id)"
                  dense
                  color="primary"
                  @click.stop="togglePendingEmployee(employee.id)"
                />
              </td>
              <td>{{ employee.pmis }}</td>
              <td>
                {{ employee.name }}
                <EmployeeAgeFlag :employee="employee" class="q-ml-sm" />
              </td>
              <td>{{ employee.designation }}</td>
            </tr>
          </tbody>
        </q-markup-table>
      </q-card-section>
      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn v-close-popup flat label="Cancel" />
        <q-btn
          unelevated
          color="primary"
          icon="person_add"
          :label="`Add ${pendingEmployeeIds.length || ''} employee${pendingEmployeeIds.length === 1 ? '' : 's'}`"
          :disable="loadingAvailableEmployees || !pendingEmployeeIds.length"
          @click="addSelectedEmployees"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import appointmentService from '@/services/appointmentService'
import lookupService from '@/services/lookupService'
import EmployeeAgeFlag from '@/components/appointments/EmployeeAgeFlag.vue'
// import { getAppointmentEndDate } from '@/utils/appointmentDates'
import { getEmployeeAgeData } from '@/utils/employeeAge'
import { cleanRenewalField, extractEmployeeRates } from '@/utils/renewalEmployeeEdit'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  plant: { type: Object, default: null },
  plantData: { type: Object, default: null },
  employees: { type: Array, default: () => [] },
  status: { type: String, default: '' },
  offices: { type: Array, default: () => [] },
  fundOptions: { type: Array, default: () => [] },
  chargeOptions: { type: Array, default: () => [] },
  officeAssignments: { type: Array, default: () => [] },
  defaultHrm: { type: String, default: '' },
  defaultMayor: { type: String, default: '' },
  initialFilters: { type: Object, default: () => ({}) },
  reloading: { type: Boolean, default: false },
  saving: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'save', 'reload'])
const $q = useQuasar()
const today = new Date().toISOString().slice(0, 10)

const statusOptions = [
  { label: 'Casual', value: 'CASUAL' },
  { label: 'Job Order', value: 'CONTRACTUAL' },
  { label: 'Honorarium', value: 'HONORARIUM' },
]

const baseNatureOptions = [
  { label: 'Original', value: 'original' },
  { label: 'Promotion', value: 'promotion' },
  { label: 'Transfer', value: 'transfer' },
  { label: 'Reappointment', value: 'reappointment' },
  { label: 'Reclassification', value: 'reclassification' },
]

const form = ref(createDefaultForm())
const natureOptions = ref([...baseNatureOptions])
const filteredNatureOptions = ref([...baseNatureOptions])
const natureInput = ref('')

const officeAssignmentValues = ref([])
const filteredOfficeAssignments = ref([])
const officeAssignmentInput = ref('')

const chargeValues = ref([])
const filteredChargeOptions = ref([])
const chargeInput = ref('')

const filteredOffices = ref([])
const sections = ref([])
const loadingSections = ref(false)
const tableSearch = ref('')

const editorEmployees = ref([])
const selectedIds = ref([])

const employeePickerOpen = ref(false)
const employeeSearch = ref('')
const availableEmployees = ref([])
const loadingAvailableEmployees = ref(false)
const employeeLookupError = ref('')
const pendingEmployeeIds = ref([])
const pendingEmployeesById = new Map()
let employeeLookupRequest = 0

let sectionsRequest = 0
let initializing = false

function createDefaultForm() {
  return {
    type: 'original',
    officeAssignment: '',
    fund: null,
    head: '',
    hrm: '',
    mayor: '',
    datePrepared: today,
    dateIssued: today,
    appointmentFrom: '',
    appointmentTo: '',
    status: null,
    charge: null,
    office: null,
    division: null,
    section: null,
  }
}

function itemCode(item) {
  return (
    item?.section_code ||
    item?.division_code ||
    item?.office_code ||
    item?.code ||
    item?.Codes ||
    ''
  )
}

function itemLabel(item) {
  return item?.description || item?.name || item?.Descriptions || item?.Name || ''
}

function findMatchingOption(items, target) {
  const needle = String(target ?? '')
    .trim()
    .toLowerCase()
  if (!needle) return null
  return (items || []).find(
    (item) =>
      String(itemCode(item)).trim().toLowerCase() === needle ||
      itemLabel(item).trim().toLowerCase() === needle,
  )
}

function toIsoDate(value) {
  const raw = String(value ?? '').trim()
  if (!raw || raw === '—') return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10)
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toISOString().slice(0, 10)
}

function resolveEmployeeDisplayName(row = {}) {
  if (row.displayName) return row.displayName
  if (row.name && row.name !== '—') return row.name
  const composed = [row.surname, [row.firstname, row.middlename].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ')
  return composed || row.fullname1 || row.fullname || row.name3 || row.name1 || '—'
}

function normalizeEditorEmployee(row = {}, fallbackOffice = '') {
  const pmis = cleanRenewalField(row.pmis || row.control_no || row.ControlNo || row.id) || '—'
  const id = String(row.id || row.service_id || pmis)
  const dateFrom =
    cleanRenewalField(row.dateFrom || row.from_date || row.period_from_raw || row.period_from) ||
    '—'
  const dateTo =
    cleanRenewalField(row.dateTo || row.to_date || row.period_to_raw || row.period_to) || '—'

  return {
    ...row,
    ...getEmployeeAgeData(row),
    id,
    service_id: row.service_id ?? (row.control_no && row.id !== row.control_no ? row.id : null),
    control_no: String(row.control_no || row.ControlNo || pmis),
    pmis,
    name: resolveEmployeeDisplayName(row),
    office: cleanRenewalField(row.office) || fallbackOffice || '—',
    designation: cleanRenewalField(row.designation) || '—',
    dateFrom,
    dateTo,
  }
}

const isCasualStatus = computed(() => String(form.value.status || '').toUpperCase() === 'CASUAL')
const showOfficeAssignment = computed(
  () => !['CASUAL', 'HONORARIUM'].includes(String(form.value.status || '').toUpperCase()),
)

const plantCodeLabel = computed(() => props.plantData?.plant_code || props.plant?.plant_code || '')

const computedFundOptions = computed(() => {
  const opts = [...(props.fundOptions || [])]
  if (
    form.value.fund &&
    !opts.some((opt) => String(opt.value).toLowerCase() === String(form.value.fund).toLowerCase())
  ) {
    opts.unshift({ label: String(form.value.fund).toUpperCase(), value: form.value.fund })
  }
  return opts
})

const selectedOfficeItem = computed(() => findMatchingOption(props.offices, form.value.office))
const resolvedOfficeLabel = computed(
  () => itemLabel(selectedOfficeItem.value) || form.value.office || '',
)
const selectedDivisionItem = computed(() =>
  findMatchingOption(selectedOfficeItem.value?.divisions || [], form.value.division),
)
const resolvedDivisionLabel = computed(
  () => itemLabel(selectedDivisionItem.value) || form.value.division || '',
)
const selectedSectionItem = computed(() => findMatchingOption(sections.value, form.value.section))
const resolvedSectionLabel = computed(
  () => itemLabel(selectedSectionItem.value) || form.value.section || '',
)

const officeOptions = computed(() =>
  filteredOffices.value.map((item) => ({
    label: itemLabel(item),
    value: itemCode(item) || itemLabel(item),
  })),
)

const divisionOptions = computed(() =>
  (selectedOfficeItem.value?.divisions || []).map((item) => ({
    label: itemLabel(item),
    value: itemCode(item) || itemLabel(item),
  })),
)

const sectionOptions = computed(() =>
  sections.value.map((item) => ({
    label: itemLabel(item),
    value: itemCode(item) || itemLabel(item),
  })),
)

const activeChips = computed(() => {
  const statusLabel =
    statusOptions.find((opt) => opt.value === form.value.status)?.label || form.value.status
  const natureLabel =
    natureOptions.value.find(
      (opt) => String(opt.value).toLowerCase() === String(form.value.type || '').toLowerCase(),
    )?.label || form.value.type

  return [
    {
      key: 'type',
      label: 'Nature',
      value: natureLabel ? `Nature: ${natureLabel}` : '',
      removable: false,
    },
    { key: 'status', label: 'Status', value: statusLabel || '', removable: false },
    {
      key: 'charge',
      label: 'Charges',
      value: !isCasualStatus.value ? form.value.charge || '' : '',
      removable: true,
    },
    { key: 'office', label: 'Office', value: resolvedOfficeLabel.value, removable: false },
    { key: 'division', label: 'Division', value: resolvedDivisionLabel.value, removable: true },
    { key: 'section', label: 'Section', value: resolvedSectionLabel.value, removable: true },
    {
      key: 'search',
      label: 'Search',
      value: tableSearch.value.trim() ? `Search: ${tableSearch.value.trim()}` : '',
      removable: true,
    },
  ].filter((chip) => chip.value)
})

const filteredEmployeeRows = computed(() => {
  const terms = String(tableSearch.value || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
  if (!terms.length) return editorEmployees.value
  return editorEmployees.value.filter((employee) => {
    const haystack =
      `${employee.pmis} ${employee.name} ${employee.designation} ${employee.office}`.toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
})

const selectedEmployeeCount = computed(
  () => editorEmployees.value.filter((employee) => selectedIds.value.includes(employee.id)).length,
)

const allEmployeesSelected = computed(
  () =>
    filteredEmployeeRows.value.length > 0 &&
    filteredEmployeeRows.value.every((employee) => selectedIds.value.includes(employee.id)),
)

const someEmployeesSelected = computed(
  () =>
    filteredEmployeeRows.value.some((employee) => selectedIds.value.includes(employee.id)) &&
    !allEmployeesSelected.value,
)

const filteredAvailableEmployees = computed(() => {
  const terms = String(employeeSearch.value || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
  const existingPmis = new Set(
    editorEmployees.value.map((employee) =>
      String(employee.pmis || employee.control_no || employee.id),
    ),
  )
  return availableEmployees.value.filter((employee) => {
    if (existingPmis.has(String(employee.pmis || employee.id))) return false
    if (!terms.length) return true
    const haystack = `${employee.pmis} ${employee.name} ${employee.designation}`.toLowerCase()
    return terms.every((term) => haystack.includes(term))
  })
})

function registerNatureOption(value) {
  const text = String(value || '').trim()
  if (!text) return ''
  const existing = natureOptions.value.find(
    (item) =>
      String(item.value).toLowerCase() === text.toLowerCase() ||
      String(item.label).toLowerCase() === text.toLowerCase(),
  )
  if (existing) return existing.value
  natureOptions.value = [...natureOptions.value, { label: text, value: text }]
  filteredNatureOptions.value = [...natureOptions.value]
  return text
}

function filterNatureOptions(value, update) {
  const needle = String(value || '')
    .trim()
    .toLowerCase()
  update(() => {
    filteredNatureOptions.value = !needle
      ? [...natureOptions.value]
      : natureOptions.value.filter((item) => item.label.toLowerCase().includes(needle))
  })
}

function addCustomNature(value, done) {
  const entry = registerNatureOption(value)
  natureInput.value = ''
  done(entry || undefined, 'add-unique')
}

function commitCustomNature() {
  const entry = registerNatureOption(natureInput.value)
  if (entry) form.value.type = entry
  natureInput.value = ''
}

function registerOfficeAssignment(value) {
  const normalized = String(value || '').trim()
  if (!normalized) return ''
  const existing = officeAssignmentValues.value.find(
    (item) => item.toLowerCase() === normalized.toLowerCase(),
  )
  if (existing) return existing
  officeAssignmentValues.value = [...officeAssignmentValues.value, normalized].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  )
  filteredOfficeAssignments.value = [...officeAssignmentValues.value]
  return normalized
}

function filterOfficeAssignments(value, update) {
  const needle = String(value || '')
    .trim()
    .toLowerCase()
  update(() => {
    filteredOfficeAssignments.value = !needle
      ? [...officeAssignmentValues.value]
      : officeAssignmentValues.value.filter((item) => item.toLowerCase().includes(needle))
  })
}

function addCustomOfficeAssignment(value, done) {
  const entry = registerOfficeAssignment(value)
  officeAssignmentInput.value = ''
  done(entry || undefined, 'add-unique')
}

function commitCustomOfficeAssignment() {
  if (!showOfficeAssignment.value) {
    officeAssignmentInput.value = ''
    return
  }
  const entry = registerOfficeAssignment(officeAssignmentInput.value)
  if (entry) form.value.officeAssignment = entry
  officeAssignmentInput.value = ''
}

function updateOfficeAssignment(value) {
  form.value.officeAssignment = value ? registerOfficeAssignment(value) : ''
  officeAssignmentInput.value = ''
}

function registerCustomCharge(value) {
  const charge = String(value || '').trim()
  if (!charge) return ''
  if (!chargeValues.value.some((item) => item.toLowerCase() === charge.toLowerCase())) {
    chargeValues.value = [...chargeValues.value, charge].sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' }),
    )
    filteredChargeOptions.value = [...chargeValues.value]
  }
  return charge
}

function filterCharges(value, update) {
  const needle = String(value || '')
    .trim()
    .toLowerCase()
  update(() => {
    filteredChargeOptions.value = !needle
      ? [...chargeValues.value]
      : chargeValues.value.filter((item) => item.toLowerCase().includes(needle))
  })
}

function addCustomCharge(value, done) {
  const charge = registerCustomCharge(value)
  chargeInput.value = ''
  done(charge || undefined, 'add-unique')
}

function commitCustomCharge() {
  const charge = registerCustomCharge(chargeInput.value)
  if (charge) form.value.charge = charge
  chargeInput.value = ''
}

function filterOffices(value, update) {
  const needle = String(value || '')
    .trim()
    .toLowerCase()
  update(() => {
    filteredOffices.value = !needle
      ? [...props.offices]
      : props.offices.filter((item) => itemLabel(item).toLowerCase().includes(needle))
  })
}

async function loadSectionsForDivision(preserveSection = null) {
  const requestId = ++sectionsRequest
  if (!form.value.office || !form.value.division) {
    sections.value = []
    return
  }
  const officeCodeVal = itemCode(selectedOfficeItem.value) || form.value.office
  const divisionCodeVal = itemCode(selectedDivisionItem.value) || form.value.division
  loadingSections.value = true
  try {
    const response = await appointmentService.getSections({
      office_code: officeCodeVal,
      division_code: divisionCodeVal,
    })
    if (requestId !== sectionsRequest) return
    sections.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    if (preserveSection) {
      const matched = findMatchingOption(sections.value, preserveSection)
      form.value.section = matched ? itemCode(matched) || itemLabel(matched) : preserveSection
    }
  } catch {
    if (requestId === sectionsRequest) sections.value = []
  } finally {
    if (requestId === sectionsRequest) loadingSections.value = false
  }
}

function clearChip(key) {
  if (key === 'search') tableSearch.value = ''
  else if (key === 'charge') form.value.charge = null
  else if (key === 'division') form.value.division = null
  else if (key === 'section') form.value.section = null
}

// function handleAppointmentFromChange(value) {
//   form.value.appointmentFrom = value || ''
//   form.value.appointmentTo = getAppointmentEndDate(value)
// }

function formatTableRate(value) {
  return Number(value || 0).toLocaleString('en-PH', { maximumFractionDigits: 2 })
}

function displayDailyRate(employee) {
  return formatTableRate(extractEmployeeRates(employee).daily_rate)
}

function displayMonthlyRate(employee) {
  return formatTableRate(extractEmployeeRates(employee).monthly_rate)
}

function displayAnnualRate(employee) {
  return formatTableRate(extractEmployeeRates(employee).annual_rate)
}

function displayDateFrom(employee) {
  return form.value.appointmentFrom || employee.dateFrom || '—'
}

function displayDateTo(employee) {
  return form.value.appointmentTo || employee.dateTo || '—'
}

function toggleEmployee(id) {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((value) => value !== id)
    : [...selectedIds.value, id]
}

function setAllEmployeesSelected(shouldSelect) {
  const visibleIds = filteredEmployeeRows.value.map((employee) => employee.id)
  if (shouldSelect) {
    selectedIds.value = [...new Set([...selectedIds.value, ...visibleIds])]
  } else {
    const visibleSet = new Set(visibleIds)
    selectedIds.value = selectedIds.value.filter((id) => !visibleSet.has(id))
  }
}

function removeSelected() {
  const removeSet = new Set(selectedIds.value)
  editorEmployees.value = editorEmployees.value.filter((employee) => !removeSet.has(employee.id))
  selectedIds.value = []
}

function openEmployeePicker() {
  employeeSearch.value = ''
  pendingEmployeeIds.value = []
  pendingEmployeesById.clear()
  employeePickerOpen.value = true
  loadAvailableEmployees('')
}

async function loadAvailableEmployees(search = employeeSearch.value) {
  const requestId = ++employeeLookupRequest
  loadingAvailableEmployees.value = true
  employeeLookupError.value = ''
  try {
    const response = await lookupService.getEmployees({
      search: String(search || '').trim() || undefined,
      per_page: 50,
    })
    if (requestId !== employeeLookupRequest) return
    const rows = Array.isArray(response.data) ? response.data : response.data?.data || []
    availableEmployees.value = rows
      .filter((employee) => employee.control_no != null && employee.control_no !== '')
      .map((employee) => ({
        ...getEmployeeAgeData(employee),
        id: String(employee.control_no),
        pmis: String(employee.control_no),
        control_no: String(employee.control_no),
        name:
          employee.fullname ||
          employee.name3 ||
          employee.name1 ||
          [employee.surname, employee.firstname, employee.middlename].filter(Boolean).join(', ') ||
          '—',
        designation: employee.designation || '—',
        office: employee.office || resolvedOfficeLabel.value || '—',
        dateFrom: form.value.appointmentFrom || employee.from_date || employee.date_from || '—',
        dateTo: form.value.appointmentTo || employee.to_date || employee.date_to || '—',
      }))
  } catch {
    if (requestId === employeeLookupRequest) {
      availableEmployees.value = []
      employeeLookupError.value = 'Unable to load employees. Please try again.'
    }
  } finally {
    if (requestId === employeeLookupRequest) loadingAvailableEmployees.value = false
  }
}

function togglePendingEmployee(id) {
  if (pendingEmployeeIds.value.includes(id)) {
    pendingEmployeeIds.value = pendingEmployeeIds.value.filter((value) => value !== id)
    pendingEmployeesById.delete(id)
    return
  }
  const employee = availableEmployees.value.find((item) => item.id === id)
  if (employee) pendingEmployeesById.set(id, employee)
  pendingEmployeeIds.value = [...pendingEmployeeIds.value, id]
}

function addSelectedEmployees() {
  const existingPmis = new Set(
    editorEmployees.value.map((employee) =>
      String(employee.pmis || employee.control_no || employee.id),
    ),
  )
  const chosen = pendingEmployeeIds.value
    .map(
      (id) =>
        pendingEmployeesById.get(id) ||
        availableEmployees.value.find((employee) => employee.id === id),
    )
    .filter((employee) => employee && !existingPmis.has(String(employee.pmis || employee.id)))
    .map((employee) => normalizeEditorEmployee(employee, resolvedOfficeLabel.value))

  editorEmployees.value.push(...chosen)
  selectedIds.value = [...new Set([...selectedIds.value, ...chosen.map((employee) => employee.id)])]
  employeePickerOpen.value = false
  pendingEmployeeIds.value = []
  pendingEmployeesById.clear()
  if (chosen.length) {
    $q.notify({
      type: 'positive',
      message: `${chosen.length} employee${chosen.length === 1 ? '' : 's'} added.`,
    })
  }
}

async function hydrateEditorState() {
  initializing = true
  try {
    const data = props.plantData || {}
    const firstEmployee = (props.employees || [])[0] || {}
    const resolvedStatus = data.status || props.status || firstEmployee.status || null

    filteredOffices.value = [...(props.offices || [])]
    officeAssignmentValues.value = [...(props.officeAssignments || [])]
    filteredOfficeAssignments.value = [...officeAssignmentValues.value]
    chargeValues.value = [...(props.chargeOptions || [])]
    filteredChargeOptions.value = [...chargeValues.value]
    tableSearch.value = ''

    const matchedOffice = findMatchingOption(
      props.offices,
      data.office_code || data.office || props.initialFilters?.office || firstEmployee.office,
    )
    const officeVal = matchedOffice
      ? itemCode(matchedOffice) || itemLabel(matchedOffice)
      : data.office_code || props.initialFilters?.office || null

    const matchedDivision = findMatchingOption(
      matchedOffice?.divisions || [],
      data.division_code || data.division || props.initialFilters?.division,
    )
    const divisionVal = matchedDivision
      ? itemCode(matchedDivision) || itemLabel(matchedDivision)
      : data.division_code || null

    const rawNature =
      data.nature_of_appointment ||
      data.nature ||
      data.type ||
      firstEmployee.nature_of_appointment ||
      'original'
    const registeredNature = registerNatureOption(rawNature) || 'original'

    const rawCharge =
      data.charge || data.charges || props.initialFilters?.charges || firstEmployee.charges || null
    if (rawCharge) registerCustomCharge(rawCharge)

    const rawOfficeAssignment = data.office_assignment || firstEmployee.office_assignment || ''
    if (rawOfficeAssignment) registerOfficeAssignment(rawOfficeAssignment)

    const defaultFund =
      data.fund_code ??
      data.fund ??
      firstEmployee.fund_code ??
      (props.fundOptions?.[0]?.value || null)

    const defaultFrom = toIsoDate(
      data.appointment_from ||
        data.from_date ||
        firstEmployee.from_date ||
        firstEmployee.period_from_raw,
    )
    const defaultTo = toIsoDate(
      data.appointment_to || data.to_date || firstEmployee.to_date || firstEmployee.period_to_raw,
    )

    form.value = {
      type: registeredNature,
      officeAssignment: rawOfficeAssignment,
      fund: defaultFund,
      head: data.head || firstEmployee.head || '',
      hrm: data.hrm || props.defaultHrm || '',
      mayor: data.mayor || props.defaultMayor || '',
      datePrepared: toIsoDate(data.date_prepared) || today,
      dateIssued: toIsoDate(data.date_issued) || today,
      appointmentFrom: defaultFrom,
      appointmentTo: defaultTo,
      status: resolvedStatus,
      charge: resolvedStatus === 'CASUAL' ? null : rawCharge,
      office: officeVal,
      division: divisionVal,
      section: data.section_code || data.section || props.initialFilters?.section || null,
    }

    const fallbackOffice = itemLabel(matchedOffice) || props.initialFilters?.office || ''
    editorEmployees.value = (props.employees || []).map((emp) =>
      normalizeEditorEmployee(emp, fallbackOffice),
    )
    selectedIds.value = editorEmployees.value.map((emp) => emp.id)

    await loadSectionsForDivision(
      data.section_code || data.section || props.initialFilters?.section || null,
    )
  } finally {
    initializing = false
  }
}

watch(
  () => props.modelValue,
  (open) => {
    if (open) {
      hydrateEditorState()
    } else {
      employeePickerOpen.value = false
    }
  },
)

watch(
  () => props.employees,
  (rows) => {
    if (!props.modelValue || initializing) return
    const normalized = (rows || []).map((emp) =>
      normalizeEditorEmployee(emp, resolvedOfficeLabel.value),
    )
    editorEmployees.value = normalized
    selectedIds.value = normalized.map((emp) => emp.id)
  },
)

watch(
  () => form.value.office,
  () => {
    if (initializing) return
    form.value.division = null
    form.value.section = null
    sections.value = []
  },
)

watch(
  () => form.value.division,
  () => {
    if (initializing) return
    form.value.section = null
    loadSectionsForDivision()
  },
)

function closeDialog() {
  emit('update:modelValue', false)
}

function submitEditor() {
  commitCustomNature()
  commitCustomOfficeAssignment()
  commitCustomCharge()

  const selectedEmployees = editorEmployees.value.filter((employee) =>
    selectedIds.value.includes(employee.id),
  )
  if (!selectedEmployees.length) {
    $q.notify({
      type: 'warning',
      message: 'Select at least one employee before applying changes.',
    })
    return
  }

  const officeCodeVal = itemCode(selectedOfficeItem.value) || form.value.office
  const divisionCodeVal = itemCode(selectedDivisionItem.value) || form.value.division
  const sectionCodeVal = itemCode(selectedSectionItem.value) || form.value.section

  const payload = {
    status: form.value.status,
    office_code: officeCodeVal || undefined,
    division_code: divisionCodeVal || undefined,
    section_code: sectionCodeVal || undefined,
    office_assignment: showOfficeAssignment.value ? form.value.officeAssignment.trim() : '',
    nature_of_appointment: form.value.type,
    charge: isCasualStatus.value ? undefined : form.value.charge || undefined,
    fund_code: form.value.fund || undefined,
    head: form.value.head || undefined,
    hrm: form.value.hrm || undefined,
    mayor: form.value.mayor || undefined,
    date_prepared: form.value.datePrepared || undefined,
    date_issued: form.value.dateIssued || undefined,
    appointment_from: form.value.appointmentFrom || undefined,
    appointment_to: form.value.appointmentTo || undefined,
    control_no: selectedEmployees.map((employee) => String(employee.pmis || employee.control_no)),
    appointments: selectedEmployees.map((employee) => {
      const rates = extractEmployeeRates(employee)
      const grade = cleanRenewalField(
        employee.salary_grade ?? employee.grade ?? employee.grades ?? employee.salaryGrade,
      )
      const step = cleanRenewalField(employee.step ?? employee.steps ?? employee.step_no)
      const fromDate = toIsoDate(form.value.appointmentFrom || employee.dateFrom)
      const toDate = toIsoDate(form.value.appointmentTo || employee.dateTo)
      return {
        service_id: employee.service_id || undefined,
        control_no: String(employee.pmis || employee.control_no),
        designation: cleanRenewalField(employee.designation),
        salary_grade: grade || undefined,
        step: step ? step.replace(/\D/g, '') || step : undefined,
        rate_day: rates.daily_rate,
        rate_monthly: rates.monthly_rate,
        rate_yearly: rates.annual_rate,
        appointment_period: {
          from: fromDate || null,
          to: toDate || null,
        },
      }
    }),
  }

  emit('save', {
    plantId: props.plant?.id || props.plantData?.id,
    payload,
    employees: editorEmployees.value,
    selectedEmployees,
    officeLabel: resolvedOfficeLabel.value,
  })
}
</script>

<style scoped>
.editor-dialog {
  width: min(1440px, 96vw);
  max-width: 96vw;
  max-height: 92vh;
  overflow: hidden;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 20px 56px rgba(15, 23, 42, 0.2);
}

.editor-dialog-header {
  flex-shrink: 0;
  padding: 8px 18px;
  background: linear-gradient(135deg, #f4f8fc 0%, #ffffff 78%);
}

.editor-header-icon {
  color: #1e74ba;
  background: #e4f1ff;
}

.plant-code-badge {
  padding: 4px 10px;
  border: 1px solid #d5e2eb;
  border-radius: 999px;
  background: #f5f9fc;
  color: #145481;
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}

.editor-dialog-body {
  overflow-y: auto;
  min-height: 0;
}

.renewal-workspace {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  min-height: 100%;
  background: #fff;
}

.renewal-details {
  position: relative;
  padding: 20px 18px;
  background: linear-gradient(165deg, #f5f9fc 0%, #fbfdff 70%);
  border-right: 1px solid #e3e9ed;
}

.document-heading {
  display: flex;
  align-items: center;
  gap: 9px;
}

.document-icon {
  color: #1e74ba;
  background: #e4f1ff;
}

.document-heading .text-caption {
  color: #718392;
  font-size: 11px;
}

.renewal-details :deep(.q-field__control) {
  background: #fff;
}

.renewal-details :deep(.q-field--outlined .q-field__control) {
  border-radius: 8px;
}

.renewal-details :deep(.q-field--outlined .q-field__control:before) {
  border-color: #d5e2d9;
}

.renewal-details :deep(.q-field--outlined:hover .q-field__control:before) {
  border-color: #9fbca9;
}

.renewal-details :deep(.q-field__label),
.renewal-details :deep(.q-field__native),
.renewal-details :deep(.q-field__input) {
  font-size: 12px;
}

.document-fields {
  display: grid;
  gap: 9px;
  margin-top: 14px;
}

.document-group-label {
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px solid #e5edf2;
  color: #607484;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.document-dates {
  display: grid;
  gap: 8px;
}

.renewal-main {
  padding: 20px;
  min-width: 0;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #29475c;
  font-size: 13px;
  font-weight: 700;
}

.filter-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 34px;
  gap: 12px;
}

.renewal-filters {
  padding: 0 2px 16px;
  border-bottom: 1px solid #e5ebef;
}

.filters-stack {
  display: grid;
  gap: 8px;
  margin-top: 14px;
}

.filters-grid {
  display: grid;
  gap: 8px;
  align-items: center;
}

.filters-grid--top {
  grid-template-columns: minmax(170px, 0.8fr) minmax(260px, 1.6fr);
}

.filters-grid--top.filters-grid--casual {
  grid-template-columns: minmax(220px, 1fr);
}

.filters-grid--placement {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.filters-grid > * {
  min-width: 0;
}

.filters-grid :deep(.q-field--outlined .q-field__control) {
  border-radius: 8px;
  background: #fff;
}

.filters-grid :deep(.q-field--outlined .q-field__control:before) {
  border-color: #d5e2d9;
}

.filters-grid :deep(.q-field--outlined:hover .q-field__control:before) {
  border-color: #9fbca9;
}

.filters-grid :deep(.q-field__label) {
  color: #6b7d72;
  font-size: 12px;
}

.filters-grid :deep(.q-field__native),
.filters-grid :deep(.q-field__input) {
  color: #263b2f;
  font-size: 12px;
}

.filter-status {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  overflow: hidden;
  color: #4e9670;
  font-size: 12px;
}

.active-filter-list {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-wrap: nowrap;
  gap: 5px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
}

.active-filter {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  padding: 3px 8px;
  border: 1px solid #cfe3d7;
  border-radius: 999px;
  background: #f2faf5;
  color: #397756;
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}

.active-filter-remove {
  width: 18px;
  min-width: 18px;
  height: 18px;
  margin-right: -5px;
  color: #397756;
}

.employee-renewals {
  padding: 2px;
}

.renewal-table {
  overflow-x: auto;
  overflow-y: hidden;
  min-height: 360px;
  border: 1px solid #dce5eb;
  border-radius: 10px;
}

.renewal-table :deep(th) {
  padding: 10px 9px;
  background: #f6f9fb;
  color: #506777;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.renewal-table :deep(td) {
  height: 42px;
  padding: 7px 9px;
  font-size: 12px;
}

.wrap-cell {
  white-space: normal;
  word-break: break-word;
  line-height: 1.3;
  min-width: 150px;
}

.nowrap-cell {
  white-space: nowrap;
}

.renewal-table :deep(tbody tr) {
  cursor: pointer;
}

.renewal-table :deep(tbody tr:hover),
.selected {
  background: #eaf4fc;
}

.select-cell {
  width: 40px;
}

.empty-row {
  height: 260px !important;
  color: #708392;
  text-align: center;
}

.empty-row .q-icon,
.empty-row span {
  display: block;
  margin: 7px auto;
}

.editor-dialog-footer {
  flex-shrink: 0;
  background: #fff;
}

.employee-picker-dialog {
  width: min(820px, 94vw);
  border-radius: 12px;
}

.picker-header {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f4f8fc 0%, #fff 78%);
}

.picker-icon {
  color: #1976d2;
  background: #e4f1ff;
}

.picker-meta {
  display: flex;
  justify-content: space-between;
  color: #687b89;
  font-size: 12px;
}

.picker-table {
  max-height: 350px;
  overflow: auto;
  border-radius: 7px;
}

.picker-table :deep(thead) {
  position: sticky;
  z-index: 1;
  top: 0;
  background: #f6f9fb;
}

.picker-table :deep(tbody tr) {
  cursor: pointer;
}

@media (max-width: 900px) {
  .renewal-workspace {
    grid-template-columns: 1fr;
  }

  .renewal-details {
    border-right: 0;
    border-bottom: 1px solid #e3e9ed;
  }

  .filters-grid--top,
  .filters-grid--top.filters-grid--casual,
  .filters-grid--placement {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 620px) {
  .filters-grid--top,
  .filters-grid--top.filters-grid--casual,
  .filters-grid--placement {
    grid-template-columns: 1fr;
  }

  .editor-dialog-footer {
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }
}
</style>
