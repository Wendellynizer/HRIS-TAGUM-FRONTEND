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
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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

async function fetchEmployees() {
  const generation = ++fetchGeneration
  loading.value = true
  errorMessage.value = ''
  try {
    const response = await pdsService.listEmployeesWithPendingUpdates()
    const pendingRows = Array.isArray(response.data) ? response.data : []

    if (generation !== fetchGeneration) return

    employees.value = pendingRows
      .map((row) => ({
        rowKey: row.control_no,
        control_no: row.control_no,
        name: row.fullname || row.control_no,
        office: row.office || '—',
        designation: row.designation || '—',
        profile_picture: row.profile_picture || '',
      }))
      .sort((a, b) => a.name.localeCompare(b.name))

    // Pending requests can be reviewed while their office and photo details load.
    loading.value = false
    await loadPendingEmployeeDetails(employees.value, generation)
  } catch (error) {
    if (generation !== fetchGeneration) return
    errorMessage.value = error.response?.data?.message || 'Failed to load employees.'
  } finally {
    if (generation === fetchGeneration) loading.value = false
  }
}

async function loadPendingEmployeeDetails(rows, generation) {
  let nextIndex = 0

  async function loadNext() {
    while (generation === fetchGeneration && nextIndex < rows.length) {
      const row = rows[nextIndex++]
      try {
        const response = await employeeProfileService.list({
          control_no: row.control_no,
          page: 1,
          perPage: 100,
        })
        if (generation !== fetchGeneration) return

        // The backend control_no filter matches prefixes; select the exact employee.
        const profile = extractRows(response.data || {}).find(
          (profile) => profile.control_no === row.control_no,
        )
        if (profile) {
          row.office = profile.services?.office || row.office
          row.profile_picture = profile.profile_picture || row.profile_picture
        }
      } catch {
        if (generation !== fetchGeneration) return
        errorMessage.value =
          'Some employee details could not be loaded. Pending requests are still available.'
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(4, rows.length) }, () => loadNext()))
}

function extractRows(body) {
  if (Array.isArray(body)) return body
  return Array.isArray(body.data) ? body.data : []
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
onBeforeUnmount(() => {
  fetchGeneration++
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
  width: min(1100px, 95vw);
  max-width: 95vw;
}

@media (max-width: 599px) {
  .search-input {
    width: 100%;
  }
}
</style>
