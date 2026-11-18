<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">Request Status</div>
        <div class="text-caption text-grey-7">
          Track service record requests and their decisions
        </div>
      </div>
    </div>
    <q-banner v-if="serviceRecordsStore.changeRequestsError" class="bg-red-1 text-negative q-mb-md">
      {{ serviceRecordsStore.changeRequestsError }}
    </q-banner>
    <q-card class="card q-mb-md">
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4 justify-start">
            <q-input
              v-model="pendingSearchQuery"
              outlined
              dense
              clearable
              placeholder="Search name, description, or service..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>

          <div class="justify-end row col-12 col-sm-6 col-md-8 q-col-gutter-sm">
            <div class="col-8 col-sm-4 col-md-3">
              <q-input
                v-model="dateRangeLabel"
                outlined
                dense
                readonly
                label="Date Range"
                class="search-input"
              >
                <template #prepend>
                  <q-icon name="event" color="grey-6" />
                </template>
                <template #append>
                  <q-icon
                    v-if="filters.dateRange.from || filters.dateRange.to"
                    name="close"
                    class="cursor-pointer"
                    @click.stop="clearDateRange"
                  />
                </template>
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="filters.dateRange" range mask="YYYY-MM-DD">
                    <div class="row items-center justify-end q-gutter-sm">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-input>
            </div>

            <div class="col-12 col-sm-3 col-md-2">
              <q-select
                v-model="filters.typeOfRequest"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Type of Request"
                :options="typeFilterOptions"
                class="search-input"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-2">
              <q-select
                v-model="filters.status"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Status"
                :options="statusFilterOptions"
                class="search-input"
              />
            </div>
            <div class="items-center justify-center">
              <q-btn flat round dense icon="restart_alt" color="grey-7" @click="resetFilters">
                <q-tooltip>Reset Filters</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <div class="row items-center justify-between q-mb-sm">
          <div>
            <div class="text-subtitle1 text-weight-bold text-dark">Pending</div>
          </div>
          <q-badge
            color="warning"
            text-color="dark"
            :label="`${filteredPendingRequests.length} pending`"
          />
        </div>

        <q-table
          flat
          bordered
          :rows="pendingRecords.data"
          :columns="pendingColumns"
          row-key="requestKey"
          :loading="pendingLoading || requestLoading"
          :pagination="pendingPagination"
          @request="onPendingRequest"
          class="request-table"
          no-data-label="No pending requests found"
        >
          <template #body-cell-requestedAt="props">
            <q-td :props="props">{{ formatDate(props.value) }}</q-td>
          </template>
          <template #body-cell-type="props">
            <q-td :props="props">
              <q-badge
                :color="requestTypeColor(props.value)"
                :label="requestTypeLabel(props.value)"
              />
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
                @click="openViewDialog(props.row)"
              >
                <q-tooltip>View Request</q-tooltip>
              </q-btn>
            </q-td>
          </template>
          <template #bottom>
            <div class="row items-center justify-between full-width q-pa-sm">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span>Records per page:</span>
                <q-select
                  :model-value="pendingPagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="onPendingRowsPerPageChange"
                />
                <span
                  >{{ pendingRecords.from }}-{{ pendingRecords.to }} of
                  {{ pendingRecords.total }}</span
                >
              </div>
              <q-pagination
                v-model="pendingPagination.page"
                :max="pendingRecords.last_page || 1"
                :max-pages="6"
                boundary-numbers
                direction-links
                @update:model-value="fetchPendingRecords"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <q-card class="card">
      <q-card-section>
        <div class="row items-center justify-between q-mb-sm">
          <div>
            <div class="text-subtitle1 text-weight-bold text-dark">Approved / Rejected</div>
          </div>
          <q-badge color="grey-7" :label="`${filteredCompletedRequests.length} completed`" />
        </div>

        <q-table
          flat
          bordered
          :rows="completedRecords.data"
          :columns="completedColumns"
          row-key="requestKey"
          :loading="completedLoading || requestLoading"
          :pagination="completedPagination"
          @request="onCompletedRequest"
          class="request-table"
          no-data-label="No approved or rejected requests found"
        >
          <template #body-cell-requestedAt="props">
            <q-td :props="props">{{ formatDate(props.value) }}</q-td>
          </template>
          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="props.value === 'approved' ? 'positive' : 'negative'"
                :label="statusLabel(props.value)"
              />
            </q-td>
          </template>
          <template #body-cell-modifiedAt="props">
            <q-td :props="props">{{ formatDate(props.value) }}</q-td>
          </template>
          <template #body-cell-actions="props">
            <q-td :props="props" class="text-center">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                @click="openViewDialog(props.row)"
              >
                <q-tooltip>View Request</q-tooltip>
              </q-btn>
            </q-td>
          </template>
          <template #bottom>
            <div class="row items-center justify-between full-width q-pa-sm">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span>Records per page:</span>
                <q-select
                  :model-value="completedPagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="onCompletedRowsPerPageChange"
                />
                <span
                  >{{ completedRecords.from }}-{{ completedRecords.to }} of
                  {{ completedRecords.total }}</span
                >
              </div>
              <q-pagination
                v-model="completedPagination.page"
                :max="completedRecords.last_page || 1"
                :max-pages="6"
                boundary-numbers
                direction-links
                @update:model-value="fetchCompletedRecords"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <ServiceRecordReviewDialog
      v-model="viewDialogOpen"
      :request="selectedRequest"
      :subtitle="selectedRequest?.name || ''"
      :show-approval-actions="isSuperadmin && selectedRequest?.status === 'pending'"
      :approving="approving"
      @approve="approveSelected"
      @reject="openRejectDialog"
    />

    <q-dialog v-model="rejectDialogOpen" backdrop-filter="blur(4px)">
      <q-card style="width: 480px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="cancel" color="negative" size="24px" />
          <span class="text-subtitle1 text-weight-bold">Reject Request</span>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-input
            v-model="rejectRemarks"
            outlined
            type="textarea"
            label="Reason for rejection"
            hint="This will be shown to the requester."
            autofocus
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            label="Confirm Reject"
            color="negative"
            :disable="!rejectRemarks.trim()"
            :loading="rejecting"
            @click="confirmReject"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useServiceRecordsStore } from '@/stores/serviceRecordsStore'
import ServiceRecordReviewDialog from '@/components/serviceRecords/ServiceRecordReviewDialog.vue'
import { usePaginatedTable } from '@/composables/usePaginatedTable'

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()
const serviceRecordsStore = useServiceRecordsStore()

// const isSuperadmin = computed(
//   () => String(authStore.user?.role || '').trim().toLowerCase() === 'superadmin',
// )
const { isSuperadmin } = storeToRefs(authStore)

const {
  pendingCreates,
  allIndexRows,
  ownedChangeRequests,
  allPendingChangeRequests,
  allCompletedChangeRequests,
  changeRequestsLoading,
  ownedChangeRequestsLoading,
} = storeToRefs(serviceRecordsStore)
const requestLoading = computed(() =>
  isSuperadmin.value ? changeRequestsLoading.value : ownedChangeRequestsLoading.value,
)

const filters = reactive({
  dateRange: { from: '', to: '' },
  typeOfRequest: null,
  status: null,
})

const typeFilterOptions = [
  { label: 'Addition', value: 'create' },
  { label: 'Edit', value: 'edit' },
  { label: 'Deletion', value: 'delete' },
]

const statusFilterOptions = [
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
]

const {
  records: pendingRecords,
  pagination: pendingPagination,
  loading: pendingLoading,
  searchQuery: pendingSearchQuery,
  fetchRecords: fetchPendingRecords,
  onRequest: onPendingRequest,
  onRowsPerPageChange: onPendingRowsPerPageChange,
} = usePaginatedTable((params) => paginateRequestRows(filteredPendingRequests.value, params), {
  initialPagination: { page: 1, rowsPerPage: 10, sortBy: 'requestedAt', descending: true },
  immediate: false,
})

const {
  records: completedRecords,
  pagination: completedPagination,
  loading: completedLoading,
  searchQuery: completedSearchQuery,
  fetchRecords: fetchCompletedRecords,
  onRequest: onCompletedRequest,
  onRowsPerPageChange: onCompletedRowsPerPageChange,
} = usePaginatedTable((params) => paginateRequestRows(filteredCompletedRequests.value, params), {
  initialPagination: { page: 1, rowsPerPage: 10, sortBy: 'modifiedAt', descending: true },
  immediate: false,
})

watch(pendingSearchQuery, (query) => {
  completedSearchQuery.value = query
})

watch(
  () => [filters.dateRange.from, filters.dateRange.to, filters.typeOfRequest, filters.status],
  () => {
    pendingPagination.value.page = 1
    completedPagination.value.page = 1
    fetchPendingRecords()
    fetchCompletedRecords()
  },
)

const pendingColumns = computed(() => {
  const base = [
    { name: 'name', label: 'Employee', field: 'name', align: 'left', sortable: true },
    { name: 'subject', label: 'Service Record', field: 'subject', align: 'left', sortable: true },
    { name: 'type', label: 'Type of Request', field: 'type', align: 'left', sortable: true },
    {
      name: 'requestedAt',
      label: 'Request Date',
      field: 'requestedAt',
      align: 'left',
      sortable: true,
    },
  ]
  if (isSuperadmin.value) {
    base.push({
      name: 'requestor',
      label: 'Requested By',
      field: 'requestor',
      align: 'left',
      sortable: true,
    })
  }
  base.push({ name: 'actions', label: 'Review', field: 'actions', align: 'center' })
  return base
})

const completedColumns = computed(() => {
  const base = [
    { name: 'name', label: 'Employee', field: 'name', align: 'left', sortable: true },
    { name: 'subject', label: 'Service Record', field: 'subject', align: 'left', sortable: true },
    { name: 'type', label: 'Type of Request', field: 'type', align: 'left', sortable: true },
    {
      name: 'requestedAt',
      label: 'Request Date',
      field: 'requestedAt',
      align: 'left',
      sortable: true,
    },
    { name: 'status', label: 'Status', field: 'status', align: 'left', sortable: true },
    {
      name: 'modifiedAt',
      label: 'Review Date',
      field: 'modifiedAt',
      align: 'left',
      sortable: true,
    },
    { name: 'remarks', label: 'Remarks', field: 'remarks', align: 'left' },
  ]
  if (isSuperadmin.value) {
    base.push({
      name: 'requestor',
      label: 'Requested by',
      field: 'requestor',
      align: 'left',
      sortable: true,
    })
  }
  base.push({ name: 'actions', label: 'Actions', field: 'actions', align: 'center' })
  return base
})

const dateRangeLabel = computed(() => {
  const { from, to } = filters.dateRange
  if (!from && !to) return ''
  if (from && to && from !== to) return `${from} - ${to}`
  return from || to
})

// field labels / diff helpers (mirrors ServiceRecordsList.vue)
// const fieldLabels = {
//   from_date: 'Date From',
//   to_date: 'Date To',
//   branch: 'Branch',
//   office: 'Office',
//   division: 'Division',
//   section: 'Section',
//   status: 'Status',
//   designation: 'Designation',
//   salary_grade: 'SG',
//   step: 'Step',
//   daily_rate: 'Daily Rate',
//   monthly_rate: 'Monthly Rate',
//   annual_rate: 'Yearly Rate',
//   SepData: 'Sep. Date',
//   SepCause: 'Sep. Cause',
//   LVRemarks: 'LV Remarks',
//   renew: 'Renew',
//   charges: 'Charges',
// }

function normalizeDate(value) {
  return value ? String(value).split('T')[0] : ''
}

// function serviceFieldValue(source, key) {
//   const aliases = {
//     from_date: ['from_date', 'FromDate'],
//     to_date: ['to_date', 'ToDate'],
//     branch: ['branch', 'bran_code', 'Branch', 'BranCode'],
//     office: ['office', 'off_code', 'Office', 'OffCode'],
//     division: ['division', 'divisions', 'div_code', 'Division', 'Divisions'],
//     section: ['section', 'sections', 'sec_code', 'Section', 'Sections'],
//     status: ['status', 'stat_code', 'Status', 'StatCode'],
//     designation: ['designation', 'desig_code', 'Designation', 'DesigCode'],
//     salary_grade: ['salary_grade', 'grades', 'sg', 'grade'],
//     step: ['step', 'steps'],
//     daily_rate: ['daily_rate', 'rate_day', 'daily'],
//     monthly_rate: ['monthly_rate', 'rate_mon', 'monthly', 'salary'],
//     annual_rate: ['annual_rate', 'rate_year', 'annual'],
//     SepData: ['SepData', 'separation_date', 'sep_date'],
//     SepCause: ['SepCause', 'separation_cause', 'sep_cause'],
//     LVRemarks: ['LVRemarks', 'leave_remarks', 'lv_remarks'],
//     renew: ['renew'],
//     charges: ['charges', 'Charges'],
//   }
//   return (aliases[key] || [key])
//     .map((field) => source?.[field])
//     .find((value) => value !== null && value !== undefined)
// }

// function displayFieldValue(value, key) {
//   if (value === null || value === undefined || value === '') return '—'
//   if (key === 'from_date' || key === 'to_date' || key === 'SepData') return normalizeDate(value)
//   return value
// }

// function normalizeComparisonText(value) {
//   return String(value ?? '')
//     .normalize('NFKC')
//     .replace(/\s+/g, ' ')
//     .trim()
//     .toLocaleLowerCase()
// }

// function normalizeComparisonValue(value, key) {
//   const normalizedValue =
//     key === 'from_date' || key === 'to_date' || key === 'SepData' ? normalizeDate(value) : value
//   return normalizeComparisonText(normalizedValue)
// }

// function buildDiff(before, after) {
//   return Object.keys(fieldLabels)
//     .filter(
//       (key) =>
//         normalizeComparisonValue(serviceFieldValue(before, key), key) !==
//         normalizeComparisonValue(serviceFieldValue(after, key), key),
//     )
//     .map((key) => ({
//       key,
//       label: fieldLabels[key],
//       before: displayFieldValue(serviceFieldValue(before, key), key),
//       after: displayFieldValue(serviceFieldValue(after, key), key),
//     }))
// }
//-

const pendingRequests = computed(() => {
  if (isSuperadmin.value) {
    return allPendingChangeRequests.value.map((request) =>
      makeRequestRow(request, request.type, request.id),
    )
  }

  const creates = pendingCreates.value.map((request) =>
    makeRequestRow(request, 'create', request.tempId),
  )
  const editsAndDeletes = Object.entries(serviceRecordsStore.pendingEditsByService).map(
    ([serviceId, request]) => makeRequestRow(request, request.type, serviceId),
  )

  return [...creates, ...editsAndDeletes].sort(sortByRequestDate)
})

const completedRequests = computed(() => {
  const source = isSuperadmin.value
    ? allCompletedChangeRequests.value
    : (ownedChangeRequests.value || []).filter((r) => r.status !== 'pending')

  return source
    .map((request, index) => makeRequestRow(request, request.type, request.id ?? index))
    .sort(sortByModifiedDate)
})

function sortByModifiedDate(left, right) {
  return String(right.modifiedAt || '').localeCompare(String(left.modifiedAt || ''))
}

const filteredPendingRequests = computed(() =>
  pendingRequests.value.filter((request) => matchesFilters(request, 'pending', false)),
)

const filteredCompletedRequests = computed(() =>
  completedRequests.value.filter((request) => matchesFilters(request, request.status)),
)

function paginateRequestRows(sourceRows, params) {
  const sortBy = params.sortBy
  const sortedRows = sortBy
    ? [...sourceRows].sort((left, right) => {
        const leftValue = left?.[sortBy]
        const rightValue = right?.[sortBy]
        const result = String(leftValue ?? '').localeCompare(String(rightValue ?? ''), undefined, {
          numeric: true,
          sensitivity: 'base',
        })
        return params.sortByDirection === 'desc' ? -result : result
      })
    : sourceRows
  const perPage = Math.max(1, Number(params.perPage) || 10)
  const total = sortedRows.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const currentPage = Math.min(Math.max(1, Number(params.page) || 1), lastPage)
  const start = (currentPage - 1) * perPage

  return {
    data: sortedRows.slice(start, start + perPage),
    from: total ? start + 1 : 0,
    to: Math.min(start + perPage, total),
    total,
    last_page: lastPage,
    current_page: currentPage,
    per_page: perPage,
  }
}

function makeRequestRow(request, type, id) {
  const source = {
    ...(request.service || {}),
    ...(request.original || {}),
    ...(request.requested || {}),
  }
  const employee =
    request.employee ||
    request.employeeProfile ||
    source.employee ||
    allIndexRows.value.find((row) =>
      [row?.control_no, row?.ControlNo, row?.pmid, row?.PMID, row?.id].some((value) =>
        [request.controlNo, request.employeeProfileId, source.control_no, source.ControlNo]
          .filter((key) => key !== null && key !== undefined && key !== '')
          .some((key) => String(value) === String(key)),
      ),
    ) ||
    {}
  const employeeName =
    request.employeeName ||
    employee.employee_name ||
    employee.employeeName ||
    employee.full_name ||
    employee.fullName ||
    [
      employee.firstname || employee.first_name,
      employee.middlename || employee.middle_name,
      employee.surname || employee.last_name,
    ]
      .filter(Boolean)
      .join(' ') ||
    source.employee_name ||
    source.employeeName ||
    source.name ||
    `Employee #${request.employeeProfileId || source.employee_profile_id || 'N/A'}`

  const subject = valueFrom(source, ['charges', 'Charges']) || 'Service Record'

  return {
    ...request,
    requestKey: `${type}-${id}`,
    employee,
    name: employeeName,
    requestor: formatRequestor(request.requestedBy),
    subject,
    type,
    requestedAt: request.requestedAt || request.request_date,
    modifiedAt:
      request.modifiedAt ||
      request.modified_at ||
      request.reviewed_at ||
      request.reviewedAt ||
      request.updated_at ||
      request.updatedAt,
    remarks: request.remarks || request.remark || '',
  }
}

function valueFrom(source, keys) {
  return keys
    .map((key) => source?.[key])
    .find((value) => value !== null && value !== undefined && value !== '')
}

function formatRequestor(requestedBy) {
  if (!requestedBy) return 'N/A'
  if (typeof requestedBy === 'string') return requestedBy
  return (
    requestedBy.name ||
    requestedBy.full_name ||
    [requestedBy.firstname, requestedBy.surname].filter(Boolean).join(' ') ||
    requestedBy.email ||
    'N/A'
  )
}

function matchesFilters(request, status, includeStatus = true) {
  const query = pendingSearchQuery.value.trim().toLowerCase()
  const searchable =
    `${request.name} ${request.subject} ${request.type} ${request.remarks || ''}`.toLowerCase()
  const requestDate = normalizeDate(request.requestedAt)
  const from = filters.dateRange.from
  const to = filters.dateRange.to

  return (
    (!query || searchable.includes(query)) &&
    (!filters.typeOfRequest || request.type === filters.typeOfRequest) &&
    (!includeStatus || !filters.status || status === filters.status) &&
    (!from || !requestDate || requestDate >= from) &&
    (!to || !requestDate || requestDate <= to)
  )
}

function sortByRequestDate(left, right) {
  return String(right.requestedAt || '').localeCompare(String(left.requestedAt || ''))
}

function formatDate(value) {
  if (!value) return '—'

  let normalized = value
  if (typeof value === 'string' && value.includes(' ') && !value.includes('T')) {
    normalized = value.replace(' ', 'T') + (value.endsWith('Z') ? '' : 'Z')
  }

  const date = new Date(normalized)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString()
}

function requestTypeLabel(type) {
  return typeFilterOptions.find((option) => option.value === type)?.label || type || 'N/A'
}

function requestTypeColor(type) {
  if (type === 'create') return 'positive'
  if (type === 'delete') return 'negative'
  return 'warning'
}

function statusLabel(status) {
  if (status === 'approved') return 'Approved'
  if (status === 'rejected') return 'Rejected'
  return 'Pending'
}

function clearDateRange() {
  filters.dateRange = { from: '', to: '' }
}

function resetFilters() {
  pendingSearchQuery.value = ''
  filters.dateRange = { from: '', to: '' }
  filters.typeOfRequest = null
  filters.status = null
}

// view / approve / reject dialog logic
const viewDialogOpen = ref(false)
const rejectDialogOpen = ref(false)
const selectedRequest = ref(null)
const approving = ref(false)
const rejecting = ref(false)
const rejectRemarks = ref('')

// const selectedRequestDiff = computed(() =>
//   selectedRequest.value
//     ? buildDiff(selectedRequest.value.original, selectedRequest.value.requested)
//     : [],
// )

// const selectedRequestFields = computed(() => {
//   if (!selectedRequest.value) return []
//   const source =
//     selectedRequest.value.type === 'delete'
//       ? selectedRequest.value.original
//       : selectedRequest.value.requested
//   return Object.keys(fieldLabels).map((key) => ({
//     key,
//     label: fieldLabels[key],
//     value: displayFieldValue(serviceFieldValue(source, key), key),
//   }))
// })

// const viewDialogTitle = computed(() => {
//   const type = selectedRequest.value?.type
//   if (type === 'create') return 'Add Request'
//   if (type === 'delete') return 'Delete Request'
//   return 'Edit Request'
// })

// const viewDialogIcon = computed(() => {
//   const type = selectedRequest.value?.type
//   if (type === 'create') return 'add_circle'
//   if (type === 'delete') return 'remove_circle'
//   return 'edit'
// })

// const viewDialogIconColor = computed(() => {
//   const type = selectedRequest.value?.type
//   if (type === 'create') return 'positive'
//   if (type === 'delete') return 'negative'
//   return 'warning'
// })

function openViewDialog(row) {
  selectedRequest.value = row
  viewDialogOpen.value = true
}

function openRejectDialog() {
  rejectRemarks.value = ''
  rejectDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function refreshForRole() {
  await Promise.all([
    isSuperadmin.value
      ? serviceRecordsStore.fetchChangeRequests()
      : serviceRecordsStore.fetchOwnedChangeRequests(),
    serviceRecordsStore.fetchEmployeeNamesOnce(),
  ])
  await Promise.all([fetchPendingRecords(), fetchCompletedRecords()])
}

async function approveSelected() {
  const id = getRequestId(selectedRequest.value)
  if (!id) return
  approving.value = true
  try {
    await serviceRecordsStore.approveChangeRequest(id)
    notify('positive', 'Request approved.', 'check_circle')
    viewDialogOpen.value = false
    await refreshForRole()
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to approve request.', 'error')
  } finally {
    approving.value = false
  }
}

async function confirmReject() {
  const id = getRequestId(selectedRequest.value)
  if (!id) return
  rejecting.value = true
  try {
    await serviceRecordsStore.rejectChangeRequest(id, rejectRemarks.value.trim())
    notify('info', 'Request rejected.', 'cancel')
    rejectDialogOpen.value = false
    viewDialogOpen.value = false
    await refreshForRole()
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to reject request.', 'error')
  } finally {
    rejecting.value = false
  }
}

function getRequestId(request) {
  return request?.changeRequestId ?? request?.id ?? null
}

onMounted(() => {
  refreshForRole()
})

watch(isSuperadmin, () => {
  refreshForRole()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)
</script>

<style scoped>
.request-table :deep(thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.request-table :deep(tbody tr:hover) {
  background: #f8fafc;
}

.diff-row {
  padding: 6px 0;
  border-top: 1px solid #f1f5f9;
}

.remarks-box {
  padding: 10px 12px;
  border-radius: 6px;
  background: #fef2f2;
  border: 1px solid #fecaca;
}
</style>
