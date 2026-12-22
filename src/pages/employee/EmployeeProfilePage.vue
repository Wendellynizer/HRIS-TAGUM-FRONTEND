<template>
  <div :class="embedded ? 'q-pa-none' : 'q-pa-md'">
    <PageTitle
      v-if="!embedded"
      title="Employee Profiles"
      subtitle="Manage master employee profile records, services, eligibility, and history"
    />

    <!-- Table Card -->
    <q-card flat bordered class="rounded-borders bg-white pds-card">
      <!-- Search Toolbar -->
      <q-card-section class="q-pa-md border-bottom">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-md-4">
            <q-input
              v-model="searchQuery"
              outlined
              dense
              clearable
              hide-bottom-space
              color="primary"
              placeholder="Search Control No. or Name..."
              class="bg-grey-1"
              debounce="300"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>

          <div class="col-12 col-md-8 row items-center justify-end q-col-gutter-sm">
            <div class="col-12 col-sm">
              <q-select
                v-model="officeFilter"
                :options="filteredOfficeOptions"
                outlined
                dense
                clearable
                use-input
                hide-bottom-space
                color="primary"
                label="Filter by Office"
                class="bg-grey-1"
                @filter="filterOffices"
              />
            </div>

            <div class="col-12 col-sm">
              <q-select
                v-model="statusFilter"
                :options="statusOptions"
                outlined
                dense
                clearable
                hide-bottom-space
                color="primary"
                label="Filter by Status"
                class="bg-grey-1"
              />
            </div>

            <div class="col-auto">
              <button
                type="button"
                role="switch"
                :aria-checked="isActiveOnly"
                aria-label="Active Only"
                class="active-switch"
                :class="{ 'active-switch--on': isActiveOnly }"
                @click="toggleActiveOnly"
              >
                <span class="active-switch__track" aria-hidden="true">
                  <span class="active-switch__state">
                    {{ isActiveOnly ? 'Active Only' : 'All Employees' }}
                  </span>
                  <span class="active-switch__thumb" />
                </span>
                <q-tooltip>
                  {{ isActiveOnly ? 'Showing active employees only' : 'Showing all employees' }}
                </q-tooltip>
              </button>
            </div>

            <div class="col-auto">
              <q-btn
                flat
                round
                dense
                icon="refresh"
                color="grey-7"
                :loading="loading"
                @click="fetchRecords"
              >
                <q-tooltip>Refresh employee list</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>
      </q-card-section>

      <!-- Data Table -->
      <q-table
        flat
        :rows="records.data || []"
        :columns="EMPLOYMENT_PROFILE_COLUMNS"
        row-key="id"
        v-model:pagination="pagination"
        :rows-per-page-options="PAGINATION_ROWS_PER_PAG_OPTION"
        :loading="loading"
        @request="onRequest"
        class="pds-table"
        no-data-label="No employee profile records found"
      >
        <!-- Control No Slot -->
        <template #body-cell-control_no="props">
          <q-td :props="props">
            <div class="text-weight-medium text-blue-grey-8">{{ props.row.control_no }}</div>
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

                <div v-if="props.row?.services?.designation" class="text-caption text-grey-7">
                  {{ props.row.services.designation }}
                </div>
              </div>
            </div>
          </q-td>
        </template>

        <!-- Actions Slot -->
        <template #body-cell-actions="props">
          <q-td :props="props" class="text-center">
            <div class="employee-actions row items-center no-wrap justify-center">
              <q-btn
                unelevated
                dense
                class="employee-action-btn action-profile"
                icon="badge"
                aria-label="View employee profile"
                @click="openProfileModal(props.row.id)"
              >
                <q-tooltip class="text-white">View Employee Profile</q-tooltip>
              </q-btn>
              <q-btn
                unelevated
                dense
                class="employee-action-btn action-pds"
                icon="description"
                aria-label="Open personal data sheet"
                @click="openPds(props.row)"
              >
                <q-tooltip class="text-white">Open Personal Data Sheet</q-tooltip>
              </q-btn>
              <q-btn
                unelevated
                dense
                class="employee-action-btn action-service-records"
                icon="work_history"
                aria-label="Open service records"
                @click="openServiceRecords(props.row)"
              >
                <q-tooltip class="text-white">Open Service Records</q-tooltip>
              </q-btn>
              <q-btn
                unelevated
                dense
                class="employee-action-btn action-documents"
                icon="folder_open"
                aria-label="View and upload employee documents"
                @click="openDocuments(props.row)"
              >
                <q-tooltip class="text-white">View and upload employee documents</q-tooltip>
              </q-btn>
            </div>
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Employee Profile Modal -->
    <EmployeeProfileModal v-model="profileModalOpen" :profile-id="selectedProfileId" />
    <EmployeeDocumentsDialog
      v-model="documentsDialogOpen"
      :profile-id="selectedDocumentProfile?.id"
      :control-no="selectedDocumentProfile?.controlNo"
      :employee-name="selectedDocumentProfile?.name"
    />
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import employeeProfileService from '@/services/employeeProfileService'
import EmployeeProfileModal from '@/components/employee/EmployeeProfileModal.vue'
import EmployeeDocumentsDialog from '@/components/employee/EmployeeDocumentsDialog.vue'
import { EMPLOYMENT_PROFILE_COLUMNS } from '@/constants/columns/empProfileColumns'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import { PAGINATION_ROWS_PER_PAG_OPTION } from '@/constants/constants'
import { getInitials } from '@/utils/stringUtils'
import { useLookupStore } from '@/stores/lookupStore'
import PageTitle from '@/components/common/PageTitle.vue'

defineProps({
  embedded: {
    type: Boolean,
    default: false,
  },
})

const lookupStore = useLookupStore()
const router = useRouter()
const route = useRoute()

function parseIsActiveQuery(value) {
  return value === '1' || value === 'true' || value === true
}

const statusFilter = ref(typeof route.query.status === 'string' ? route.query.status : null)
const officeFilter = ref(null)
const isActiveOnly = ref(parseIsActiveQuery(route.query.is_active))

watch(
  () => route.query.status,
  (status) => {
    statusFilter.value = typeof status === 'string' ? status : null
  },
)

watch(
  () => route.query.is_active,
  (value) => {
    isActiveOnly.value = parseIsActiveQuery(value)
  },
)

function handleActiveOnlyChange(value) {
  const nextIsActive = Boolean(value)
  const nextQuery = { ...route.query }

  if (nextIsActive) {
    if (route.query.is_active === '1') return
    nextQuery.is_active = '1'
  } else {
    if (route.query.is_active === undefined) return
    delete nextQuery.is_active
  }

  router.replace({ query: nextQuery })
}

function toggleActiveOnly() {
  const nextIsActive = !isActiveOnly.value
  isActiveOnly.value = nextIsActive
  handleActiveOnlyChange(nextIsActive)
}

const statusOptions = computed(() =>
  lookupStore.employmentStatus.map((s) =>
    typeof s === 'string' ? s : s.name || s.status_name || s.description || s.id,
  ),
)

const officeOptions = computed(() =>
  lookupStore.offices.map((o) =>
    typeof o === 'string' ? o : o.office_name || o.name || o.description || o.id,
  ),
)

const filteredOfficeOptions = ref([])

function filterOffices(val, update) {
  if (val === '') {
    update(() => {
      filteredOfficeOptions.value = officeOptions.value
    })
    return
  }
  update(() => {
    const needle = val.toLowerCase()
    filteredOfficeOptions.value = officeOptions.value.filter(
      (v) => String(v).toLowerCase().indexOf(needle) > -1,
    )
  })
}

const { records, pagination, loading, searchQuery, fetchRecords, onRequest } = usePaginatedTable(
  employeeProfileService.list,
  {
    initialPagination: {
      sortBy: 'name',
      descending: false,
      rowsPerPage: 10,
    },
    transformParams: (params) => {
      const sortField = params.sort_by === 'name' ? 'surname' : params.sort_by
      return {
        page: params.page,
        per_page: params.per_page,
        search: params.search,
        sort: sortField
          ? params.sort_direction === 'desc'
            ? `-${sortField}`
            : sortField
          : undefined,
        status: statusFilter.value || undefined,
        office: officeFilter.value || undefined,
        is_active: isActiveOnly.value ? 1 : undefined,
      }
    },
  },
)

watch([statusFilter, officeFilter, isActiveOnly], () => {
  pagination.value.page = 1
  fetchRecords()
})

const profileModalOpen = ref(false)
const selectedProfileId = ref(null)
const documentsDialogOpen = ref(false)
const selectedDocumentProfile = ref(null)

function openProfileModal(profileId) {
  selectedProfileId.value = profileId
  profileModalOpen.value = true
}

function openDocuments(row) {
  selectedDocumentProfile.value = {
    id: row.id,
    controlNo: row.control_no,
    name:
      EMPLOYMENT_PROFILE_COLUMNS.find((column) => column.name === 'name')?.field(row) ||
      row.control_no,
  }
  documentsDialogOpen.value = true
}

function getPdsId(row) {
  return row?.pds_id ?? row?.pdsId ?? row?.personal_data_sheet_id ?? row?.id
}

function getServiceProfileId(row) {
  return (
    row?.pmid ??
    row?.PMID ??
    row?.personal_info_id ??
    row?.personalInfoId ??
    row?.personal_info?.id ??
    row?.id
  )
}

function openPds(row) {
  router.push(`/pds/${getPdsId(row)}`)
}

function openServiceRecords(row) {
  router.push(`/service-records/${getServiceProfileId(row)}`)
}

onMounted(async () => {
  await Promise.all([lookupStore.fetchEmploymentStatus(), lookupStore.fetchOffices()])
})
</script>

<style scoped>
.border-bottom {
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.active-switch {
  display: inline-flex;
  align-items: center;
  padding: 2px 0;
  border: none;
  background: transparent;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.active-switch:focus-visible {
  outline: 2px solid #006430;
  outline-offset: 2px;
}

.active-switch__track {
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  width: 138px;
  height: 35px;
  padding: 3px;
  border-radius: 999px;
  border: 2px solid #006430;
  background: transparent;
  transition: box-shadow 0.2s ease;
}

.active-switch:hover .active-switch__track {
  box-shadow: 0 0 0 3px rgba(0, 100, 48, 0.12);
}

.active-switch__state {
  position: absolute;
  right: 12px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  color: #64748b;
  pointer-events: none;
  transition:
    color 0.2s ease,
    left 0.2s ease,
    right 0.2s ease;
}

.active-switch--on .active-switch__state {
  left: 12px;
  right: auto;
  color: #006430;
}

.active-switch__thumb {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: #94a3b8;
  transition:
    transform 0.2s ease,
    background-color 0.2s ease;
}

.active-switch--on .active-switch__thumb {
  transform: translateX(104px);
  background: #006430;
}

.pds-card {
  border-color: rgba(0, 0, 0, 0.08);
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

.employee-actions {
  gap: 6px;
}

.employee-action-btn {
  width: 34px;
  min-height: 34px;
  color: #087443;
  background: #ffffff;
  border: 1px solid #dde5e0;
  border-radius: 7px;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    background-color 0.18s ease,
    color 0.18s ease;
}

.employee-action-btn:hover,
.employee-action-btn:focus-visible {
  background: #e8f4ed;
  transform: translateY(-1px);
  box-shadow: 0 2px 5px rgba(8, 116, 67, 0.12);
}

.employee-action-btn:focus-visible {
  outline: 2px solid #087443;
  outline-offset: 1px;
}
</style>
