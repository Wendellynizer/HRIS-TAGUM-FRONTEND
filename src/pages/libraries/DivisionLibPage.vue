<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">List of Divisions</div>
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
                :loading="officesLoading"
                @popup-show="ensureOfficesLoaded"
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
          :rows-per-page-options="[5, 10, 25, 50]"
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
import {
  clearLibraryCache,
  extractEmbeddedOffice,
  fetchAllLibraryPages,
  invalidateStaleCacheIfUpgraded,
  mergeLookupRecords,
  normalizeLookupKey,
  normalizeOffice,
  readLibraryCache,
} from '@/utils/libraryLookups'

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
const hasTopLevelOffices = ref(false)
const allPagesLoaded = ref(false)

function applyOfficesPayload(payload, rows) {
  if (Array.isArray(payload?.offices) && payload.offices.length > 0) {
    hasTopLevelOffices.value = true
    allOffices.value = mergeLookupRecords(
      allOffices.value,
      payload.offices.map((o) => normalizeOffice(o)),
      (o) => normalizeLookupKey(o.office_code),
      { replace: true },
    )
    return
  }
  const list = rows ?? (Array.isArray(payload) ? payload : (payload?.data ?? []))
  allOffices.value = mergeLookupRecords(allOffices.value, list.map(extractEmbeddedOffice), (o) =>
    normalizeLookupKey(o.office_code),
  )
}

const officeOptions = computed(() =>
  allOffices.value.map((office) => ({
    label: office.description
      ? `${office.office_code} - ${office.description}`
      : office.office_code,
    value: office.office_code,
  })),
)

const filters = reactive({
  office: null,
})

const officeMap = computed(
  () => new Map(allOffices.value.map((office) => [normalizeLookupKey(office.office_code), office])),
)

// Divisions with the office's readable name attached
const divisionRows = computed(() =>
  records.value.data.map((row) => {
    const office =
      row.office?.description || row.office?.abbr
        ? row.office
        : (officeMap.value.get(normalizeLookupKey(row.office_code)) ?? row.office)
    return {
      ...row,
      office_name: office?.description || office?.abbr || row.office_name || row.office_code,
    }
  }),
)

function mapDivision(item) {
  const office = extractEmbeddedOffice(item)
  return {
    id: item.id,
    office_code: item.office_code,
    code: item.code,
    description: item.description,
    abbr: item.abbr ?? '',
    office,
    office_name: office?.description || office?.abbr || item.office_code,
  }
}

const DIVISIONS_CACHE = 'divisions-cache'

const hasEmbeddedOffice = (row) =>
  Boolean(row?.office || row?.office_name || row?.office_description)

function fetchAllDivisions(force = false) {
  return fetchAllLibraryPages((params) => libraryService.getDivisions(params), DIVISIONS_CACHE, {
    force,
    onFirstPayload: (payload) => applyOfficesPayload(payload),
  })
}

const fetchDivisionRows = createLibraryTableFetcher({
  fetchPage: async (params) => {
    const response = await libraryService.getDivisions(params)
    invalidateStaleCacheIfUpgraded(DIVISIONS_CACHE, response.data, hasEmbeddedOffice)
    applyOfficesPayload(response.data)
    return response
  },
  fetchAll: async (force) => {
    const rows = await fetchAllDivisions(force)
    allPagesLoaded.value = true
    if (!hasTopLevelOffices.value) {
      applyOfficesPayload(null, rows)
    }
    return rows
  },
  mapRow: mapDivision,
  filterRows: (rows, { search, office: officeFilter }) => {
    const query = search?.trim().toLowerCase()
    return rows.filter((row) => {
      const officeRecord = row.office ?? officeMap.value.get(normalizeLookupKey(row.office_code))
      return (
        (!officeFilter ||
          normalizeLookupKey(row.office_code) === normalizeLookupKey(officeFilter)) &&
        (!query ||
          `${officeRecord?.description ?? ''} ${officeRecord?.abbr ?? ''} ${row.office_code} ${row.code} ${row.description} ${row.abbr}`
            .toLowerCase()
            .includes(query))
      )
    })
  },
  shouldFilter: ({ search, office, sort_by, sort_direction }) =>
    Boolean(search?.trim() || office) || sort_by !== 'description' || sort_direction === 'desc',
})

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
} = usePaginatedTable(fetchDivisionRows, {
  initialPagination: { sortBy: 'description', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
  transformParams: (params) => ({ ...params, office: filters.office || undefined }),
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')

async function fetchDivisions({ refresh = false } = {}) {
  try {
    if (refresh) {
      allPagesLoaded.value = false
      fetchDivisionRows.invalidate()
      clearLibraryCache(DIVISIONS_CACHE)
    }
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

async function ensureOfficesLoaded({ force = false } = {}) {
  if (!force && (allPagesLoaded.value || hasTopLevelOffices.value)) return
  officesLoading.value = true
  try {
    const rows = await fetchAllDivisions(force)
    allPagesLoaded.value = true
    if (!hasTopLevelOffices.value) {
      applyOfficesPayload(null, rows)
    }
  } catch (err) {
    console.error('Failed to load offices from divisions; using office codes instead.', err)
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
  ensureOfficesLoaded()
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
  const cached = readLibraryCache(DIVISIONS_CACHE)
  if (cached) {
    applyOfficesPayload(null, cached)
    allPagesLoaded.value = true
  }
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
  font-weight: 500;
  color: #64748b;
  font-size: 13px;
  background: #f8fafc;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.pds-table tbody tr:hover) {
  background: #eaeff6 !important;
}
</style>
