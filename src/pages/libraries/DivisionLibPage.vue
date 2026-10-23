<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Divisions</div>
        <div class="text-caption text-grey-7">Manage divisions under each office</div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Division"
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
              placeholder="Search office, code, description, or abbr..."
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
                v-model="filters.office"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Office"
                :options="officeOptions"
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
          :rows="divisionRows"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No divisions found'"
          @request="onRequest"
        >
          <!-- Code Slot -->
          <template #body-cell-code="props">
            <q-td :props="props">
              <div class="control-badge">
                <span class="text-dark font-mono">{{ props.value }}</span>
              </div>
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
                <q-tooltip>Edit Division</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Division</q-tooltip>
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
                  @update:model-value="onRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ records.from }}-{{ records.to }} of {{ records.total }}
                </span>
              </div>

              <q-pagination
                v-model="tablePagination.page"
                :max="records.last_page || 1"
                :max-pages="6"
                boundary-numbers
                direction-links
                color="grey-8"
                active-color="primary"
                active-text-color="white"
                gutter="4px"
                class="pds-pagination"
                @update:model-value="fetchRecords"
              />
            </div>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <!-- Add / Edit Dialog -->
    <q-dialog v-model="formDialogOpen" backdrop-filter="blur(4px)" @hide="resetForm">
      <q-card style="width: 460px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Division' : 'Add Division' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-select
            v-model="formModel.office_code"
            outlined
            dense
            emit-value
            map-options
            :disable="isEditing"
            label="Office"
            :options="officeOptions"
            :loading="officesLoading"
            :error="!!formErrors.office_code"
            :error-message="formErrors.office_code"
          />

          <q-input
            v-if="isEditing"
            :model-value="formModel.code"
            outlined
            dense
            readonly
            label="Division Code"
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

          <q-input
            v-model="formModel.abbr"
            outlined
            dense
            label="Abbreviation"
            :error="!!formErrors.abbr"
            :error-message="formErrors.abbr"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Division'"
            color="primary"
            :loading="submitting"
            :disable="!formModel.description.trim() || (!isEditing && !formModel.office_code)"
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
          <span class="text-subtitle1 text-weight-bold">Delete Division</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedDivision?.description }}</strong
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
import libraryService from '@/services/libraryService'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import { createLibraryTableFetcher } from '@/utils/createLibraryTableFetcher'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const columns = [
  { name: 'code', label: 'Code', field: 'code', align: 'left', sortable: true },
  { name: 'office_name', label: 'Office', field: 'office_name', align: 'left', sortable: true },
  {
    name: 'description',
    label: 'Description',
    field: 'description',
    align: 'left',
    sortable: true,
  },
  { name: 'abbr', label: 'Abbr', field: 'abbr', align: 'left', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allOffices = ref([])
const officesLoading = ref(false)

const officeOptions = computed(() =>
  allOffices.value.map((office) => ({
    label: `${office.office_code} - ${office.description}`,
    value: office.office_code,
  })),
)

const filters = reactive({
  office: null,
})

const officeMap = computed(
  () => new Map(allOffices.value.map((office) => [office.office_code, office])),
)

// Divisions with the office's readable name attached
const divisionRows = computed(() =>
  records.value.data.map((row) => {
    const office = officeMap.value.get(row.office_code)
    return {
      ...row,
      office_name: office?.description || office?.abbr || row.office_code,
    }
  }),
)

function mapDivision(item) {
  return {
    id: item.id,
    office_code: item.office_code,
    code: item.code,
    description: item.description,
    abbr: item.abbr ?? '',
  }
}

const PER_PAGE = 100
const OFFICES_CACHE = 'offices-cache'

async function fetchAllPages(fetcher, cacheKey, { force = false } = {}) {
  if (!force) {
    try {
      const cached = sessionStorage.getItem(cacheKey)
      if (cached) return JSON.parse(cached)
    } catch {
      // ignore bad cache
    }
  }

  const first = await fetcher({ page: 1, perPage: PER_PAGE })
  const payload = first.data
  const rows = [...(payload.data ?? payload)]
  const last = payload.meta?.last_page ?? payload.last_page ?? 1

  if (last > 1) {
    const rest = await Promise.all(
      Array.from({ length: last - 1 }, (_, i) => fetcher({ page: i + 2, perPage: PER_PAGE })),
    )
    rest.forEach((r) => rows.push(...(r.data.data ?? r.data)))
  }

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(rows))
  } catch {
    // storage full or unavailable, ignore
  }
  return rows
}

const fetchDivisionRows = createLibraryTableFetcher({
  fetchPage: (params) => libraryService.getDivisions(params),
  fetchAll: (force) =>
    fetchAllPages((params) => libraryService.getDivisions(params), 'divisions-cache', { force }),
  mapRow: mapDivision,
  filterRows: (rows, { search, office: officeFilter }) => {
    const query = search?.trim().toLowerCase()
    return rows.filter((row) => {
      const officeRecord = officeMap.value.get(row.office_code)
      return (
        (!officeFilter ||
          String(row.office_code).trim().toUpperCase() ===
            String(officeFilter).trim().toUpperCase()) &&
        (!query ||
          `${officeRecord?.description ?? ''} ${officeRecord?.abbr ?? ''} ${row.office_code} ${row.code} ${row.description} ${row.abbr}`
            .toLowerCase()
            .includes(query))
      )
    })
  },
  shouldFilter: ({ search, office, sortBy, sortByDirection }) =>
    Boolean(search?.trim() || office) || sortBy !== 'description' || sortByDirection === 'desc',
})

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
  onRowsPerPageChange,
} = usePaginatedTable(fetchDivisionRows, {
  initialPagination: { sortBy: 'description', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
  transformParams: (params) => ({ ...params, office: filters.office || undefined }),
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')

async function fetchDivisions({ refresh = false } = {}) {
  try {
    if (refresh) fetchDivisionRows.invalidate()
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

async function fetchOffices() {
  officesLoading.value = true
  try {
    const rows = await fetchAllPages((params) => libraryService.getOffices(params), OFFICES_CACHE)
    allOffices.value = rows.map((office) => ({
      id: office.id,
      office_code: office.office_code,
      description: office.description,
      abbr: office.abbr ?? '',
    }))
  } catch (err) {
    console.error('Failed to load offices; the table will show office codes instead.', err)
  } finally {
    officesLoading.value = false
  }
}

function resetFilters() {
  filters.office = null
  searchQuery.value = ''
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  office_code: null,
  code: '',
  description: '',
  abbr: '',
})
const formErrors = reactive({ office_code: '', description: '', abbr: '' })

function resetForm() {
  formModel.id = null
  formModel.office_code = null
  formModel.code = ''
  formModel.description = ''
  formModel.abbr = ''
  formErrors.office_code = ''
  formErrors.description = ''
  formErrors.abbr = ''
}

function openCreateDialog() {
  resetForm()
  isEditing.value = false
  if (allOffices.value.length === 0) fetchOffices()
  formDialogOpen.value = true
}

function openEditDialog(row) {
  resetForm()
  isEditing.value = true
  formModel.id = row.id
  formModel.office_code = row.office_code
  formModel.code = row.code
  formModel.description = row.description
  formModel.abbr = row.abbr ?? ''
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.office_code = ''
  formErrors.description = ''
  formErrors.abbr = ''

  if (!isEditing.value && !formModel.office_code) {
    formErrors.office_code = 'Office is required.'
    return
  }
  if (!formModel.description.trim()) {
    formErrors.description = 'Description is required.'
    return
  }

  submitting.value = true
  try {
    const payload = {
      office_code: formModel.office_code,
      description: formModel.description.trim(),
      abbr: formModel.abbr.trim(),
    }

    if (isEditing.value) {
      await libraryService.updateDivision(formModel.id, payload)
      notify('positive', 'Division updated.', 'check_circle')
    } else {
      await libraryService.createDivision(payload)
      notify('positive', 'Division added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchDivisions({ refresh: true })
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save division.'
    const serverErrors = err.response?.data?.errors || {}
    formErrors.office_code = serverErrors.office_code?.[0] || ''
    formErrors.description = serverErrors.description?.[0] || ''
    formErrors.abbr = serverErrors.abbr?.[0] || ''
    if (!formErrors.office_code && !formErrors.description && !formErrors.abbr) {
      notify('negative', message, 'error')
    }
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedDivision = ref(null)

function openDeleteDialog(row) {
  selectedDivision.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedDivision.value) return
  deleting.value = true
  try {
    await libraryService.deleteDivision(selectedDivision.value.id)
    notify('info', 'Division deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchDivisions({ refresh: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete division.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchOffices()
  fetchDivisions()
})

watch(
  () => filters.office,
  () => {
    tablePagination.value.page = 1
    fetchRecords()
  },
)

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)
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
