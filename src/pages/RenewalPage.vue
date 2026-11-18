<template>
  <div class="q-pa-md renewal-page">
    <div class="page-heading q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold page-title">Renewals</div>
        <div class="text-caption text-grey-7">
          Prepare and manage employee renewal appointments.
        </div>
      </div>
      <div class="header-actions">
        <q-btn
          v-if="filters.status === 'CASUAL'"
          flat
          dense
          color="primary"
          icon="picture_as_pdf"
          label="Preview export"
          @click="openExportPreview"
        />
        <q-btn
          flat
          dense
          color="primary"
          icon="folder_open"
          :label="`Drafts${drafts.length ? ` (${drafts.length})` : ''}`"
          @click="draftsDialogOpen = true"
        />
        <q-btn
          outline
          color="primary"
          icon="save_as"
          :label="currentDraftId ? 'Update draft' : 'Save as draft'"
          @click="saveDraft"
        />
        <q-btn unelevated color="primary" icon="check" label="Save renewal" @click="saveRenewal" />
      </div>
    </div>
    <section class="renewal-workspace">
      <aside class="renewal-details">
        <div class="document-heading">
          <q-avatar size="34px" class="document-icon"
            ><q-icon name="description" size="18px"
          /></q-avatar>
          <div>
            <div class="section-heading">Renewal document</div>
            <div class="text-caption">Document information and signatories</div>
          </div>
        </div>
        <q-select
          v-model="document.fund"
          :options="fundOptions"
          outlined
          dense
          emit-value
          map-options
          label="Fund"
          class="q-mt-md"
        />
        <q-input v-model="document.head" outlined dense label="Head" class="q-mt-sm" /><q-input
          v-model="document.hrm"
          outlined
          dense
          label="HRM"
          readonly
          class="q-mt-sm"
        />
        <q-input v-model="document.mayor" outlined dense label="Mayor" readonly class="q-mt-sm" />
        <div class="document-dates q-mt-md">
          <q-input
            v-model="document.datePrepared"
            outlined
            dense
            type="date"
            label="Date prepared"
          /><q-input v-model="document.dateIssued" outlined dense type="date" label="Date issued" />
        </div>

        <div class="document-dates q-mt-sm">
          <q-input
            v-model="document.renewalFrom"
            outlined
            dense
            type="date"
            label="New appointment from"
          />
          <q-input v-model="document.renewalTo" outlined dense type="date" label="To" />
        </div>

       
      </aside>
      <main class="renewal-main">
        <section class="renewal-filters">
          <div class="filter-title-row">
            <div class="section-heading">
              <q-icon name="filter_alt" size="17px" /> Renewal selection
            </div>
            <q-btn
              flat
              round
              dense
              icon="refresh"
              color="primary"
              :loading="refreshing"
              @click="resetFiltersAndRefresh"
            >
              <q-tooltip>Clear filters and refresh table</q-tooltip>
            </q-btn>
          </div>
          <div class="filters-grid q-mt-sm">
            <q-select
              v-model="filters.status"
              :options="statusOptions"
              outlined
              dense
              emit-value
              map-options
              label="Employee status"
            /><q-select
              v-if="filters.status !== 'CASUAL'"
              v-model="filters.charges"
              :options="chargeOptions"
              outlined
              dense
              use-input
              hide-selected
              fill-input
              label="Charges"
            /><q-select
              v-model="filters.office"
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
            /><q-select
              v-model="filters.division"
              :options="divisionOptions"
              outlined
              dense
              emit-value
              map-options
              label="Division"
              :disable="!filters.office"
            /><q-select
              v-model="filters.section"
              :options="sectionOptions"
              outlined
              dense
              label="Section"
              :disable="!filters.division"
            />
          </div>
          <div class="filter-status q-mt-sm">
            <q-icon name="tune" size="15px" />
            <span v-if="!activeFilters.length">No filter selected</span>
            <div v-else class="active-filter-list">
              <span v-for="filter in activeFilters" :key="filter.key" class="active-filter">
                {{ filter.value }}
                <q-btn
                  flat
                  round
                  dense
                  size="xs"
                  icon="close"
                  class="active-filter-remove"
                  :aria-label="`Remove ${filter.label} filter`"
                  @click="removeFilter(filter.key)"
                />
              </span>
            </div>
          </div>
        </section>
        <section class="employee-renewals q-mt-md">
          <div class="row items-center">
            <div class="section-heading">
              <q-icon name="groups" size="17px" /> Employees for renewal
            </div>
            <q-space /><q-btn
              flat
              dense
              color="primary"
              icon="person_add"
              label="Insert"
              @click="openEmployeePicker"
            /><q-btn
              flat
              dense
              color="negative"
              icon="remove_circle_outline"
              label="Remove"
              @click="removeSelected"
            />
          </div>
          <q-markup-table flat bordered dense class="renewal-table q-mt-sm"
            ><thead>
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
                <th class="text-left">Office</th>
                <th class="text-left">Designation</th>
                <th>Date from</th>
                <th>Date to</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="employee in employeeRows"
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
                <td>{{ employee.pmis }}</td>
                <td class="text-weight-medium">{{ employee.name }}</td>
                <td>{{ employee.office }}</td>
                <td>{{ employee.designation }}</td>
                <td>{{ employee.dateFrom }}</td>
                <td>{{ employee.dateTo }}</td>
              </tr>
              <tr v-if="!employeeRows.length">
                <td colspan="7" class="empty-row">
                  <q-icon name="event_repeat" size="28px" /><span
                    >Choose Employee Status or Charges, then load employees for renewal.</span
                  >
                </td>
              </tr>
            </tbody></q-markup-table
          >
        </section>
      </main>
    </section>

    <q-dialog v-model="employeePickerOpen" transition-show="scale" transition-hide="scale">
      <q-card class="employee-picker-dialog">
        <q-card-section class="picker-header row items-center no-wrap">
          <q-avatar size="38px" class="picker-icon"><q-icon name="group_add" /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold">Add employees</div>
            <div class="text-caption text-grey-7">Search and select employees for renewal.</div>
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
            placeholder="Search PMIS number or employee name"
            ><template #prepend><q-icon name="search" /></template
          ></q-input>
          <div class="picker-meta q-mt-sm">
            <span>{{ filteredAvailableEmployees.length }} available</span
            ><span>{{ pendingEmployeeIds.length }} selected</span>
          </div>
          <q-markup-table flat bordered dense class="picker-table q-mt-sm"
            ><thead>
              <tr>
                <th class="select-cell"></th>
                <th class="text-left">PMIS No.</th>
                <th class="text-left">Employee</th>
                <th class="text-left">Designation</th>
              </tr>
            </thead>
            <tbody>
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
                <td>{{ employee.name }}</td>
                <td>{{ employee.designation }}</td>
              </tr>
            </tbody></q-markup-table
          >
        </q-card-section>
        <q-card-actions align="right" class="q-px-md q-pb-md"
          ><q-btn v-close-popup flat label="Cancel" /><q-btn
            unelevated
            color="primary"
            icon="person_add"
            :label="`Add ${pendingEmployeeIds.length || ''} employee${pendingEmployeeIds.length === 1 ? '' : 's'}`"
            :disable="!pendingEmployeeIds.length"
            @click="addSelectedEmployees"
        /></q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="draftsDialogOpen">
      <q-card class="drafts-dialog">
        <q-card-section class="drafts-header row items-center no-wrap">
          <q-avatar size="40px" class="drafts-icon"
            ><q-icon name="folder_open" size="21px"
          /></q-avatar>
          <div class="q-ml-sm col">
            <div class="text-subtitle1 text-weight-bold">Renewal drafts</div>
            <div class="text-caption">Continue a prepared renewal before finalizing it.</div>
          </div>
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close drafts" />
        </q-card-section>
        <q-separator />

        <q-card-section v-if="drafts.length" class="q-pa-md drafts-list">
          <article v-for="draft in drafts" :key="draft.id" class="draft-item">
            <div class="draft-item-main">
              <div class="draft-item-title">{{ draft.title }}</div>
              <div class="draft-item-meta">
                {{ draft.employeeCount }} employee{{ draft.employeeCount === 1 ? '' : 's' }} ·
                {{ draft.periodLabel }}
              </div>
              <div class="draft-item-updated">Last updated {{ draft.updatedAt }}</div>
            </div>
            <div class="draft-item-actions">
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="edit"
                label="Edit"
                @click="openDraft(draft)"
              />
              <q-btn
                flat
                round
                dense
                color="grey-7"
                icon="delete_outline"
                aria-label="Delete draft"
                @click="deleteDraft(draft.id)"
              >
                <q-tooltip>Delete draft</q-tooltip>
              </q-btn>
            </div>
          </article>
        </q-card-section>

        <q-card-section v-else class="drafts-empty">
          <q-icon name="edit_note" size="34px" />
          <div class="text-weight-medium q-mt-sm">No saved drafts</div>
          <div class="text-caption">
            Prepare a renewal in advance, then save it here to continue later.
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn v-close-popup flat label="Close" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <AppointmentExportPreview
      v-model="exportDialog"
      :employees="exportEmployees"
      :status="filters.status"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import lookupService from '@/services/lookupService'
import appointmentService from '@/services/appointmentService'
import libraryService from '@/services/libraryService'
import AppointmentExportPreview from '@/components/appointments/AppointmentExportPreview.vue'
const $q = useQuasar()
const today = new Date().toISOString().slice(0, 10)
const document = ref({
  fund: null,
  head: '',
  hrm: '',
  mayor: '',
  datePrepared: today,
  dateIssued: today,
  autoUpdate: false,
  officeAssignment: true,
  renewalFrom: today,
  renewalTo: '',
})
const filters = ref({ status: null, charges: null, office: null, division: null, section: null })
const offices = ref([]),
  filteredOffices = ref([]),
  sections = ref([]),
  employeeRows = ref([]),
  selectedIds = ref([]),
  employeePickerOpen = ref(false),
  employeeSearch = ref(''),
  pendingEmployeeIds = ref([]),
  refreshing = ref(false),
  exportDialog = ref(false),
  exportEmployees = ref([]),
  drafts = ref([]),
  draftsDialogOpen = ref(false),
  currentDraftId = ref(null),
  restoringDraft = ref(false)
const draftStorageKey = 'hris-renewal-drafts'
const fundOptions = ref([])
const chargeOptions = [
  '20% – CEMETERY SERVICES',
  'MOOE – SECURITY SERVICES',
  'GENERAL ADMINISTRATION',
]
const statusOptions = [
  { label: 'Casual', value: 'CASUAL' },
  { label: 'Contractual', value: 'CONTRACTUAL' },
  { label: 'Honorarium', value: 'HONORARIUM' },
]
const activeFilters = computed(() =>
  [
    { key: 'charges', label: 'Charges', value: filters.value.charges },
    { key: 'status', label: 'Status', value: filters.value.status },
    { key: 'office', label: 'Office', value: filters.value.office },
    { key: 'division', label: 'Division', value: filters.value.division },
    { key: 'section', label: 'Section', value: filters.value.section },
  ].filter((filter) => filter.value),
)
const allEmployeesSelected = computed(
  () =>
    employeeRows.value.length > 0 &&
    employeeRows.value.every((employee) => selectedIds.value.includes(employee.id)),
)
const someEmployeesSelected = computed(
  () =>
    selectedIds.value.some((id) => employeeRows.value.some((employee) => employee.id === id)) &&
    !allEmployeesSelected.value,
)
const availableEmployees = [
  { id: 'renew-3', pmis: '008226', name: 'SATOROS, YUGEN P.', designation: 'HOLLOW BLOCKER I' },
  { id: 'renew-4', pmis: '003093', name: 'BAINGAN, RIZAL G.', designation: 'LABORER' },
  { id: 'renew-5', pmis: '014781', name: 'ABABA, MAHALY P.', designation: 'ADMINISTRATIVE AIDE' },
  { id: 'renew-6', pmis: '021032', name: 'ABABON, CLAIRE LONGAKIT', designation: 'OFFICE STAFF' },
]
const officeOptions = computed(() =>
  filteredOffices.value.map((office) => ({
    label: office.description || office.name,
    value: office.description || office.name,
  })),
)
const divisionOptions = computed(() =>
  (
    offices.value.find((office) => (office.description || office.name) === filters.value.office)
      ?.divisions || []
  ).map((division) => ({
    label: division.description || division.name,
    value: division.description || division.name,
  })),
)
const sectionOptions = computed(() =>
  sections.value.map((section) => ({
    label: section.description || section.name,
    value: section.description || section.name,
  })),
)
const filteredAvailableEmployees = computed(() => {
  const search = employeeSearch.value.trim().toLowerCase()
  const existing = new Set(employeeRows.value.map((employee) => employee.id))
  return availableEmployees.filter(
    (employee) =>
      !existing.has(employee.id) &&
      (!search ||
        `${employee.pmis} ${employee.name} ${employee.designation}`.toLowerCase().includes(search)),
  )
})
watch(
  () => filters.value.status,
  (status) => {
    if (status === 'CASUAL') filters.value.charges = null
  },
)
watch(
  () => filters.value.office,
  () => {
    filters.value.division = null
    filters.value.section = null
  },
)
watch(
  () => filters.value.division,
  async () => {
    filters.value.section = null
    sections.value = []
    if (!filters.value.office || !filters.value.division) return
    const office = offices.value.find(
      (item) => (item.description || item.name) === filters.value.office,
    )
    const division = (office?.divisions || []).find(
      (item) => (item.description || item.name) === filters.value.division,
    )
    try {
      const response = await appointmentService.getSections({
        office_code: office?.code,
        division_code: division?.code,
      })
      sections.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    } catch {
      sections.value = []
    }
  },
)
async function loadEmployees() {
  if (restoringDraft.value) return
  refreshing.value = true
  if (!filters.value.status && !filters.value.charges && !filters.value.office) {
    employeeRows.value = []
    refreshing.value = false
    return
  }
  try {
    const response = await appointmentService.list({ page: 1, perPage: 100, ...filters.value })
    const rows = response.data?.data || response.data || []
    employeeRows.value = rows.map((employee) => ({
      ...employee,
      id: employee.id,
      pmis: employee.pmis_no || employee.pmis || employee.employee_no || '—',
      name: [employee.surname, employee.firstname, employee.middlename]
        .filter(Boolean)
        .join(', ')
        .replace(', ', ', '),
      office: employee.office || filters.value.office || '—',
      designation: employee.designation || '—',
      dateFrom: employee.from_date || employee.date_from || '—',
      dateTo: employee.to_date || employee.date_to || '—',
    }))
    selectedIds.value = employeeRows.value.map((employee) => employee.id)
  } catch {
    employeeRows.value = []
    $q.notify({ type: 'negative', message: 'Unable to load employees for renewal.' })
  } finally {
    refreshing.value = false
  }
}
function openExportPreview() {
  exportEmployees.value = employeeRows.value.filter((employee) =>
    selectedIds.value.length ? selectedIds.value.includes(employee.id) : true,
  )
  exportDialog.value = true
}
watch(filters, loadEmployees, { deep: true })
function removeFilter(key) {
  filters.value[key] = null
}
function resetFiltersAndRefresh() {
  filters.value = { status: null, charges: null, office: null, division: null, section: null }
  sections.value = []
  selectedIds.value = []
}
function makeDraftTitle() {
  const status = statusOptions.find((option) => option.value === filters.value.status)?.label
  return `${status || 'Employee'} renewal · ${document.value.renewalFrom || 'Unscheduled'}`
}
function formatDraftDate(value) {
  if (!value) return 'Not scheduled'
  return new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`))
}
function getDraftPeriodLabel(draftDocument) {
  const from = formatDraftDate(draftDocument?.renewalFrom)
  const to = draftDocument?.renewalTo
    ? formatDraftDate(draftDocument.renewalTo)
    : 'End date pending'
  return `${from} — ${to}`
}
function persistDrafts() {
  localStorage.setItem(draftStorageKey, JSON.stringify(drafts.value))
}
function loadDrafts() {
  try {
    const savedDrafts = JSON.parse(localStorage.getItem(draftStorageKey) || '[]')
    drafts.value = Array.isArray(savedDrafts) ? savedDrafts : []
  } catch {
    drafts.value = []
  }
}
function saveDraft() {
  if (!employeeRows.value.length) {
    $q.notify({ type: 'warning', message: 'Add at least one employee before saving a draft.' })
    return
  }
  const timestamp = new Date().toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
  const draft = {
    id: currentDraftId.value || `renewal-draft-${Date.now()}`,
    title: makeDraftTitle(),
    document: { ...document.value },
    filters: { ...filters.value },
    employeeRows: employeeRows.value.map((employee) => ({ ...employee })),
    selectedIds: [...selectedIds.value],
    employeeCount: employeeRows.value.length,
    periodLabel: getDraftPeriodLabel(document.value),
    updatedAt: timestamp,
  }
  const existingIndex = drafts.value.findIndex((item) => item.id === draft.id)
  if (existingIndex >= 0) {
    drafts.value.splice(existingIndex, 1, draft)
  } else {
    drafts.value.unshift(draft)
    currentDraftId.value = draft.id
  }
  persistDrafts()
  $q.notify({
    type: 'positive',
    message: existingIndex >= 0 ? 'Renewal draft updated.' : 'Renewal saved as draft.',
  })
}
async function openDraft(draft) {
  restoringDraft.value = true
  document.value = { ...draft.document }
  filters.value = { ...draft.filters }
  employeeRows.value = (draft.employeeRows || []).map((employee) => ({ ...employee }))
  selectedIds.value = [...(draft.selectedIds || employeeRows.value.map((employee) => employee.id))]
  currentDraftId.value = draft.id
  draftsDialogOpen.value = false
  await nextTick()
  restoringDraft.value = false
  $q.notify({
    type: 'info',
    message: 'Draft loaded. Update the details, then select Update draft.',
  })
}
function deleteDraft(id) {
  drafts.value = drafts.value.filter((draft) => draft.id !== id)
  if (currentDraftId.value === id) currentDraftId.value = null
  persistDrafts()
  $q.notify({ type: 'positive', message: 'Draft deleted.' })
}
function toggleEmployee(id) {
  selectedIds.value = selectedIds.value.includes(id)
    ? selectedIds.value.filter((value) => value !== id)
    : [...selectedIds.value, id]
}
function setAllEmployeesSelected(shouldSelect) {
  selectedIds.value = shouldSelect ? employeeRows.value.map((employee) => employee.id) : []
}
function filterOffices(value, update) {
  update(() => {
    const search = String(value || '').toLowerCase()
    filteredOffices.value = offices.value.filter((office) =>
      String(office.description || office.name || '')
        .toLowerCase()
        .includes(search),
    )
  })
}
function openEmployeePicker() {
  employeeSearch.value = ''
  pendingEmployeeIds.value = []
  employeePickerOpen.value = true
}
function togglePendingEmployee(id) {
  pendingEmployeeIds.value = pendingEmployeeIds.value.includes(id)
    ? pendingEmployeeIds.value.filter((value) => value !== id)
    : [...pendingEmployeeIds.value, id]
}
function addSelectedEmployees() {
  const addedEmployees = availableEmployees
    .filter((employee) => pendingEmployeeIds.value.includes(employee.id))
    .map((employee) => ({
      ...employee,
      office: filters.value.office || '—',
      dateFrom: document.value.renewalFrom || '—',
      dateTo: document.value.renewalTo || '—',
    }))
  employeeRows.value.push(...addedEmployees)
  selectedIds.value = [
    ...new Set([...selectedIds.value, ...addedEmployees.map((employee) => employee.id)]),
  ]
  employeePickerOpen.value = false
  pendingEmployeeIds.value = []
}
function removeSelected() {
  employeeRows.value = employeeRows.value.filter(
    (employee) => !selectedIds.value.includes(employee.id),
  )
  selectedIds.value = []
}
function saveRenewal() {
  if (!employeeRows.value.length) {
    $q.notify({ type: 'warning', message: 'Load at least one employee for renewal.' })
    return
  }
  $q.notify({ type: 'positive', message: 'Renewal details are ready to save.' })
}
onMounted(async () => {
  loadDrafts()
  const [officesResult, fundsResult, appointmentSignatories, mayorSignatory] = await Promise.allSettled([
    lookupService.getOffices(),
    lookupService.getFunds(),
    libraryService.getAppointment(),
    libraryService.getMayor(),
  ])

  if (officesResult.status === 'fulfilled') {
    const response = officesResult.value
    offices.value = Array.isArray(response.data) ? response.data : response.data?.data || []
    filteredOffices.value = offices.value
  } else {
    $q.notify({ type: 'negative', message: 'Unable to load office options.' })
  }

  if (fundsResult.status === 'fulfilled') {
    const funds = Array.isArray(fundsResult.value.data)
      ? fundsResult.value.data
      : fundsResult.value.data?.data || []
    fundOptions.value = funds
      .map((fund) => ({
        label: fund.description || fund.name || fund.code,
        value: fund.code,
      }))
      .filter((fund) => fund.value)
  } else {
    $q.notify({ type: 'negative', message: 'Unable to load fund options.' })
  }

  if (appointmentSignatories.status === 'fulfilled') {
    const signatories = appointmentSignatories.value.data || {}
    const hrmIndex = [1, 2, 3, 4].find((index) =>
      /human resource/i.test(signatories[`position${index}`] || ''),
    )
    document.value.hrm = signatories[`signatory${hrmIndex || 2}`] || ''
  }

  if (mayorSignatory.status === 'fulfilled') {
    document.value.mayor = mayorSignatory.value.data?.fullname || ''
  }
})
</script>

<style scoped>
.renewal-page {
  max-width: 100%;
  margin: 0 auto;
}
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 2px 2px 0;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-actions :deep(.q-btn) {
  min-height: 36px;
  border-radius: 8px;
  font-size: 12px;
}
.drafts-dialog {
  width: min(620px, 94vw);
  border-radius: 14px;
}
.drafts-header {
  padding: 16px 18px;
  background: linear-gradient(135deg, #f4faf6 0%, #fffdf2 100%);
}
.drafts-icon {
  background: #fff4c2;
  color: #9a7100;
}
.drafts-list {
  display: grid;
  gap: 9px;
  max-height: min(480px, 62vh);
  overflow: auto;
}
.draft-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 14px;
  border: 1px solid #e3e9e5;
  border-left: 3px solid #d5a600;
  border-radius: 9px;
  background: #fff;
}
.draft-item-main {
  min-width: 0;
  flex: 1;
}
.draft-item-title {
  overflow: hidden;
  color: #234332;
  font-size: 13px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.draft-item-meta,
.draft-item-updated {
  margin-top: 3px;
  color: #667a6d;
  font-size: 11px;
}
.draft-item-updated {
  color: #8a9890;
}
.draft-item-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}
.drafts-empty {
  padding: 42px 28px;
  color: #687b70;
  text-align: center;
}
.drafts-empty .q-icon {
  color: #d5a600;
}
.header-actions :deep(.q-field) {
  width: 174px;
}
.page-title {
  color: #1e3549;
  letter-spacing: -0.025em;
}
.renewal-workspace {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #dbe4ea;
  min-height: 610px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(23, 49, 70, 0.07);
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
  gap: 12px;
}
.renewal-filters {
  padding: 2px 2px 17px;
  border-bottom: 1px solid #e5ebef;
}
.document-dates {
  display: grid;
  gap: 8px;
}
.filters-grid {
  display: grid;
  grid-template-columns:
    minmax(0, 0.85fr)
    minmax(0, 1.35fr)
    repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.filters-grid > * {
  min-width: 0;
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
  overflow: hidden;
  min-height: 410px;
  border: 1px solid #dce5eb;
  border-radius: 10px;
}
.renewal-table :deep(th) {
  padding: 10px 9px;
  background: #f6f9fb;
  color: #506777;
  font-size: 11px;
  font-weight: 700;
}
.renewal-table :deep(td) {
  height: 42px;
  padding: 7px 9px;
  font-size: 12px;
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
  height: 300px !important;
  color: #708392;
  text-align: center;
}
.empty-row .q-icon,
.empty-row span {
  display: block;
  margin: 7px auto;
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
  .filters-grid {
    grid-template-columns: 1fr 1fr;
  }
  .header-actions {
    width: 100%;
    flex-wrap: wrap;
  }
}
</style>
