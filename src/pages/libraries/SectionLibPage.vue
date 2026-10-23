<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Sections</div>
        <div class="text-caption text-grey-7">Manage sections under each office and division</div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Section"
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
              placeholder="Search office, division, code, description, or abbr..."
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
                :options="officeFilterOptions"
              />
            </div>
            <div class="col-12 col-sm-3 col-md-3">
              <q-select
                v-model="filters.division"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Division"
                :options="divisionFilterOptions"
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
          :rows="sectionRows"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading || !lookupsReady"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No sections found'"
          @request="onRequest"
        >
          <!-- Office Slot -->
          <template #body-cell-office_name="props">
            <q-td :props="props">
              <span v-if="props.row.office_found" class="text-dark">
                {{ props.value }}
              </span>
              <span v-else class="text-grey-6 font-mono" :title="officeMissingTooltip">
                {{ props.value }}
              </span>
            </q-td>
          </template>

          <!-- Division Slot -->
          <template #body-cell-division_name="props">
            <q-td :props="props">
              <span v-if="props.row.division_found" class="text-dark">
                {{ props.value }}
              </span>
              <span v-else class="text-grey-6 font-mono" :title="divisionMissingTooltip">
                {{ props.value }}
              </span>
            </q-td>
          </template>

          <!-- Code Slot -->
          <template #body-cell-section_code="props">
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
                <q-tooltip>Edit Section</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Section</q-tooltip>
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
      <q-card style="width: 500px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon :name="isEditing ? 'edit' : 'add_circle'" color="primary" size="22px" />
          <span class="text-subtitle1 text-weight-bold">
            {{ isEditing ? 'Edit Section' : 'Add Section' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-select
            v-model="formModel.office_code"
            outlined
            dense
            use-input
            hide-selected
            fill-input
            clearable
            input-debounce="0"
            emit-value
            map-options
            :disable="isEditing"
            label="Office"
            :options="filteredOfficeOptions"
            :loading="officesLoading"
            :error="!!formErrors.office_code"
            :error-message="formErrors.office_code"
            @filter="filterOffices"
            @update:model-value="onOfficeChange"
          >
            <template #no-option>
              <q-item>
                <q-item-section class="text-grey">No matching office</q-item-section>
              </q-item>
            </template>
          </q-select>

          <q-select
            v-model="formModel.division_code"
            outlined
            dense
            use-input
            hide-selected
            fill-input
            clearable
            input-debounce="0"
            emit-value
            map-options
            :disable="isEditing || !formModel.office_code"
            label="Division"
            :options="filteredDivisionOptions"
            :loading="divisionsLoading"
            :error="!!formErrors.division_code"
            :error-message="formErrors.division_code"
            @filter="filterDivisions"
          >
            <template #no-option>
              <q-item>
                <q-item-section class="text-grey">
                  {{ formModel.office_code ? 'No matching division' : 'Select an office first' }}
                </q-item-section>
              </q-item>
            </template>
          </q-select>

          <q-input
            v-if="isEditing"
            :model-value="formModel.section_code"
            outlined
            dense
            readonly
            label="Section Code"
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
            :label="isEditing ? 'Save Changes' : 'Add Section'"
            color="primary"
            :loading="submitting"
            :disable="
              !formModel.description.trim() ||
              (!isEditing && (!formModel.office_code || !formModel.division_code))
            "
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
          <span class="text-subtitle1 text-weight-bold">Delete Section</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedSection?.description }}</strong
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
  {
    name: 'section_code',
    label: 'Section Code',
    field: 'section_code',
    align: 'left',
    sortable: true,
  },
  { name: 'office_name', label: 'Office', field: 'office_name', align: 'left', sortable: true },
  {
    name: 'division_name',
    label: 'Division',
    field: 'division_name',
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
  { name: 'abbr', label: 'Abbr', field: 'abbr', align: 'left', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allOffices = ref([])
const allDivisions = ref([])
const officesLoading = ref(false)
const divisionsLoading = ref(false)
const lookupsReady = ref(false)

const officeOptions = computed(() =>
  allOffices.value.map((office) => ({
    label: `${office.office_code} - ${office.description}`,
    value: office.office_code,
  })),
)

const divisionOptionsForOffice = computed(() =>
  allDivisions.value
    .filter((division) => division.office_code === formModel.office_code)
    .map((division) => ({
      label: `${division.code} - ${division.description}`,
      value: division.code,
    })),
)

const filters = reactive({
  office: null,
  division: null,
})

const officeFilterOptions = computed(() => officeOptions.value)
const divisionFilterOptions = computed(() =>
  allDivisions.value
    .filter((division) => !filters.office || division.office_code === filters.office)
    .map((division) => ({
      label: `${division.code} - ${division.description}`,
      value: `${normalizeKey(division.office_code)}|${normalizeKey(division.code)}`,
    })),
)

function resetFilters() {
  filters.office = null
  filters.division = null
  searchQuery.value = ''
}

const officeNeedle = ref('')
const divisionNeedle = ref('')

const filteredOfficeOptions = computed(() => {
  const needle = officeNeedle.value.trim().toLowerCase()
  if (!needle) return officeOptions.value
  return officeOptions.value.filter((o) => o.label.toLowerCase().includes(needle))
})

const filteredDivisionOptions = computed(() => {
  const needle = divisionNeedle.value.trim().toLowerCase()
  if (!needle) return divisionOptionsForOffice.value
  return divisionOptionsForOffice.value.filter((d) => d.label.toLowerCase().includes(needle))
})

function filterOffices(val, update) {
  update(() => {
    officeNeedle.value = val
  })
}

function filterDivisions(val, update) {
  update(() => {
    divisionNeedle.value = val
  })
}

function mapSection(item) {
  return {
    id: item.id,
    office_code: item.office_code,
    division_code: item.division_code,
    section_code: item.section_code,
    description: item.description,
    abbr: item.abbr ?? '',
  }
}

const PER_PAGE = 100
const CACHE_KEY = 'sections-cache'

// Legacy PMIS codes are inconsistently padded/cased, so match on a
// normalized key instead of the raw value.
const normalizeKey = (value) =>
  String(value ?? '')
    .trim()
    .toUpperCase()

const officeNameByCode = computed(
  () => new Map(allOffices.value.map((o) => [normalizeKey(o.office_code), o.description])),
)

// Key on office + division, since division codes repeat across offices
const divisionNameByKey = computed(
  () =>
    new Map(
      allDivisions.value.map((d) => [
        `${normalizeKey(d.office_code)}|${normalizeKey(d.code)}`,
        d.description,
      ]),
    ),
)

const officeMissingTooltip =
  'No matching office in the library — showing the code. Add the office record to resolve this.'
const divisionMissingTooltip =
  'No matching division under this office — showing the code. Add the division record to resolve this.'

const sectionRows = computed(() =>
  records.value.data.map((row) => {
    const officeName = officeNameByCode.value.get(normalizeKey(row.office_code))
    const divisionName = divisionNameByKey.value.get(
      `${normalizeKey(row.office_code)}|${normalizeKey(row.division_code)}`,
    )
    return {
      ...row,
      office_name: officeName ?? row.office_code,
      division_name: divisionName ?? row.division_code,
      office_found: !!officeName,
      division_found: !!divisionName,
    }
  }),
)

const fetchSectionRows = createLibraryTableFetcher({
  fetchPage: (params) => libraryService.getSections(params),
  fetchAll: (force) =>
    fetchAllPages((params) => libraryService.getSections(params), CACHE_KEY, { force }),
  mapRow: mapSection,
  filterRows: (rows, { search, office, division }) => {
    const query = search?.trim().toLowerCase()
    return rows.filter((row) => {
      const officeName = officeNameByCode.value.get(normalizeKey(row.office_code))
      const divisionName = divisionNameByKey.value.get(
        `${normalizeKey(row.office_code)}|${normalizeKey(row.division_code)}`,
      )
      const divisionKey = `${normalizeKey(row.office_code)}|${normalizeKey(row.division_code)}`
      return (
        (!office || normalizeKey(row.office_code) === normalizeKey(office)) &&
        (!division || divisionKey === division) &&
        (!query ||
          `${row.office_code} ${officeName ?? ''} ${row.division_code} ${divisionName ?? ''} ${row.section_code} ${row.description} ${row.abbr}`
            .toLowerCase()
            .includes(query))
      )
    })
  },
  shouldFilter: ({ search, office, division, sortBy, sortByDirection }) =>
    Boolean(search?.trim() || office || division) ||
    sortBy !== 'description' ||
    sortByDirection === 'desc',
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
} = usePaginatedTable(fetchSectionRows, {
  initialPagination: { sortBy: 'description', descending: false, page: 1, rowsPerPage: 10 },
  immediate: false,
  transformParams: (params) => ({
    ...params,
    office: filters.office || undefined,
    division: filters.division || undefined,
  }),
})
const loadError = computed(() => error.value?.response?.data?.message || error.value?.message || '')

// The backend's PaginationRequest reads `perPage` (camelCase) and caps it at
// 100. Sending `per_page` is silently ignored, so every page would come back
// with only 5 rows — 70+ requests just to resolve office/division names.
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

async function fetchSections({ refresh = false } = {}) {
  try {
    if (refresh) fetchSectionRows.invalidate()
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

async function fetchOffices() {
  officesLoading.value = true
  try {
    const rows = await fetchAllPages((params) => libraryService.getOffices(params), 'offices-cache')
    allOffices.value = rows.map((office) => ({
      id: office.id,
      office_code: office.office_code,
      description: office.description,
      abbr: office.abbr ?? '',
    }))
  } catch (err) {
    // Names are a convenience here; the table degrades to codes without them.
    console.error('Failed to load offices; the table will show office codes instead.', err)
  } finally {
    officesLoading.value = false
  }
}

async function fetchDivisions() {
  divisionsLoading.value = true
  try {
    const rows = await fetchAllPages(
      (params) => libraryService.getDivisions(params),
      'divisions-cache',
    )
    allDivisions.value = rows.map((division) => ({
      id: division.id,
      office_code: division.office_code,
      code: division.code,
      description: division.description,
    }))
  } catch (err) {
    console.error('Failed to load divisions; the table will show division codes instead.', err)
  } finally {
    divisionsLoading.value = false
  }
}

// ---- Add / Edit dialog ----
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  office_code: null,
  division_code: null,
  section_code: '',
  description: '',
  abbr: '',
})
const formErrors = reactive({ office_code: '', division_code: '', description: '', abbr: '' })

function resetForm() {
  formModel.id = null
  formModel.office_code = null
  formModel.division_code = null
  formModel.section_code = ''
  formModel.description = ''
  formModel.abbr = ''
  formErrors.office_code = ''
  formErrors.division_code = ''
  formErrors.description = ''
  formErrors.abbr = ''
  officeNeedle.value = ''
  divisionNeedle.value = ''
}

function onOfficeChange() {
  formModel.division_code = null
  divisionNeedle.value = ''
}

function openCreateDialog() {
  resetForm()
  isEditing.value = false
  if (allOffices.value.length === 0) fetchOffices()
  if (allDivisions.value.length === 0) fetchDivisions()
  formDialogOpen.value = true
}

function openEditDialog(row) {
  resetForm()
  isEditing.value = true
  formModel.id = row.id
  formModel.office_code = row.office_code
  formModel.division_code = row.division_code
  formModel.section_code = row.section_code
  formModel.description = row.description
  formModel.abbr = row.abbr ?? ''
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.office_code = ''
  formErrors.division_code = ''
  formErrors.description = ''
  formErrors.abbr = ''

  if (!isEditing.value && !formModel.office_code) {
    formErrors.office_code = 'Office is required.'
    return
  }
  if (!isEditing.value && !formModel.division_code) {
    formErrors.division_code = 'Division is required.'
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
      division_code: formModel.division_code,
      description: formModel.description.trim(),
      abbr: formModel.abbr.trim(),
    }

    if (isEditing.value) {
      await libraryService.updateSection(formModel.id, payload)
      notify('positive', 'Section updated.', 'check_circle')
    } else {
      await libraryService.createSection(payload)
      notify('positive', 'Section added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchSections({ refresh: true })
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save section.'
    const serverErrors = err.response?.data?.errors || {}
    formErrors.office_code = serverErrors.office_code?.[0] || ''
    formErrors.division_code = serverErrors.division_code?.[0] || ''
    formErrors.description = serverErrors.description?.[0] || ''
    formErrors.abbr = serverErrors.abbr?.[0] || ''
    if (
      !formErrors.office_code &&
      !formErrors.division_code &&
      !formErrors.description &&
      !formErrors.abbr
    ) {
      notify('negative', message, 'error')
    }
  } finally {
    submitting.value = false
  }
}

// ---- Delete dialog ----
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedSection = ref(null)

function openDeleteDialog(row) {
  selectedSection.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedSection.value) return
  deleting.value = true
  try {
    await libraryService.deleteSection(selectedSection.value.id)
    notify('info', 'Section deleted.', 'delete')
  } catch (err) {
    if (err.response?.status === 404) {
      notify('info', 'Section was already deleted.', 'info')
    } else {
      notify('negative', err.response?.data?.message || 'Failed to delete section.', 'error')
      deleting.value = false
      return
    }
  }
  deleteDialogOpen.value = false
  await fetchSections({ refresh: true })
  deleting.value = false
}

onMounted(async () => {
  // Office/division names come from separate endpoints, so hold the table in its
  // loading state until the lookups resolve — otherwise it renders raw codes.
  try {
    await Promise.all([fetchSections(), fetchOffices(), fetchDivisions()])
  } finally {
    lookupsReady.value = true
  }
})

watch(
  () => [filters.office, filters.division],
  () => {
    if (
      filters.division &&
      !divisionFilterOptions.value.some((option) => option.value === filters.division)
    ) {
      filters.division = null
    }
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
