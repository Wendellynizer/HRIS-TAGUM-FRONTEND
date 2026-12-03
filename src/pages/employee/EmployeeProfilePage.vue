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

          <div class="col-12 col-md-6 row items-center justify-end q-col-gutter-sm">
            <div class="col-12 col-sm-5">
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

            <div class="col-12 col-sm-5">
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

        <!-- Custom Pagination Slot -->
        <template #bottom>
          <div class="row items-center justify-between full-width q-py-sm">
            <div class="row items-center q-gutter-sm text-body2 text-blue-grey-7">
              <span class="text-weight-medium">Rows:</span>
              <q-select
                v-model="pagination.rowsPerPage"
                :options="PAGINATION_ROWS_PER_PAG_OPTION"
                dense
                outlined
                options-dense
                color="primary"
                class="rows-select"
                @update:model-value="onRowsPerPageChange"
              />
              <span class="q-ml-sm">
                {{ records.from || 0 }}-{{ records.to || 0 }} of {{ records.total || 0 }}
              </span>
            </div>

            <q-pagination
              v-model="pagination.page"
              :max="records.last_page || 1"
              :max-pages="6"
              boundary-numbers
              direction-links
              flat
              color="blue-grey-6"
              active-color="primary"
              active-design="unelevated"
              class="pds-pagination"
              @update:model-value="fetchRecords"
            />
          </div>
        </template>
      </q-table>
    </q-card>

    <!-- Employee Profile Modal -->
    <EmployeeProfileModal v-model="profileModalOpen" :profile-id="selectedProfileId" />
    <EmployeeDocumentsDialog
      v-model="documentsDialogOpen"
      :profile-id="selectedDocumentProfile?.id"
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

const statusFilter = ref(typeof route.query.status === 'string' ? route.query.status : null)
const officeFilter = ref(null)

watch(
  () => route.query.status,
  (status) => {
    statusFilter.value = typeof status === 'string' ? status : null
  },
)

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

const { records, pagination, loading, searchQuery, fetchRecords, onRequest, onRowsPerPageChange } =
  usePaginatedTable(employeeProfileService.list, {
    initialPagination: {
      sortBy: 'name',
      descending: false,
      rowsPerPage: 5,
    },
    transformParams: (params) => ({
      ...params,
      status: statusFilter.value || undefined,
      office: officeFilter.value || undefined,
    }),
  })

watch(statusFilter, () => {
  fetchRecords()
})

watch(officeFilter, () => {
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

.pds-card {
  border-color: rgba(0, 0, 0, 0.08);
}

.rows-select :deep(.q-field__control) {
  border-radius: 6px;
  min-height: 36px;
  height: 36px;
}

.rows-select :deep(.q-field__marginal) {
  height: 36px;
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

:deep(.pds-pagination .q-btn) {
  border-radius: 6px;
}
</style>
