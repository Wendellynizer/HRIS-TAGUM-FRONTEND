<template>
  <div :class="embedded ? 'q-pa-none min-h-[100%]' : 'q-pa-md min-h-[100%]'">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div v-if="!embedded">
        <div class="text-h6 text-weight-semibold text-dark">Service Record</div>
        <div class="text-caption text-grey-7">
          Manage employee's previous and recent service records.
        </div>
      </div>
      <q-btn
        v-if="canPrint"
        outline
        color="primary"
        icon="picture_as_pdf"
        label="Preview export"
        :loading="openingExport"
        :disable="loading || !records.total"
        @click="openExportPreview"
      >
        <q-tooltip
          >Preview and export all employees matching the current search and filters</q-tooltip
        >
      </q-btn>
    </div>

    <q-card class="card">
      <!-- Search Toolbar -->
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4">
            <q-input
              v-model="searchQuery"
              outlined
              dense
              clearable
              placeholder="Search Control No. or Name..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
          <div class="col-12 col-md-6 row items-center justify-end q-col-gutter-sm">
            <div class="col-12 col-sm-4 col-md-4">
              <q-select
                v-model="filters.office"
                :options="officeOptions"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Filter by office"
                class="search-input"
              />
            </div>
            <div class="col-12 col-sm-4 col-md-4">
              <q-select
                v-model="filters.status"
                :options="statusFilterOptions"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Filter by status"
                class="search-input"
              />
            </div>
            <div class="col-auto">
              <q-btn
                flat
                round
                dense
                icon="restart_alt"
                color="grey-7"
                :disable="!filters.office && !filters.division && !filters.status"
                @click="resetFilters"
              >
                <q-tooltip>Reset filters</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="records.data"
          :columns="columns"
          :row-key="getRecordRowKey"
          v-model:pagination="tablePagination"
          :loading="loading"
          @request="onRequest"
          binary-state-sort
          class="pds-table"
          :no-data-label="error || 'No service records found'"
        >
          <!-- Control No Slot -->
          <template #body-cell-ControlNo="props">
            <q-td :props="props">
              <div class="control-badge">
                <span class="text-weight-medium text-blue-grey-8">{{ props.value }}</span>
              </div>
            </q-td>
          </template>

          <!-- Name Slot -->
          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="row items-center q-gutter-x-md no-wrap">
                <q-avatar
                  size="36px"
                  color="blue-grey-1"
                  text-color="primary"
                  class="text-weight-bold"
                >
                  <img
                    v-if="props.row.profile_picture"
                    :src="props.row.profile_picture"
                    alt="profile"
                  />
                  <span v-else>{{ getInitials(props.value) }}</span>
                </q-avatar>
                <div>
                  <div class="text-weight-semibold text-blue-grey-9 text-uppercase">
                    {{ props.value }}
                  </div>
            <q-td :props="props">
              <div class="row items-center q-gutter-x-md no-wrap">
                <q-avatar
                  size="36px"
                  color="blue-grey-1"
                  text-color="primary"
                  class="text-weight-bold"
                >
                  <img
                    v-if="props.row.profile_picture"
                    :src="props.row.profile_picture"
                    alt="profile"
                  />
                  <span v-else>{{ getInitials(props.value) }}</span>
                </q-avatar>
                <div>
                  <div class="text-weight-semibold text-blue-grey-9 text-uppercase">
                    {{ props.value }}
                  </div>

                  <div
                    v-if="props.row?.designation || props.row?.services?.designation"
                    class="text-caption text-grey-7"
                  >
                    {{ props.row.designation || props.row.services.designation }}
                  </div>
                </div>
              </div>
            </q-td>
          </template>

          <template #body-cell-Office="props">
            <q-td :props="props">
              {{ props.value }}
            </q-td>
          </template>

          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                v-if="props.value"
                color="blue-grey-2"
                text-color="blue-grey-9"
                :label="props.value"
                rounded
              />
              <span v-else class="text-grey-6">—</span>
            </q-td>
          </template>

          <!-- Actions Slot -->
          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="visibility"
                @click="viewRecord(props.row)"
              >
                <q-tooltip>View Employee Service Records</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <!-- Custom Pagination Slot -->
          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  :model-value="tablePagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="handleRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ records.from || 0 }}-{{ records.to || 0 }} of {{ records.total || 0 }}
                </span>
              </div>

              <q-pagination
                :model-value="tablePagination.page"
                :max="records.last_page || 1"
                :max-pages="6"
                boundary-numbers
                direction-links
                color="grey-8"
                active-color="primary"
                active-text-color="white"
                gutter="4px"
                class="pds-pagination"
                @update:model-value="handlePageChange"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>
  </div>

  <ServiceRecordsBulkExportPreview v-model="exportPreviewOpen" :employees="exportEmployees" />
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from '@/stores/authStore'
// import { useActivityLogsStore } from '@/stores/activityLogsStore'
import { useServiceRecordsStore } from '@/stores/serviceRecordsStore'
import ServiceRecordsBulkExportPreview from '@/components/serviceRecords/ServiceRecordsBulkExportPreview.vue'

defineProps({
  embedded: {
    type: Boolean,
    default: false,
  },
})

const router = useRouter()
const $q = useQuasar()
const authStore = useAuthStore()
// const activityLogsStore = useActivityLogsStore()
const serviceRecordsStore = useServiceRecordsStore()
const {
  columns,
  records,
  pagination: tablePagination,
  loading,
  error,
  lookups,
  indexFilters,
} = storeToRefs(serviceRecordsStore)
const { getInitials, fetchLookups, fetchRecords, onRequest } = serviceRecordsStore
const searchQuery = ref(serviceRecordsStore.searchQuery || '')
const filters = indexFilters.value
let searchTimeout = null
const exportPreviewOpen = ref(false)
const openingExport = ref(false)
const exportEmployees = ref([])
const canPrint = computed(() => authStore.can('servicerecords', 'print'))

const officeOptions = computed(() =>
  lookups.value.offices.map((office) => ({
    label: `${office.office_code} - ${office.description}`,
    value: office.office_code,
  })),
)
const statusFilterOptions = computed(() =>
  [...new Set(records.value.data.map(getEmployeeStatus).filter(Boolean))]
    .sort((left, right) => left.localeCompare(right))
    .map((status) => ({ label: status, value: status })),
)

// const divisionOptions = computed(() => {
//   const office = lookups.value.offices.find(
//     (item) => String(item.office_code) === String(filters.office),
//   )

//   return (office?.divisions ?? []).map((division) => ({
//     label: `${division.division_code} - ${division.description}`,
//     value: division.division_code,
//   }))
// })

function handleRowsPerPageChange(rowsPerPage) {
  return onRequest({
    pagination: {
      ...tablePagination.value,
      page: 1,
      rowsPerPage: Number(rowsPerPage),
    },
  })
}

function handlePageChange(page) {
  return onRequest({
    pagination: {
      ...tablePagination.value,
      page,
    },
  })
}

function resetFilters() {
  filters.office = null
  filters.division = null
  filters.status = null
}

async function openExportPreview() {
  openingExport.value = true
  try {
    exportEmployees.value = await serviceRecordsStore.fetchAllIndexRows({
      search: serviceRecordsStore.searchQuery,
      officeCode: filters.office,
      divisionCode: filters.division,
      status: filters.status,
      sortBy: tablePagination.value.sortBy,
      sortByDirection: tablePagination.value.descending ? 'desc' : 'asc',
    })
    exportPreviewOpen.value = true
  } catch (error) {
    console.error('Failed to prepare service-record export:', error)
    // Keep the failure visible without changing the table state.
    $q.notify({ type: 'negative', message: 'Unable to prepare the PDF export.' })
  } finally {
    openingExport.value = false
  }
}

function getEmployeeStatus(row) {
  const services =
    row?.services ?? row?.current_service ?? row?.latest_service ?? row?.service ?? row?.Services
  const serviceRows = Array.isArray(services) ? [...services].reverse() : [services]
  const serviceStatus = serviceRows
    .map((service) =>
      firstStatus(
        service?.status,
        service?.status_name,
        service?.status_description,
        service?.status_desc,
        service?.employment_status,
        service?.appointment_status,
        service?.employee_status,
        service?.Status,
        service?.stat_code,
        service?.StatCode,
      ),
    )
    .find(Boolean)
  const status = firstStatus(
    row?.employee_status,
    row?.employment_status,
    row?.employmentStatus,
    row?.employeeStatus,
    row?.status_description,
    row?.status_desc,
    row?.status_name,
    row?.stat_code,
    row?.StatCode,
    row?.status,
  )
  return serviceStatus || status
}

function statusLabel(status) {
  if (status && typeof status === 'object') {
    return firstStatus(status.description, status.name, status.status_name, status.code)
  }
  return String(status ?? '').trim()
}

function firstStatus(...values) {
  return values.map(statusLabel).find(Boolean) || ''
}

function viewRecord(row) {
  const profileId =
    row?.pmid ??
    row?.PMID ??
    row?.personal_info_id ??
    row?.personalInfoId ??
    row?.personal_info?.id ??
    row?.personalInfo?.id ??
    row?.control_no ??
    row?.ControlNo
  // const employeeName = formatEmployeeName(row) || `PMID ${profileId}`

  // activityLogsStore.addLog('Service Records Viewed', `Viewed service records for ${employeeName}.`)
  router.push(`/service-records/${profileId}`)
}

// function formatEmployeeName(row) {
//   const firstMiddle = [row?.firstname ?? row?.Firstname, row?.middlename ?? row?.Middlename].filter(Boolean).join(' ')
//   return [row?.surname ?? row?.Surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
// }

function getRecordRowKey(row) {
  return row?.id ?? row?.pmid ?? row?.PMID ?? row?.control_no ?? row?.ControlNo
}

watch(searchQuery, (query) => {
  if (searchTimeout) clearTimeout(searchTimeout)

  searchTimeout = setTimeout(() => {
    serviceRecordsStore.searchQuery = query || ''
    tablePagination.value.page = 1
    fetchRecords()
  }, 400)
})

watch(
  () => filters.office,
  () => {
    filters.division = null
  },
)

watch(
  () => [filters.office, filters.division, filters.status],
  () => {
    tablePagination.value.page = 1
    fetchRecords()
  },
)

onMounted(() => {
  fetchLookups()
  fetchRecords()
})

onBeforeUnmount(() => {
  if (searchTimeout) clearTimeout(searchTimeout)
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)
</script>

<style scoped>
.employee-profile-page {
  min-height: 100%;
}

.rows-per-page-select {
  width: 80px;
}

.rows-per-page-select :deep(.q-field__control) {
  min-height: 36px;
  height: 36px;
  border-radius: 4px;
  background: #f8fafc;
  padding: 0 4px 0 10px;
}

.rows-per-page-select :deep(.q-field__marginal) {
  height: 36px;
}

.rows-per-page-select :deep(.q-field__native) {
  min-height: 36px;
  font-weight: 600;
  color: #334155;
  padding: 0;
}

:deep(.pds-pagination .q-btn) {
  width: 36px;
  min-width: 36px;
  height: 36px;
  min-height: 36px;
  border-radius: 4px !important;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  transition: all 0.2s ease;
}

:deep(.pds-pagination .q-btn:hover) {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

:deep(.pds-pagination .q-btn.bg-primary) {
  background: var(--q-primary, #1976d2) !important;
  color: #ffffff !important;
  border-color: var(--q-primary, #1976d2) !important;
  box-shadow: 0 2px 4px rgba(27, 138, 62, 0.25);
}

.font-mono {
  font-family: monospace;
}

.employee-avatar {
  background: #eaeff6;
  color: #1976d2;
  font-weight: 700;
  font-size: 13px;
  border: 1px solid #c2e0cc;
}

.actions-cell {
  white-space: nowrap;
}

:deep(.pds-table thead tr th) {
  font-weight: 500;
  color: #64748b;
  font-size: 13px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.pds-table tbody td) {
  border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}

:deep(.pds-table .office-cell) {
  white-space: normal;
  overflow-wrap: anywhere;
}

:deep(.pds-pagination .q-btn) {
  border-radius: 6px;
}

/* :deep(.pds-table .q-table__top) {
  padding: 12px 16px;
}

:deep(.pds-table thead tr th) {
  font-weight: 700;
  color: #4b5563;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #eaeff6;
}

:deep(.pds-table tbody tr:hover) {
  background: #eaeff6 !important;
} */
</style>
