<template>
  <div class="q-pa-md pds-request-page">
    <div class="row items-center justify-between q-mb-md q-col-gutter-md">
      <div class="col-12 col-md">
        <div class="text-h6 text-weight-semibold text-dark">PDS Request Update</div>
        <div class="text-caption text-grey-7">
          Review and approve PDS update requests submitted by employees
        </div>
      </div>
      <div class="col-12 col-md-auto">
        <q-btn outline color="primary" icon="history" label="History" @click="openHistory" />
      </div>
      <!-- <div class="col-12 col-md-auto">
        <q-input
         
        >
          <template #prepend>
            <q-icon name="search" color="grey-6" />
          </template>
        </q-input>
      </div> -->
    </div>

    <q-banner v-if="errorMessage" class="bg-red-1 text-negative q-mb-md rounded-borders">
      {{ errorMessage }}
    </q-banner>

    <q-card class="card">
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="search"
              outlined
              dense
              clearable
              debounce="300"
              placeholder="Search control no. or name"
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>
      <q-card-section flat bordered>
        <q-table
          flat
          :rows="filteredEmployees"
          :columns="columns"
          row-key="rowKey"
          binary-state-sort
          :loading="loading"
          v-model:pagination="pagination"
          :rows-per-page-options="[5, 10, 20, 50]"
          no-data-label="No employees found."
        >
          <template #body-cell-control_no="props">
            <q-td :props="props">
              <span class="text-blue-grey-10">{{ props.value }}</span>
            </q-td>
          </template>

          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="row items-center no-wrap q-col-gutter-sm">
                <div class="col-auto">
                  <q-avatar size="32px" color="blue-grey-1" text-color="primary">
                    <img
                      v-if="props.row.profile_picture"
                      :src="props.row.profile_picture"
                      alt="profile"
                      @error="props.row.profile_picture = ''"
                    />
                    <span v-else class="text-weight-bold text-body2">
                      {{ getInitials(props.value) }}
                    </span>
                  </q-avatar>
                </div>
                <div class="col text-weight-medium text-blue-grey-9">{{ props.value }}</div>
              </div>
            </q-td>
          </template>

          <template #body-cell-office="props">
            <q-td :props="props">
              <span class="text-grey-8">{{ props.value }}</span>
            </q-td>
          </template>

          <template #body-cell-designation="props">
            <q-td :props="props">
              <span class="text-grey-8">{{ props.value }}</span>
            </q-td>
          </template>

          <template #body-cell-aging="props">
            <q-td :props="props">
              <q-skeleton
                v-if="props.row.detailsLoading && props.row.agingDays === null"
                type="QBadge"
                width="62px"
                height="22px"
              />
              <span
                v-else-if="props.row.agingDays !== null"
                :class="['aging-pill', `aging-pill--${agingTone(props.row.agingDays)}`]"
              >
                <q-icon name="schedule" size="13px" />
                <span>{{ agingLabel(props.row.agingDays) }}</span>
                <q-tooltip>
                  Oldest pending request: {{ agingLabel(props.row.agingDays) }}
                  <template v-if="props.row.oldestRequestDate">
                    ({{ formatDate(props.row.oldestRequestDate) }})
                  </template>
                </q-tooltip>
              </span>
              <span v-else class="text-grey-6">—</span>
            </q-td>
          </template>

          <template #body-cell-pending_count="props">
            <q-td :props="props">
              <q-skeleton
                v-if="props.row.detailsLoading && props.row.pendingCount === null"
                type="QBadge"
                width="36px"
                height="22px"
                class="q-mx-auto"
              />
              <span v-else-if="props.row.pendingCount !== null" class="pending-count-pill">
                {{ props.row.pendingCount }}
                <q-tooltip>
                  {{ props.row.pendingCount }} pending
                  {{ props.row.pendingCount === 1 ? 'request' : 'requests' }}
                </q-tooltip>
              </span>
              <span v-else class="text-grey-6">—</span>
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" class="text-center">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                @click.stop="openRequests(props.row)"
              >
                <q-tooltip>View pending updates</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <q-dialog v-model="historyDialog" persistent>
      <q-card class="history-dialog-card">
        <q-card-section class="row items-center q-pb-sm history-dialog-header">
          <div class="row items-center q-gutter-sm col">
            <q-btn
              v-if="selectedHistoryEmployee"
              flat
              dense
              no-caps
              color="primary"
              icon="arrow_back"
              label="Employees"
              class="q-px-sm"
              @click="backToHistoryEmployees"
            />
            <div v-if="selectedHistoryEmployee">
              <div class="text-h6 text-weight-semibold"></div>
            </div>
            <div v-else>
              <div class="text-h6 text-weight-semibold">Accepted/Rejected History</div>
              <div class="text-caption text-grey-7">
                <template>
                  Click an employee's name to view their accepted and rejected PDS update requests
                </template>
              </div>
            </div>
          </div>
          <q-btn
            v-close-popup
            flat
            round
            dense
            icon="close"
            aria-label="Close history"
            @click="closeHistoryDialog"
          />
        </q-card-section>

        <q-separator />

        <!-- Stage 1: Employees List -->
        <q-card-section v-if="!selectedHistoryEmployee" class="q-pt-md history-dialog-body">
          <q-banner
            v-if="historyEmployeesError"
            class="bg-red-1 text-negative q-mb-md rounded-borders"
          >
            {{ historyEmployeesError }}
          </q-banner>

          <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
            <div class="col-12 col-sm-6 col-md-5">
              <q-input
                v-model="historyEmployeeSearch"
                outlined
                dense
                clearable
                debounce="250"
                placeholder="Search employee name or control no."
              >
                <template #prepend>
                  <q-icon name="search" color="grey-6" />
                </template>
              </q-input>
            </div>
          </div>

          <q-table
            flat
            bordered
            :rows="displayedHistoryEmployees"
            :columns="historyEmployeeColumns"
            row-key="control_no"
            :loading="historyEmployeesLoading || historySearchLoading"
            :pagination="historyEmployeeTablePagination"
            :hide-bottom="!isSearchingHistoryEmployees"
            :rows-per-page-options="[10, 25, 50]"
            class="history-employees-table"
            no-data-label="No employees with accepted or rejected PDS update requests found."
            @row-click="(_, row) => openEmployeeHistory(row)"
          >
            <template #body-cell-control_no="props">
              <q-td :props="props">
                <span class="text-blue-grey-9">#{{ props.value }}</span>
              </q-td>
            </template>

            <template #body-cell-employee_name="props">
              <q-td :props="props">
                <div class="row items-center no-wrap q-col-gutter-sm">
                  <div class="col-auto">
                    <q-avatar size="32px" color="blue-grey-1" text-color="primary">
                      <span class="text-weight-bold text-body2">
                        {{ getInitials(props.value) }}
                      </span>
                    </q-avatar>
                  </div>
                  <div class="col">
                    <span class="employee-history-link text-weight-semibold">
                      {{ props.value }}
                    </span>
                  </div>
                </div>
              </q-td>
            </template>

            <template #body-cell-latest_action_date="props">
              <q-td :props="props">
                <span class="text-grey-8">{{ formatDate(props.value) }}</span>
              </q-td>
            </template>

            <template #body-cell-total_updates="props">
              <q-td :props="props" class="text-center">
                <span class="history-count-pill">
                  {{ props.value }}
                </span>
              </q-td>
            </template>

            <template #body-cell-actions="props">
              <q-td :props="props" class="text-center">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="chevron_right"
                  @click.stop="openEmployeeHistory(props.row)"
                >
                  <q-tooltip>View {{ props.row.employee_name }}'s history</q-tooltip>
                </q-btn>
              </q-td>
            </template>
          </q-table>

          <div
            v-if="
              !isSearchingHistoryEmployees &&
              (historyPrevCursor || historyNextCursor || displayedHistoryEmployees.length > 0)
            "
            class="row items-center justify-between q-pt-sm text-caption text-grey-7"
          >
            <div>
              Page {{ historyCursorPage }} · Showing {{ displayedHistoryEmployees.length }}
              {{ displayedHistoryEmployees.length === 1 ? 'employee' : 'employees' }}
            </div>
            <div class="row items-center q-gutter-xs">
              <q-btn
                flat
                dense
                no-caps
                icon="chevron_left"
                label="Previous"
                color="primary"
                :disable="!historyPrevCursor || historyEmployeesLoading"
                @click="goHistoryCursorPage(historyPrevCursor, -1)"
              />
              <q-btn
                flat
                dense
                no-caps
                icon-right="chevron_right"
                label="Next"
                color="primary"
                :disable="!historyNextCursor || historyEmployeesLoading"
                @click="goHistoryCursorPage(historyNextCursor, 1)"
              />
            </div>
          </div>
        </q-card-section>

        <!-- Stage 2: Selected Employee's Accepted/Rejected History -->
        <q-card-section v-else class="q-pt-md history-dialog-body">
          <div
            class="employee-summary-banner row items-center justify-between q-col-gutter-sm q-mb-md"
          >
            <div class="col-12 col-md row items-center no-wrap q-col-gutter-sm">
              <div class="col-auto">
                <q-avatar size="42px" color="blue-grey-1" text-color="primary">
                  <span class="text-weight-bold text-subtitle1">
                    {{ getInitials(selectedHistoryEmployee.employee_name) }}
                  </span>
                </q-avatar>
              </div>
              <div class="col">
                <div class="text-subtitle1 text-weight-bold text-blue-grey-10">
                  {{ selectedHistoryEmployee.employee_name }}
                </div>
                <div class="text-caption text-grey-7 row items-center q-gutter-x-md">
                  <span>Control No: #{{ selectedHistoryEmployee.control_no }}</span>
                  <span v-if="selectedHistoryEmployee.latest_action_date">
                    Last Action: {{ formatDate(selectedHistoryEmployee.latest_action_date) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="col-12 col-md-auto row items-center q-gutter-xs">
              <q-chip
                clickable
                dense
                :outline="historyStatusFilter !== 'all'"
                :color="historyStatusFilter === 'all' ? 'primary' : 'grey-7'"
                :text-color="historyStatusFilter === 'all' ? 'white' : 'grey-8'"
                @click="historyStatusFilter = 'all'"
              >
                All ({{ employeeHistoryRows.length }})
              </q-chip>
              <q-chip
                clickable
                dense
                :outline="historyStatusFilter !== 'accepted'"
                color="positive"
                :text-color="historyStatusFilter === 'accepted' ? 'white' : 'positive'"
                @click="historyStatusFilter = 'accepted'"
              >
                Accepted ({{ acceptedHistoryCount }})
              </q-chip>
              <q-chip
                clickable
                dense
                :outline="historyStatusFilter !== 'rejected'"
                color="negative"
                :text-color="historyStatusFilter === 'rejected' ? 'white' : 'negative'"
                @click="historyStatusFilter = 'rejected'"
              >
                Rejected ({{ rejectedHistoryCount }})
              </q-chip>
            </div>
          </div>

          <q-banner v-if="historyError" class="bg-red-1 text-negative q-mb-md rounded-borders">
            {{ historyError }}
          </q-banner>

          <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
            <div class="col-12 col-sm-6 col-md-5">
              <q-input
                v-model="employeeHistorySearch"
                outlined
                dense
                clearable
                debounce="200"
                placeholder="Search section, field, details, or remarks"
              >
                <template #prepend>
                  <q-icon name="search" color="grey-6" />
                </template>
              </q-input>
            </div>
            <div class="col-12 col-sm-6 col-md-4">
              <q-select
                v-model="historySectionFilter"
                outlined
                dense
                options-dense
                emit-value
                map-options
                :options="historySectionOptions"
                label="PDS Section"
              />
            </div>
          </div>

          <q-table
            flat
            bordered
            :rows="filteredEmployeeHistoryRows"
            :columns="historyColumns"
            row-key="historyKey"
            :loading="historyLoading"
            :pagination="{ rowsPerPage: 10 }"
            :rows-per-page-options="[5, 10, 20, 50]"
            class="employee-history-table"
            no-data-label="No accepted or rejected PDS update requests found for this employee."
          >
            <template #body-cell-request_date="props">
              <q-td :props="props" class="text-no-wrap">
                {{ formatDate(props.value) }}
              </q-td>
            </template>

            <template #body-cell-section_label="props">
              <q-td :props="props">
                <span class="text-weight-medium text-blue-grey-9">{{ props.value }}</span>
              </q-td>
            </template>

            <template #body-cell-details="props">
              <q-td :props="props" class="history-details-cell">
                <template v-if="props.row.kind === 'field'">
                  <div class="text-weight-semibold text-dark q-mb-xs">
                    {{ props.row.fieldLabel }}
                  </div>
                  <div class="history-diff-row">
                    <span class="history-diff-old">{{ props.row.oldValue }}</span>
                    <q-icon name="arrow_forward" size="14px" color="grey-6" />
                    <span class="history-diff-new">{{ props.row.newValue }}</span>
                  </div>
                </template>

                <template v-else-if="props.row.kind === 'pic'">
                  <div class="row items-center q-gutter-sm">
                    <span class="text-weight-medium text-dark">Profile Picture Update</span>
                  </div>
                </template>

                <template v-else>
                  <div v-if="props.row.detailItems.length" class="history-record-grid">
                    <div
                      v-for="detail in props.row.detailItems"
                      :key="detail.key"
                      class="history-record-item"
                    >
                      <span class="history-record-label">{{ detail.label }}:</span>
                      <span class="history-record-value">{{ detail.value }}</span>
                    </div>
                  </div>
                  <span v-else class="text-grey-6">—</span>
                </template>
              </q-td>
            </template>

            <template #body-cell-status="props">
              <q-td :props="props" class="text-center">
                <q-badge
                  rounded
                  :color="props.value === 'accepted' ? 'positive' : 'negative'"
                  :label="formatStatus(props.value)"
                />
              </q-td>
            </template>

            <template #body-cell-remarks="props">
              <q-td :props="props" class="history-remarks-cell">
                {{ props.value || '—' }}
              </q-td>
            </template>

            <template #body-cell-document="props">
              <q-td :props="props" class="text-center">
                <q-btn
                  v-if="props.row.hasImg"
                  flat
                  dense
                  no-caps
                  color="primary"
                  icon="image"
                  label="View"
                  @click="openHistoryDocument(props.row)"
                />
                <span v-else class="text-grey-5">—</span>
              </q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-dialog v-model="historyDocumentDialog" backdrop-filter="blur(4px)">
      <q-card style="max-width: 92vw; width: 560px">
        <q-card-section class="row items-center justify-between">
          <span class="text-subtitle1 text-weight-bold">Attached Document</span>
          <q-btn v-close-popup flat round dense icon="close" />
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-img
            v-if="historyDocumentSrc"
            :src="historyDocumentSrc"
            spinner-color="primary"
            style="max-height: 65vh"
          />
          <div v-else class="text-grey-7 text-center q-py-lg">No document available.</div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import pdsService from '@/services/pdsService'
import employeeProfileService from '@/services/employeeProfileService'
import lookupService from '@/services/lookupService'
import { getInitials } from '@/utils/stringUtils'
import {
  extractCollectionRows,
  extractEmployeeSummary,
  flattenUpdateFields,
  matchesControlNo,
  mergeEmployeeSummary,
  normalizeControlNo,
  normalizeStatus,
  recordTableColumns,
  sectionLabel,
} from '@/utils/pdsUpdateRequest'

const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const employees = ref([])
const search = ref('')

// History dialog state (by employee name -> employee's accepted/rejected history)
const historyDialog = ref(false)
const historyEmployeesLoading = ref(false)
const historySearchLoading = ref(false)
const historyEmployeesError = ref('')
const historyEmployeesPage = ref([])
const allLoadedHistoryEmployees = ref([])
const historyPrevCursor = ref(null)
const historyNextCursor = ref(null)
const unfetchedSearchCursor = ref(null)
const historyCursorPage = ref(1)
const historyEmployeeSearch = ref('')

const selectedHistoryEmployee = ref(null)
const historyLoading = ref(false)
const historyError = ref('')
const employeeHistoryRows = ref([])
const historyStatusFilter = ref('all')
const historySectionFilter = ref('all')
const employeeHistorySearch = ref('')

const historyDocumentDialog = ref(false)
const historyDocumentSrc = ref('')

let fetchGeneration = 0
let historyEmployeesGeneration = 0
let employeeHistoryGeneration = 0
const seenSearchCursors = new Set()

const filteredEmployees = computed(() => {
  const query = String(search.value || '')
    .trim()
    .toLowerCase()
  if (!query) return employees.value
  return employees.value.filter((row) =>
    [row.control_no, row.name, row.designation, row.office].some((value) =>
      String(value || '')
        .toLowerCase()
        .includes(query),
    ),
  )
})

const pagination = ref({
  sortBy: null,
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

function getColumnSortValue(row, col) {
  if (!col) return ''
  return typeof col.field === 'function' ? col.field(row) : row[col.field ?? col.name]
}

const visibleEmployees = computed(() => {
  let rows = filteredEmployees.value
  const { sortBy, descending, page, rowsPerPage } = pagination.value

  if (sortBy) {
    const col = columns.find((item) => item.name === sortBy)
    if (col) {
      rows = [...rows].sort((a, b) => {
        const valA = getColumnSortValue(a, col)
        const valB = getColumnSortValue(b, col)

        if (typeof valA === 'number' && typeof valB === 'number') {
          return descending ? valB - valA : valA - valB
        }

        const strA = String(valA ?? '')
        const strB = String(valB ?? '')
        const cmp = strA.localeCompare(strB)
        return descending ? -cmp : cmp
      })
    }
  }

  if (!rowsPerPage || rowsPerPage <= 0) return rows
  const safePage = Math.max(1, page || 1)
  const start = (safePage - 1) * rowsPerPage
  return rows.slice(start, start + rowsPerPage)
})

const columns = [
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left', sortable: true },
  { name: 'name', label: 'Employee Name', field: 'name', align: 'left', sortable: true },
  { name: 'office', label: 'Office', field: 'office', align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
  {
    name: 'aging',
    label: 'Aging',
    field: (row) => row.agingDays ?? -1,
    align: 'left',
    sortable: true,
    classes: 'paired-metric-col paired-metric-col--aging',
    headerClasses: 'paired-metric-col paired-metric-col--aging',
  },
  {
    name: 'pending_count',
    label: 'Pending',
    field: (row) => row.pendingCount ?? -1,
    align: 'center',
    sortable: true,
    classes: 'paired-metric-col paired-metric-col--pending',
    headerClasses: 'paired-metric-col paired-metric-col--pending',
  },
  {
    name: 'actions',
    label: 'View',
    field: 'actions',
    align: 'center',
    classes: 'actions-col',
    headerClasses: 'actions-col',
  },
]

const historyEmployeeColumns = [
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left', sortable: true },
  {
    name: 'employee_name',
    label: 'Employee Name',
    field: 'employee_name',
    align: 'left',
    sortable: true,
  },
  {
    name: 'latest_action_date',
    label: 'Latest Action Date',
    field: 'latest_action_date',
    align: 'left',
    sortable: true,
  },
  {
    name: 'total_updates',
    label: 'Total Updates',
    field: 'total_updates',
    align: 'center',
    sortable: true,
  },
  {
    name: 'actions',
    label: 'View',
    field: 'actions',
    align: 'center',
    classes: 'actions-col',
    headerClasses: 'actions-col',
  },
]

const historyColumns = [
  {
    name: 'request_date',
    label: 'Request Date',
    field: 'request_date',
    align: 'left',
    sortable: true,
  },
  {
    name: 'section_label',
    label: 'PDS Section',
    field: 'section_label',
    align: 'left',
    sortable: true,
  },
  {
    name: 'details',
    label: 'Requested Update',
    field: 'search_text',
    align: 'left',
  },
  { name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
  { name: 'remarks', label: 'Remarks', field: 'remarks', align: 'left' },
  { name: 'document', label: 'Document', field: 'hasImg', align: 'center' },
]

const isSearchingHistoryEmployees = computed(
  () => String(historyEmployeeSearch.value || '').trim().length > 0,
)

const historyEmployeeTablePagination = computed(() => ({
  rowsPerPage: isSearchingHistoryEmployees.value ? 10 : 0,
}))

const displayedHistoryEmployees = computed(() => {
  const query = String(historyEmployeeSearch.value || '')
    .trim()
    .toLowerCase()
  if (!query) return historyEmployeesPage.value

  return allLoadedHistoryEmployees.value.filter((emp) =>
    [emp.employee_name, emp.control_no].some((val) =>
      String(val || '')
        .toLowerCase()
        .includes(query),
    ),
  )
})

const acceptedHistoryCount = computed(
  () => employeeHistoryRows.value.filter((row) => row.status === 'accepted').length,
)

const rejectedHistoryCount = computed(
  () => employeeHistoryRows.value.filter((row) => row.status === 'rejected').length,
)

const historySectionOptions = computed(() => {
  const counts = new Map()
  for (const row of employeeHistoryRows.value) {
    const entry = counts.get(row.section) || { label: row.section_label, count: 0 }
    entry.count += 1
    counts.set(row.section, entry)
  }

  const sectionItems = Array.from(counts.entries())
    .sort((a, b) => a[1].label.localeCompare(b[1].label))
    .map(([value, info]) => ({
      label: `${info.label} (${info.count})`,
      value,
    }))

  return [
    { label: `All Sections (${employeeHistoryRows.value.length})`, value: 'all' },
    ...sectionItems,
  ]
})

const filteredEmployeeHistoryRows = computed(() => {
  const query = String(employeeHistorySearch.value || '')
    .trim()
    .toLowerCase()

  return employeeHistoryRows.value.filter((row) => {
    if (historyStatusFilter.value !== 'all' && row.status !== historyStatusFilter.value) {
      return false
    }
    if (historySectionFilter.value !== 'all' && row.section !== historySectionFilter.value) {
      return false
    }
    if (query && !row.search_text.includes(query)) {
      return false
    }
    return true
  })
})

watch(historyEmployeeSearch, (value) => {
  if (String(value || '').trim() && unfetchedSearchCursor.value) {
    loadRemainingEmployeesForSearch()
  }
})

watch(visibleEmployees, (rows) => {
  if (!rows.length) return
  loadPendingEmployeeDetails(rows, fetchGeneration)
})

function computeAging(requestDate) {
  if (!requestDate) return null
  const date = new Date(requestDate)
  if (Number.isNaN(date.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000))
}

function agingLabel(days) {
  if (days === null || days === undefined || Number.isNaN(days)) return '—'
  return `${days} day${days === 1 ? '' : 's'}`
}

function agingTone(days) {
  if (days >= 7) return 'urgent'
  if (days >= 3) return 'warning'
  return 'fresh'
}

function getInitialPendingCount(row) {
  const raw =
    row.pending_count ??
    row.pendingCount ??
    row.requests_count ??
    row.request_count ??
    row.total_pending ??
    row.count
  const parsed = Number(raw)
  return raw !== undefined && raw !== null && raw !== '' && Number.isFinite(parsed) ? parsed : null
}

function getInitialRequestDate(row) {
  return (
    row.oldest_request_date ??
    row.earliest_request_date ??
    row.request_date ??
    row.RequestDate ??
    row.submitted_at ??
    row.created_at ??
    null
  )
}

function getInitialAgingDays(row) {
  const rawAging = row.aging_in_days ?? row.aging_days ?? row.agingDays ?? row.aging
  if (rawAging !== undefined && rawAging !== null && rawAging !== '') {
    const parsed = Number(rawAging)
    if (Number.isFinite(parsed)) return Math.max(0, Math.floor(parsed))
  }
  return computeAging(getInitialRequestDate(row))
}

function normalizePendingEmployeeRow(row) {
  const pendingCount = getInitialPendingCount(row)
  const oldestRequestDate = getInitialRequestDate(row)
  const agingDays = getInitialAgingDays(row)
  const summary = extractEmployeeSummary(row)
  const controlNo = summary?.control_no || normalizeControlNo(row.control_no)
  const hasBackendSummary =
    pendingCount !== null &&
    ('aging_in_days' in row || 'oldest_request_date' in row || 'profile_pic' in row)
  const hasProfileInfo =
    Boolean(summary?.fullname) &&
    Boolean(summary?.office) &&
    Boolean(summary?.position) &&
    Boolean(summary?.profile_picture)
  const hasRequestStats = pendingCount !== null && agingDays !== null

  return {
    rowKey: controlNo,
    control_no: controlNo,
    name: summary?.fullname || controlNo,
    office: summary?.office || '—',
    designation: summary?.position || '—',
    profile_picture: summary?.profile_picture || '',
    pendingCount,
    oldestRequestDate,
    agingDays,
    detailsLoading: false,
    detailsLoaded: hasBackendSummary || (hasProfileInfo && hasRequestStats),
  }
}

async function fetchEmployees() {
  const generation = ++fetchGeneration
  loading.value = true
  errorMessage.value = ''

  try {
    const seenCursors = new Set()
    const mergedByControlNo = new Map()
    let cursor = null
    let safetyLimit = 50

    do {
      const params = { per_page: 100 }
      if (cursor) params.cursor = cursor

      const response = await pdsService.listEmployeesWithPendingUpdates(params)
      if (generation !== fetchGeneration) return

      const body = response?.data
      const pendingRows = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : []

      for (const row of pendingRows) {
        const normalized = normalizePendingEmployeeRow(row)
        if (normalized.control_no) {
          mergedByControlNo.set(normalized.control_no, normalized)
        }
      }

      employees.value = Array.from(mergedByControlNo.values()).sort((a, b) =>
        a.name.localeCompare(b.name),
      )

      if (loading.value) {
        loading.value = false
        await loadPendingEmployeeDetails(visibleEmployees.value, generation)
        if (generation !== fetchGeneration) return
      }

      const nextCursor = Array.isArray(body) ? null : body?.next_cursor || null
      if (!nextCursor || seenCursors.has(nextCursor)) {
        cursor = null
      } else {
        seenCursors.add(nextCursor)
        cursor = nextCursor
      }
    } while (cursor && safetyLimit-- > 0 && generation === fetchGeneration)
  } catch (error) {
    if (generation !== fetchGeneration) return
    errorMessage.value = error.response?.data?.message || 'Failed to load employees.'
  } finally {
    if (generation === fetchGeneration) loading.value = false
  }
}

async function loadPendingEmployeeDetails(rows, generation) {
  const targetRows = (rows || []).filter((row) => !row.detailsLoaded && !row.detailsLoading)
  if (!targetRows.length) return

  for (const row of targetRows) {
    row.detailsLoading = true
  }

  let nextIndex = 0

  async function loadNext() {
    while (generation === fetchGeneration && nextIndex < targetRows.length) {
      const row = targetRows[nextIndex++]
      try {
        const needsProfile =
          !row.office ||
          row.office === '—' ||
          !row.designation ||
          row.designation === '—' ||
          !row.name ||
          row.name === row.control_no ||
          !row.profile_picture
        const needsRequests = row.pendingCount === null || row.agingDays === null

        const [profileResult, requestsResult] = await Promise.allSettled([
          needsProfile
            ? employeeProfileService.list({
                control_no: row.control_no,
                page: 1,
                per_page: 100,
              })
            : Promise.resolve(null),
          needsRequests ? pdsService.listUpdateRequests(row.control_no) : Promise.resolve(null),
        ])

        if (generation !== fetchGeneration) return

        if (needsProfile) {
          let resolvedSummary = extractEmployeeSummary({
            control_no: row.control_no,
            fullname: row.name,
            office: row.office,
            designation: row.designation,
            profile_picture: row.profile_picture,
          })

          if (profileResult.status === 'fulfilled' && profileResult.value) {
            // The backend control_no filter matches prefixes; select the exact employee.
            const profile = extractCollectionRows(profileResult.value?.data).find((item) =>
              matchesControlNo(item, row.control_no),
            )
            if (profile) {
              resolvedSummary = mergeEmployeeSummary(
                extractEmployeeSummary(profile),
                resolvedSummary,
              )
            }
          }

          if (
            !resolvedSummary?.fullname ||
            !resolvedSummary?.office ||
            !resolvedSummary?.position ||
            !resolvedSummary?.profile_picture
          ) {
            const [directRes, lookupRes] = await Promise.allSettled([
              employeeProfileService.get(row.control_no),
              lookupService.getEmployees({ search: row.control_no, per_page: 20 }),
            ])
            if (generation !== fetchGeneration) return

            if (directRes.status === 'fulfilled' && directRes.value) {
              const rawDirect = directRes.value?.data?.data || directRes.value?.data
              const directProfile = Array.isArray(rawDirect)
                ? rawDirect.find((item) => matchesControlNo(item, row.control_no))
                : rawDirect
              if (directProfile) {
                resolvedSummary = mergeEmployeeSummary(
                  resolvedSummary,
                  extractEmployeeSummary(directProfile),
                )
              }
            }

            if (lookupRes.status === 'fulfilled' && lookupRes.value) {
              const lookupProfile = extractCollectionRows(lookupRes.value?.data).find((item) =>
                matchesControlNo(item, row.control_no),
              )
              if (lookupProfile) {
                resolvedSummary = mergeEmployeeSummary(
                  resolvedSummary,
                  extractEmployeeSummary(lookupProfile),
                )
              }
            }
          }

          if (resolvedSummary) {
            if (resolvedSummary.fullname) row.name = resolvedSummary.fullname
            if (resolvedSummary.office) row.office = resolvedSummary.office
            if (resolvedSummary.position) row.designation = resolvedSummary.position
            if (resolvedSummary.profile_picture) {
              row.profile_picture = resolvedSummary.profile_picture
            }
          }
        }

        if (needsRequests && requestsResult.status === 'fulfilled' && requestsResult.value) {
          const rawData = requestsResult.value?.data
          const grouped =
            rawData?.data && typeof rawData.data === 'object' && !Array.isArray(rawData.data)
              ? rawData.data
              : rawData || {}

          if (grouped && typeof grouped === 'object' && !Array.isArray(grouped)) {
            const pendingItems = flattenUpdateFields(grouped).filter(
              (item) => normalizeStatus(item.status) === 'pending',
            )
            row.pendingCount = pendingItems.length || row.pendingCount || 0

            let oldestTime = Infinity
            let oldestDateValue = null
            for (const item of pendingItems) {
              const dateVal = item.requestDate || item.created_at || item.submitted_at
              if (!dateVal) continue
              const parsed = new Date(dateVal)
              const time = parsed.getTime()
              if (!Number.isNaN(time) && time < oldestTime) {
                oldestTime = time
                oldestDateValue = dateVal
              }
            }

            if (oldestDateValue) {
              row.oldestRequestDate = oldestDateValue
              row.agingDays = computeAging(oldestDateValue)
            }
          }
        }

        if (profileResult.status === 'rejected' || requestsResult.status === 'rejected') {
          errorMessage.value =
            'Some employee details could not be loaded. Pending requests are still available.'
        }
      } catch {
        if (generation !== fetchGeneration) return
        errorMessage.value =
          'Some employee details could not be loaded. Pending requests are still available.'
      } finally {
        if (generation === fetchGeneration) {
          row.detailsLoading = false
          row.detailsLoaded = true
        }
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(4, targetRows.length) }, () => loadNext()))
}

function openRequests(row) {
  router.push({
    path: `/request-status/pds-requests/${row.control_no}`,
    state: {
      employeeInfo: {
        control_no: row.control_no,
        fullname: row.name && row.name !== row.control_no ? row.name : '',
        office: row.office && row.office !== '—' ? row.office : '',
        position: row.designation && row.designation !== '—' ? row.designation : '',
        profile_picture: row.profile_picture || '',
      },
    },
  })
}

const HISTORY_META_KEYS = new Set([
  'id',
  'i_d',
  'ID',
  'control_no',
  'ControlNo',
  'controlno',
  'Controlno',
  'status',
  'remarks',
  'request_date',
  'RequestDate',
  'action_date',
  'session_id',
  'sessionID',
  'type',
  'col',
  'label',
  'dfrom',
  'Dfrom',
  'dto',
  'Dto',
  'target',
  'img',
  'Img',
  'created_at',
  'updated_at',
  'deleted_at',
])

function normalizeHistoryEmployeeRow(row) {
  const controlNo = String(row.control_no ?? row.ControlNo ?? '').trim()
  return {
    control_no: controlNo,
    employee_name: row.employee_name || row.fullname || row.name || controlNo || 'Unnamed Employee',
    latest_action_date: row.latest_action_date ?? null,
    total_updates: Number(row.total_updates ?? 0),
  }
}

function mergeLoadedHistoryEmployees(rows) {
  const byControlNo = new Map(allLoadedHistoryEmployees.value.map((emp) => [emp.control_no, emp]))
  for (const row of rows) {
    if (row.control_no) {
      byControlNo.set(row.control_no, row)
    }
  }
  allLoadedHistoryEmployees.value = Array.from(byControlNo.values())
}

async function openHistory() {
  historyDialog.value = true
  selectedHistoryEmployee.value = null
  historyEmployeeSearch.value = ''
  historyCursorPage.value = 1
  allLoadedHistoryEmployees.value = []
  unfetchedSearchCursor.value = null
  seenSearchCursors.clear()
  await fetchHistoryEmployeesPage(null, true)
}

function closeHistoryDialog() {
  historyEmployeesGeneration++
  employeeHistoryGeneration++
  selectedHistoryEmployee.value = null
}

function backToHistoryEmployees() {
  employeeHistoryGeneration++
  selectedHistoryEmployee.value = null
  historyError.value = ''
}

async function fetchHistoryEmployeesPage(cursor = null, isInitial = false) {
  const generation = ++historyEmployeesGeneration
  historyEmployeesLoading.value = true
  historyEmployeesError.value = ''

  try {
    const params = cursor ? { cursor } : {}
    const response = await pdsService.listUpdatedEmployeesHistory(params)
    if (generation !== historyEmployeesGeneration) return

    const body = response?.data
    const rawList = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : []
    const normalized = rawList.map(normalizeHistoryEmployeeRow)

    historyEmployeesPage.value = normalized
    historyPrevCursor.value = Array.isArray(body) ? null : body?.prev_cursor || null
    historyNextCursor.value = Array.isArray(body) ? null : body?.next_cursor || null

    if (isInitial) {
      unfetchedSearchCursor.value = historyNextCursor.value
    }
    mergeLoadedHistoryEmployees(normalized)
  } catch (error) {
    if (generation !== historyEmployeesGeneration) return
    historyEmployeesError.value =
      error.response?.data?.message || 'Failed to load employees with update history.'
  } finally {
    if (generation === historyEmployeesGeneration) {
      historyEmployeesLoading.value = false
    }
  }
}

async function goHistoryCursorPage(cursor, step) {
  if (!cursor || historyEmployeesLoading.value) return
  historyCursorPage.value = Math.max(1, historyCursorPage.value + step)
  await fetchHistoryEmployeesPage(cursor, false)
}

async function loadRemainingEmployeesForSearch() {
  if (historySearchLoading.value || !unfetchedSearchCursor.value) return
  const generation = historyEmployeesGeneration
  historySearchLoading.value = true

  try {
    let cursor = unfetchedSearchCursor.value
    let safetyLimit = 25
    while (cursor && safetyLimit-- > 0 && generation === historyEmployeesGeneration) {
      if (seenSearchCursors.has(cursor)) {
        cursor = null
        break
      }
      seenSearchCursors.add(cursor)
      const response = await pdsService.listUpdatedEmployeesHistory({ cursor })
      if (generation !== historyEmployeesGeneration) return

      const body = response?.data
      const rawList = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : []
      mergeLoadedHistoryEmployees(rawList.map(normalizeHistoryEmployeeRow))
      cursor = Array.isArray(body) ? null : body?.next_cursor || null
      unfetchedSearchCursor.value = cursor
    }
  } catch {
    // Keep already-loaded employees searchable even if a later cursor page fails.
  } finally {
    if (generation === historyEmployeesGeneration) {
      historySearchLoading.value = false
    }
  }
}

function titleizeKey(key) {
  return String(key || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatFieldValue(value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') {
    return Array.isArray(value) ? value.map(formatFieldValue).join(', ') : JSON.stringify(value)
  }
  const str = String(value).trim()
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(?:\.\d+)?Z?$/.test(str)) {
    return formatDate(str)
  }
  return str
}

function buildEmployeeHistoryRows(rawPayload) {
  const grouped =
    rawPayload?.data && typeof rawPayload.data === 'object' && !Array.isArray(rawPayload.data)
      ? rawPayload.data
      : rawPayload

  if (!grouped || typeof grouped !== 'object') return []

  const entries = Array.isArray(grouped) ? [['personal-info', grouped]] : Object.entries(grouped)

  const rows = []
  let seq = 0

  for (const [sourceSection, records] of entries) {
    if (!Array.isArray(records)) continue

    for (const record of records) {
      const sectionKey = record.target || sourceSection
      const secLabel = sectionLabel(sectionKey)
      const status = normalizeStatus(record.status)
      if (status === 'pending') continue

      const id = record.id ?? record.ID ?? record.i_d ?? seq
      const requestDate = record.request_date ?? record.RequestDate ?? record.action_date ?? null
      const remarks = record.remarks ?? ''
      const img = record.img ?? record.Img ?? null
      const hasImg = Boolean(img)

      const isFieldUpdate =
        Object.prototype.hasOwnProperty.call(record, 'dto') ||
        Object.prototype.hasOwnProperty.call(record, 'Dto') ||
        Object.prototype.hasOwnProperty.call(record, 'dfrom') ||
        Object.prototype.hasOwnProperty.call(record, 'Dfrom')

      let kind = 'record'
      let fieldLabel = ''
      let oldValue = '—'
      let newValue = '—'
      const detailItems = []

      if (sectionKey === 'pic') {
        kind = 'pic'
        fieldLabel = 'Profile Picture'
      } else if (isFieldUpdate) {
        kind = 'field'
        fieldLabel = record.label || record.col || 'Field'
        oldValue = formatFieldValue(record.dfrom ?? record.Dfrom)
        newValue = formatFieldValue(record.dto ?? record.Dto)
      } else {
        const knownCols = recordTableColumns[sectionKey] || []
        const usedKeys = new Set()

        for (const col of knownCols) {
          usedKeys.add(col.field)
          const rawVal = record[col.field]
          if (rawVal !== null && rawVal !== undefined && String(rawVal).trim() !== '') {
            detailItems.push({
              key: col.field,
              label: col.label,
              value: formatFieldValue(rawVal),
            })
          }
        }

        for (const [key, rawVal] of Object.entries(record)) {
          if (HISTORY_META_KEYS.has(key) || usedKeys.has(key)) continue
          if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') continue
          detailItems.push({
            key,
            label: titleizeKey(key),
            value: formatFieldValue(rawVal),
          })
        }
      }

      const searchText = [
        secLabel,
        fieldLabel,
        oldValue,
        newValue,
        ...detailItems.map((d) => `${d.label} ${d.value}`),
        remarks,
        status,
        formatDate(requestDate),
      ]
        .join(' ')
        .toLowerCase()

      const parsedTime = requestDate ? new Date(requestDate).getTime() : 0

      rows.push({
        historyKey: `${sectionKey}-${id}-${seq++}`,
        id,
        section: sectionKey,
        section_label: secLabel,
        request_date: requestDate,
        sort_time: Number.isNaN(parsedTime) ? 0 : parsedTime,
        status,
        remarks,
        img,
        hasImg,
        kind,
        fieldLabel,
        oldValue,
        newValue,
        detailItems,
        search_text: searchText,
      })
    }
  }

  return rows.sort((a, b) => {
    if (b.sort_time !== a.sort_time) return b.sort_time - a.sort_time
    return (Number(b.id) || 0) - (Number(a.id) || 0)
  })
}

async function openEmployeeHistory(employeeRow) {
  if (!employeeRow?.control_no) return

  selectedHistoryEmployee.value = employeeRow
  historyLoading.value = true
  historyError.value = ''
  employeeHistoryRows.value = []
  historyStatusFilter.value = 'all'
  historySectionFilter.value = 'all'
  employeeHistorySearch.value = ''

  const generation = ++employeeHistoryGeneration

  try {
    const response = await pdsService.getEmployeeUpdateHistory(employeeRow.control_no)
    if (generation !== employeeHistoryGeneration) return

    employeeHistoryRows.value = buildEmployeeHistoryRows(response?.data)
  } catch (error) {
    if (generation !== employeeHistoryGeneration) return
    historyError.value =
      error.response?.data?.message || 'Failed to load employee PDS update history.'
  } finally {
    if (generation === employeeHistoryGeneration) {
      historyLoading.value = false
    }
  }
}

function openHistoryDocument(row) {
  if (!row?.img) return
  const raw = String(row.img).trim()
  historyDocumentSrc.value =
    raw.startsWith('data:') || raw.startsWith('http') || raw.startsWith('/')
      ? raw
      : `data:image/jpeg;base64,${raw}`
  historyDocumentDialog.value = true
}

function formatStatus(status) {
  const value = String(status || '').toLowerCase()
  return value.replace(/^./, (char) => char.toUpperCase())
}

function formatDate(value) {
  if (!value) return '—'
  const str = String(value).trim()
  const dateOnlyMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s]00:00:00(?:\.\d+)?Z?)?$/)
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch
    const localDate = new Date(Number(year), Number(month) - 1, Number(day))
    if (!Number.isNaN(localDate.getTime())) {
      return localDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    }
  }
  const date = new Date(str)
  return Number.isNaN(date.getTime())
    ? str
    : date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
}

onMounted(fetchEmployees)
onBeforeUnmount(() => {
  fetchGeneration++
  historyEmployeesGeneration++
  employeeHistoryGeneration++
})
</script>

<style scoped>
.pds-request-page {
  min-height: 100vh;
}

.search-input {
  width: 280px;
  max-width: 100%;
}

.history-dialog-card {
  width: min(1140px, 95vw);
  max-width: 95vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.history-dialog-header {
  flex-shrink: 0;
}

.history-dialog-body {
  overflow-y: auto;
}

.history-employees-table :deep(tbody tr) {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.history-employees-table :deep(tbody tr:hover) {
  background-color: #f4f8fc;
}

.employee-history-link {
  color: #1557b0;
  transition: color 0.15s ease;
}

.history-employees-table :deep(tbody tr:hover) .employee-history-link {
  text-decoration: underline;
}

.history-count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  padding: 2px 10px;
  border-radius: 999px;
  background: #eef4fb;
  border: 1px solid #cfe0f5;
  color: #1557b0;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.employee-summary-banner {
  padding: 10px 14px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.history-details-cell {
  max-width: 440px;
  white-space: normal;
}

.history-diff-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
}

.history-diff-old {
  padding: 2px 7px;
  border-radius: 4px;
  background: #f1f5f9;
  color: #475569;
  overflow-wrap: anywhere;
}

.history-diff-new {
  padding: 2px 7px;
  border-radius: 4px;
  background: #e8f7ee;
  border: 1px solid #c3e8d1;
  color: #14532d;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.history-record-grid {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12.5px;
  line-height: 1.4;
}

.history-record-item {
  overflow-wrap: anywhere;
}

.history-record-label {
  color: #64748b;
  font-weight: 500;
  margin-right: 4px;
}

.history-record-value {
  color: #1e293b;
  font-weight: 600;
}

.history-remarks-cell {
  max-width: 220px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:deep(.paired-metric-col) {
  width: 1%;
  white-space: nowrap;
}

:deep(.paired-metric-col--aging) {
  padding-right: 6px !important;
}

:deep(.paired-metric-col--pending) {
  padding-left: 6px !important;
}

:deep(.actions-col) {
  width: 68px;
  white-space: nowrap;
}

.aging-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border: 1px solid;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.aging-pill--fresh {
  color: #1f5f3b;
  background: #eef6f1;
  border-color: #cbe3d4;
}

.aging-pill--warning {
  color: #946200;
  background: #fff6dc;
  border-color: #f3dda0;
}

.aging-pill--urgent {
  color: #bd354c;
  background: #fff0f3;
  border-color: #f5cbd3;
}

.pending-count-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  padding: 3px 9px;
  border: 1px solid #b7dfc6;
  border-radius: 999px;
  background: #e6f3eb;
  color: #006430;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 599px) {
  .search-input {
    width: 100%;
  }
}
</style>
