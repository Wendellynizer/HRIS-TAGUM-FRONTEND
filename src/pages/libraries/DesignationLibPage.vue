<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Designations</div>
        <div class="text-caption text-grey-7">
          Manage designation codes, descriptions, status, and grade
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Designation"
        class="add-btn"
        @click="openCreateDialog"
      />
    </div>

    <q-banner v-if="loadError" class="bg-red-1 text-negative q-mb-md" rounded>
      {{ loadError }}
    </q-banner>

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
              placeholder="Search code, description, status, or grade..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>

          <div class="justify-end row col-12 col-sm-6 col-md-8 q-col-gutter-md">
            <div class="col-12 col-sm-3 col-md-3">
              <q-select
                v-model="filters.status"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Status"
                :options="statusFilterOptions"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-3">
              <q-select
                v-model="filters.grade"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Grade"
                :options="salaryGradeOptions"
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
        <!-- Data Table -->
        <q-table
          flat
          :rows="allDesignations"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading"
          hide-bottom
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No designations found'"
          @request="onRequest"
        >
          <!-- Code Slot -->
          <template #body-cell-designation_code="props">
            <q-td :props="props">
              <div class="control-badge">
                <span class="text-dark font-mono">{{ props.value }}</span>
              </div>
            </q-td>
          </template>

          <!-- Status Slot -->
          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="statusColor(props.value)"
                text-color="white"
                :label="props.value"
                class="q-px-sm q-py-xs"
                rounded
              />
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
                icon="edit"
                @click="openEditDialog(props.row)"
              >
                <q-tooltip>Edit Designation</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Designation</q-tooltip>
              </q-btn>
            </q-td>
          </template>
        </q-table>

        <!-- Custom Pagination Bar -->
        <div class="row items-center justify-between full-width q-pt-md">
          <div class="row items-center q-gutter-sm text-body2 text-grey-8">
            <span class="text-weight-medium">Records per page:</span>
            <q-select
              v-model="tablePagination.rowsPerPage"
              :options="[10, 25, 50, 100]"
              dense
              outlined
              options-dense
              class="rows-per-page-select"
              @update:model-value="handleRowsPerPageChange"
            />
            <span class="q-ml-sm text-grey-7">
              {{ pageFrom }}-{{ pageTo }} of {{ tablePagination.rowsNumber }}
            </span>
          </div>

          <q-pagination
            v-model="tablePagination.page"
            :max="lastPage"
            :max-pages="6"
            boundary-numbers
            direction-links
            color="grey-8"
            active-color="primary"
            active-text-color="white"
            gutter="4px"
            class="pds-pagination"
          />
        </div>
      </q-card-section>
    </q-card>

    <!-- Add / Edit Dialog -->
    <q-dialog v-model="formDialogOpen" backdrop-filter="blur(4px)" @hide="resetForm">
      <q-card style="width: 460px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Designation' : 'Add Designation' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-input
            v-if="isEditing"
            :model-value="formModel.designation_code"
            outlined
            dense
            readonly
            label="Code"
          />

          <q-input
            v-model="formModel.description"
            outlined
            dense
            autofocus
            label="Description"
            :error="!!formErrors.description"
            :error-message="formErrors.description"
          />

          <q-select
            v-model="formModel.status"
            outlined
            dense
            emit-value
            map-options
            label="Status"
            :options="statusOptions"
            :error="!!formErrors.status"
            :error-message="formErrors.status"
            @update:model-value="onStatusChange"
          />

          <q-select
            v-model="formModel.grade"
            outlined
            dense
            emit-value
            map-options
            label="Grade"
            :options="gradeOptionsForSelectedStatus"
            :disable="!formModel.status"
            :hint="!formModel.status ? 'Select a status first' : ''"
            :error="!!formErrors.grade"
            :error-message="formErrors.grade"
            @keyup.enter="submitForm"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Designation'"
            color="primary"
            :loading="submitting"
            :disable="!formModel.description.trim() || !formModel.status"
            @click="submitForm"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- Delete Confirmation Dialog -->
    <q-dialog v-model="deleteDialogOpen" backdrop-filter="blur(4px)">
      <q-card style="width: 420px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="warning" color="negative" size="24px" />
          <span class="text-subtitle1 text-weight-bold">Delete Designation</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedDesignation?.description }}</strong
          >? This action cannot be undone.
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            label="Delete"
            color="negative"
            :loading="deleting"
            @click="confirmDelete"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useServiceRecordsStore } from '@/stores/serviceRecordsStore'
import { api } from '@/boot/api'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()
const serviceRecordsStore = useServiceRecordsStore()

const columns = [
  {
    name: 'designation_code',
    label: 'Code',
    field: 'designation_code',
    align: 'left',
    sortable: true,
  },
  {
    name: 'description',
    label: 'Description',
    field: 'description',
    align: 'left',
    sortable: true,
  },
  { name: 'status', label: 'Status', field: 'status', align: 'left', sortable: true },
  { name: 'grade', label: 'Grade', field: 'grade', align: 'left', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

// ---- Status / Grade options, sourced from the same lookups as Service Records ----
const statusOptions = computed(() =>
  serviceRecordsStore.lookups.statuses.map((s) => ({
    label: s.description,
    value: s.description,
  })),
)

const filters = reactive({
  status: null,
  grade: null,
})

// Status filter reuses the same option objects as the form
const statusFilterOptions = computed(() => statusOptions.value)

// Grade filter: narrowed by the selected status, otherwise all grades
const salaryGradeOptions = computed(() => {
  const schedules = serviceRecordsStore.lookups.salarySchedules.filter(
    (s) => !filters.status || scheduleMatchesStatus(s.status, filters.status),
  )
  return [...new Set(schedules.map((s) => s.grade))]
    .sort((a, b) => Number(a) - Number(b))
    .map((grade) => ({ label: String(grade), value: grade }))
})

function resetFilters() {
  filters.status = null
  filters.grade = null
  searchQuery.value = ''
}

// A salary schedule's `status` field can hold multiple statuses joined by ':'
// (e.g. "REGULAR:CASUAL"), same matching rule used in the Service Record form.
function scheduleMatchesStatus(scheduleStatus, formStatus) {
  if (!scheduleStatus || !formStatus) return false

  const target = String(formStatus).trim().toUpperCase()

  return String(scheduleStatus)
    .split(':')
    .map((part) => part.trim().toUpperCase())
    .includes(target)
}

const gradeOptionsForSelectedStatus = computed(() => {
  const grades = [
    ...new Set(
      serviceRecordsStore.lookups.salarySchedules
        .filter((s) => scheduleMatchesStatus(s.status, formModel.status))
        .map((s) => s.grade),
    ),
  ]
  return grades.map((grade) => ({ label: String(grade), value: grade }))
})

function statusColor(status) {
  switch (status) {
    case 'REGULAR':
      return 'positive'
    case 'JOB ORDER':
      return 'info'
    case 'TEMPORARY':
      return 'secondary'
    case 'CONTRACTUAL':
      return 'warning'
    case 'HONORARIUM':
      return 'purple'
    default:
      return 'grey-7'
  }
}

const masterList = ref([]) // every designation, loaded once
const loading = ref(false)
const loadError = ref('')
const searchQuery = ref('')

const tablePagination = ref({
  sortBy: 'description',
  descending: false,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0,
})

// Search + filters + sort, all client-side
const filteredDesignations = computed(() => {
  const q = (searchQuery.value || '').trim().toLowerCase()

  const rows = masterList.value.filter((row) => {
    if (filters.status && !scheduleMatchesStatus(row.status, filters.status)) return false
    if (filters.grade != null && String(row.grade) !== String(filters.grade)) return false
    if (!q) return true
    return [row.designation_code, row.description, row.status, row.grade].some((v) =>
      String(v ?? '')
        .toLowerCase()
        .includes(q),
    )
  })

  const { sortBy, descending } = tablePagination.value
  const dir = descending ? -1 : 1
  return rows.sort(
    (a, b) =>
      String(a[sortBy] ?? '').localeCompare(String(b[sortBy] ?? ''), undefined, {
        numeric: true,
        sensitivity: 'base',
      }) * dir,
  )
})

const allDesignations = computed(() => {
  const { page, rowsPerPage } = tablePagination.value
  const start = (page - 1) * rowsPerPage
  return filteredDesignations.value.slice(start, start + rowsPerPage)
})

function mapDesignation(item) {
  return {
    id: item.id,
    designation_code: item.designation_code,
    description: item.description,
    status: item.status,
    grade: item.grade,
  }
}

const lastPage = computed(() =>
  Math.max(1, Math.ceil(tablePagination.value.rowsNumber / tablePagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (tablePagination.value.rowsNumber === 0) return 0
  return (tablePagination.value.page - 1) * tablePagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(
    tablePagination.value.page * tablePagination.value.rowsPerPage,
    tablePagination.value.rowsNumber,
  ),
)

// Keep q-table's total in sync and never sit on a page that no longer exists
watch(
  () => filteredDesignations.value.length,
  (n) => {
    tablePagination.value.rowsNumber = n
    if (tablePagination.value.page > lastPage.value) tablePagination.value.page = lastPage.value
  },
  { immediate: true },
)

const PER_PAGE = 100 // backend PaginationRequest reads `perPage` and caps it at 100
const CACHE_KEY = 'designations-cache'

// Loads every designation once (cached per tab session)
async function fetchDesignations({ force = false } = {}) {
  loading.value = true
  loadError.value = ''
  try {
    if (!force) {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        if (cached) {
          masterList.value = JSON.parse(cached)
          return
        }
      } catch {
        // ignore bad cache
      }
    }

    const first = await api.get('/libraries/designations', {
      params: { page: 1, perPage: PER_PAGE },
    })
    const total = first.data.total ?? 0
    const perPage = first.data.per_page || PER_PAGE
    const lastServerPage = first.data.last_page || Math.max(1, Math.ceil(total / perPage))

    let rows = first.data.data ?? []
    if (lastServerPage > 1) {
      const rest = await Promise.all(
        Array.from({ length: lastServerPage - 1 }, (_, i) =>
          api.get('/libraries/designations', { params: { page: i + 2, perPage: PER_PAGE } }),
        ),
      )
      rows = rows.concat(rest.flatMap((res) => res.data.data ?? []))
    }

    masterList.value = rows.map(mapDesignation)
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(masterList.value))
    } catch {
      // storage full or unavailable, ignore
    }
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Failed to load designations.'
  } finally {
    loading.value = false
  }
}

function handleRowsPerPageChange() {
  tablePagination.value.page = 1
}

// Header-click sorting (required because rowsNumber makes q-table server-side)
function onRequest({ pagination }) {
  tablePagination.value.sortBy = pagination.sortBy
  tablePagination.value.descending = pagination.descending
  tablePagination.value.page = 1
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  designation_code: '',
  description: '',
  status: null,
  grade: null,
})
const formErrors = reactive({ description: '', status: '', grade: '' })

function onStatusChange() {
  // Reset grade whenever status changes, since valid grades depend on status.
  formModel.grade = null
}

function resetForm() {
  formModel.id = null
  formModel.designation_code = ''
  formModel.description = ''
  formModel.status = null
  formModel.grade = null
  formErrors.description = ''
  formErrors.status = ''
  formErrors.grade = ''
}

function openCreateDialog() {
  resetForm()
  isEditing.value = false
  formDialogOpen.value = true
}

function openEditDialog(row) {
  resetForm()
  isEditing.value = true
  formModel.id = row.id
  formModel.designation_code = row.designation_code
  formModel.description = row.description
  formModel.status = row.status
  formModel.grade = row.grade
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.description = ''
  formErrors.status = ''
  formErrors.grade = ''

  if (!formModel.description.trim()) {
    formErrors.description = 'Description is required.'
    return
  }
  if (!formModel.status) {
    formErrors.status = 'Status is required.'
    return
  }

  submitting.value = true
  try {
    const payload = {
      description: formModel.description.trim(),
      status: formModel.status,
      grade: formModel.grade || null,
    }

    if (isEditing.value) {
      await api.post(`/libraries/designations/${formModel.id}`, payload)
      notify('positive', 'Designation updated.', 'check_circle')
    } else {
      await api.post('/libraries/designations', payload)
      notify('positive', 'Designation added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchDesignations({ force: true })
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save designation.'
    const errors = err.response?.data?.errors || {}
    formErrors.description = errors.description?.[0] || ''
    formErrors.status = errors.status?.[0] || ''
    formErrors.grade = errors.grade?.[0] || ''
    if (!formErrors.description && !formErrors.status && !formErrors.grade) {
      notify('negative', message, 'error')
    }
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedDesignation = ref(null)

function openDeleteDialog(row) {
  selectedDesignation.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedDesignation.value) return
  deleting.value = true
  try {
    await api.post(`/libraries/designations/${selectedDesignation.value.id}/delete`)
    notify('info', 'Designation deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchDesignations({ force: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete designation.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  await serviceRecordsStore.fetchLookups()
  fetchDesignations()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)

// Clear a grade that isn't valid for the newly chosen status
watch(
  () => filters.status,
  () => {
    const stillValid = salaryGradeOptions.value.some((o) => o.value === filters.grade)
    if (!stillValid) filters.grade = null
  },
)

// Any search/filter change goes back to page 1 (filtering itself is reactive)
watch([searchQuery, () => filters.status, () => filters.grade], () => {
  tablePagination.value.page = 1
})

// onBeforeUnmount(() => {
//   clearTimeout(searchTimeout)
// })
</script>

<style scoped>
.card {
  border-radius: 12px;
}

.add-btn {
  border-radius: 8px;
  font-weight: 600;
}

.search-input :deep(.q-field__control) {
  border-radius: 8px;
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

.control-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 6px;
}

.font-mono {
  font-family: monospace;
}

.actions-cell {
  white-space: nowrap;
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
}
</style>
