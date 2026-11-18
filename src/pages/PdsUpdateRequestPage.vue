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
        <q-btn
          outline
          color="primary"
          icon="history"
          label="Accepted/Rejected History"
          @click="openHistory"
        />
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
          @row-click="openRequests"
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
        <q-card-section class="row items-center q-pb-sm">
          <div class="text-h6">Accepted/Rejected History</div>
          <q-space />
          <q-btn v-close-popup flat round dense icon="close" aria-label="Close history" />
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-banner v-if="historyError" class="bg-red-1 text-negative q-mb-md rounded-borders">
            {{ historyError }}
          </q-banner>
          <q-table
            flat
            bordered
            :rows="historyRows"
            :columns="historyColumns"
            row-key="historyKey"
            :loading="historyLoading"
            :pagination="{ rowsPerPage: 10 }"
            no-data-label="No accepted or rejected PDS update requests found."
          >
            <template #body-cell-status="props">
              <q-td :props="props">
                <q-badge
                  rounded
                  :color="
                    String(props.value).toLowerCase() === 'accepted' ? 'positive' : 'negative'
                  "
                  :label="formatStatus(props.value)"
                />
              </q-td>
            </template>
            <template #body-cell-request_date="props">
              <q-td :props="props">{{ formatDate(props.value) }}</q-td>
            </template>
            <template #body-cell-remarks="props">
              <q-td :props="props">{{ props.value || '—' }}</q-td>
            </template>
          </q-table>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import pdsService from '@/services/pdsService'
import employeeProfileService from '@/services/employeeProfileService'
import { getInitials } from '@/utils/stringUtils'

const router = useRouter()

const loading = ref(false)
const errorMessage = ref('')
const employees = ref([])
const search = ref('')
const historyDialog = ref(false)
const historyLoading = ref(false)
const historyError = ref('')
const historyRows = ref([])

const filteredEmployees = computed(() => {
  const query = search.value.trim().toLowerCase()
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

let fetchGeneration = 0

const columns = [
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left', sortable: true },
  { name: 'name', label: 'Employee Name', field: 'name', align: 'left', sortable: true },
  { name: 'office', label: 'Office', field: 'office', align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
  { name: 'actions', label: 'View', field: 'actions', align: 'center' },
]

const historyColumns = [
  {
    name: 'request_date',
    label: 'Request Date',
    field: 'request_date',
    align: 'left',
    sortable: true,
  },
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left', sortable: true },
  {
    name: 'employee_name',
    label: 'Employee Name',
    field: 'employee_name',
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
  { name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
  { name: 'remarks', label: 'Remarks', field: 'remarks', align: 'left' },
]

function formatEmployeeName(row) {
  const firstMiddle = [row.firstname, row.middlename].filter(Boolean).join(' ')
  return [row.surname, firstMiddle].filter(Boolean).join(', ')
}

async function fetchEmployees() {
  const generation = ++fetchGeneration
  loading.value = true
  errorMessage.value = ''
  try {
    const params = { perPage: 10000, per_page: 10000 }

    const [allRows, pendingRows] = await Promise.all([
      fetchAllEmployeeRows(params),
      pdsService
        .listEmployeesWithPendingUpdates()
        .then((response) => (Array.isArray(response.data) ? response.data : []))
        .catch(() => []),
    ])

    if (generation !== fetchGeneration) return

    const pendingSet = new Set(pendingRows.map((row) => row.control_no))

    const rows = allRows
      .map((row, index) => ({
        rowKey: `${row.control_no}-${index}`,
        control_no: row.control_no,
        name: formatEmployeeName(row),
        office: row.services?.office || '—',
        designation: row.services?.designation || '—',
        profile_picture: row.profile_picture || '',
        hasPending: pendingSet.has(row.control_no),
      }))
      .filter((row) => row.hasPending)

    if (generation !== fetchGeneration) return

    employees.value = rows
  } catch (error) {
    if (generation !== fetchGeneration) return
    errorMessage.value = error.response?.data?.message || 'Failed to load employees.'
  } finally {
    if (generation === fetchGeneration) loading.value = false
  }
}

async function fetchAllEmployeeRows(params) {
  const firstResponse = await employeeProfileService.list(params)
  const firstBody = firstResponse.data || {}
  const rows = [...extractRows(firstBody)]
  const lastPage = getLastPage(firstBody)

  if (lastPage <= 1) return rows

  const responses = await Promise.all(
    Array.from({ length: lastPage - 1 }, (_, index) =>
      employeeProfileService.list({ ...params, page: index + 2 }),
    ),
  )

  responses.forEach((response) => {
    rows.push(...extractRows(response.data || {}))
  })

  return rows
}

function extractRows(body) {
  if (Array.isArray(body)) return body
  return Array.isArray(body.data) ? body.data : []
}

function getLastPage(body) {
  return Number(body.meta?.last_page ?? body.last_page ?? 1) || 1
}

function openRequests(row) {
  router.push(`/request-status/pds-requests/${row.control_no}`)
}

async function openHistory() {
  historyDialog.value = true
  historyLoading.value = true
  historyError.value = ''

  try {
    const response = await pdsService.listUpdateRequestHistory()
    const rows = Array.isArray(response.data) ? response.data : []
    historyRows.value = rows.map((row, index) => ({
      ...row,
      historyKey: `${row.section}-${row.id}-${index}`,
    }))
  } catch (error) {
    historyError.value = error.response?.data?.message || 'Failed to load request history.'
  } finally {
    historyLoading.value = false
  }
}

function formatStatus(status) {
  const value = String(status || '').toLowerCase()
  return value.replace(/^./, (char) => char.toUpperCase())
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

onMounted(fetchEmployees)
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
  width: min(1100px, 95vw);
  max-width: 95vw;
}

@media (max-width: 599px) {
  .search-input {
    width: 100%;
  }
}
</style>
