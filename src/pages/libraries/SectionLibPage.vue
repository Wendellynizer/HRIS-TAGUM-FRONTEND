<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h6 text-weight-semibold text-dark">List of Sections</div>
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
                :loading="officesLoading"
                @popup-show="ensureLookupsLoaded"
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
                :loading="divisionsLoading"
                @popup-show="ensureLookupsLoaded"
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
          :rows-per-page-options="[5, 10, 25, 50]"
          :loading="loading"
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
import {
  clearLibraryCache,
  extractEmbeddedDivision,
  extractEmbeddedOffice,
  fetchAllLibraryPages,
  invalidateStaleCacheIfUpgraded,
  mergeLookupRecords,
  normalizeDivision,
  normalizeLookupKey,
  normalizeOffice,
  readLibraryCache,
} from '@/utils/libraryLookups'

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
const hasTopLevelOffices = ref(false)
const hasTopLevelDivisions = ref(false)
const allPagesLoaded = ref(false)

const divisionKey = (officeCode, divisionCode) =>
  `${normalizeLookupKey(officeCode)}|${normalizeLookupKey(divisionCode)}`

function applyLookupsPayload(payload, rows) {
  const list = rows ?? (Array.isArray(payload) ? payload : (payload?.data ?? []))

  if (Array.isArray(payload?.offices) && payload.offices.length > 0) {
    hasTopLevelOffices.value = true
    allOffices.value = mergeLookupRecords(
      allOffices.value,
      payload.offices.map((o) => normalizeOffice(o)),
      (o) => normalizeLookupKey(o.office_code),
      { replace: true },
    )
  } else if (!hasTopLevelOffices.value) {
    allOffices.value = mergeLookupRecords(allOffices.value, list.map(extractEmbeddedOffice), (o) =>
      normalizeLookupKey(o.office_code),
    )
  }

  if (Array.isArray(payload?.divisions) && payload.divisions.length > 0) {
    hasTopLevelDivisions.value = true
    allDivisions.value = mergeLookupRecords(
      allDivisions.value,
      payload.divisions.map((d) => normalizeDivision(d)),
      (d) => divisionKey(d.office_code, d.code),
      { replace: true },
    )
  } else if (!hasTopLevelDivisions.value) {
    allDivisions.value = mergeLookupRecords(
      allDivisions.value,
      list.map(extractEmbeddedDivision),
      (d) => divisionKey(d.office_code, d.code),
    )
  }
}

const officeOptions = computed(() =>
  allOffices.value.map((office) => ({
    label: office.description
      ? `${office.office_code} - ${office.description}`
      : office.office_code,
    value: office.office_code,
  })),
)

const divisionOptionsForOffice = computed(() =>
  allDivisions.value
    .filter(
      (division) =>
        normalizeLookupKey(division.office_code) === normalizeLookupKey(formModel.office_code),
    )
    .map((division) => ({
      label: division.description ? `${division.code} - ${division.description}` : division.code,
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
    .filter(
      (division) =>
        !filters.office ||
        normalizeLookupKey(division.office_code) === normalizeLookupKey(filters.office),
    )
    .map((division) => ({
      label: division.description ? `${division.code} - ${division.description}` : division.code,
      value: divisionKey(division.office_code, division.code),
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
  const office = extractEmbeddedOffice(item)
  const division = extractEmbeddedDivision(item)
  return {
    id: item.id,
    office_code: item.office_code,
    division_code: item.division_code,
    section_code: item.section_code,
    description: item.description,
    abbr: item.abbr ?? '',
    office,
    division,
  }
}

const CACHE_KEY = 'sections-cache'

const officeNameByCode = computed(
  () =>
    new Map(
      allOffices.value.map((o) => [normalizeLookupKey(o.office_code), o.description || o.abbr]),
    ),
)

// Key on office + division, since division codes repeat across offices
const divisionNameByKey = computed(
  () =>
    new Map(
      allDivisions.value.map((d) => [divisionKey(d.office_code, d.code), d.description || d.abbr]),
    ),
)

const officeMissingTooltip =
  'No matching office in the library — showing the code. Add the office record to resolve this.'
const divisionMissingTooltip =
  'No matching division under this office — showing the code. Add the division record to resolve this.'

function resolveOfficeName(row) {
  return (
    row.office?.description ||
    row.office?.abbr ||
    officeNameByCode.value.get(normalizeLookupKey(row.office_code)) ||
    ''
  )
}

function resolveDivisionName(row) {
  return (
    row.division?.description ||
    row.division?.abbr ||
    divisionNameByKey.value.get(divisionKey(row.office_code, row.division_code)) ||
    ''
  )
}

const sectionRows = computed(() =>
  records.value.data.map((row) => {
    const officeName = resolveOfficeName(row)
    const divisionName = resolveDivisionName(row)
    return {
      ...row,
      office_name: officeName || row.office_code,
      division_name: divisionName || row.division_code,
      office_found: !!officeName,
      division_found: !!divisionName,
    }
  }),
)

const hasEmbeddedSectionLookups = (row) =>
  Boolean(
    row?.office ||
    row?.office_name ||
    row?.office_description ||
    row?.division ||
    row?.division_name ||
    row?.division_description,
  )

function fetchAllSections(force = false) {
  return fetchAllLibraryPages((params) => libraryService.getSections(params), CACHE_KEY, {
    force,
    onFirstPayload: (payload) => applyLookupsPayload(payload),
  })
}

const fetchSectionRows = createLibraryTableFetcher({
  fetchPage: async (params) => {
    const response = await libraryService.getSections(params)
    invalidateStaleCacheIfUpgraded(CACHE_KEY, response.data, hasEmbeddedSectionLookups)
    applyLookupsPayload(response.data)
    return response
  },
  fetchAll: async (force) => {
    const rows = await fetchAllSections(force)
    allPagesLoaded.value = true
    if (!hasTopLevelOffices.value || !hasTopLevelDivisions.value) {
      applyLookupsPayload(null, rows)
    }
    return rows
  },
  mapRow: mapSection,
  filterRows: (rows, { search, office, division }) => {
    const query = search?.trim().toLowerCase()
    return rows.filter((row) => {
      const officeName = resolveOfficeName(row)
      const divisionName = resolveDivisionName(row)
      const rowDivisionKey = divisionKey(row.office_code, row.division_code)
      return (
        (!office || normalizeLookupKey(row.office_code) === normalizeLookupKey(office)) &&
        (!division || rowDivisionKey === division) &&
        (!query ||
          `${row.office_code} ${officeName} ${row.division_code} ${divisionName} ${row.section_code} ${row.description} ${row.abbr}`
            .toLowerCase()
            .includes(query))
      )
    })
  },
  shouldFilter: ({ search, office, division, sort_by, sort_direction }) =>
    Boolean(search?.trim() || office || division) ||
    sort_by !== 'description' ||
    sort_direction === 'desc',
})

const {
  records,
  pagination: tablePagination,
  loading,
  error,
  searchQuery,
  fetchRecords,
  onRequest,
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

async function fetchSections({ refresh = false } = {}) {
  try {
    if (refresh) {
      allPagesLoaded.value = false
      fetchSectionRows.invalidate()
      clearLibraryCache(CACHE_KEY)
    }
    await fetchRecords()
  } catch {
    // The composable exposes the request error to the page.
  }
}

async function ensureLookupsLoaded({ force = false } = {}) {
  if (
    !force &&
    (allPagesLoaded.value || (hasTopLevelOffices.value && hasTopLevelDivisions.value))
  ) {
    return
  }
  officesLoading.value = true
  divisionsLoading.value = true
  try {
    const rows = await fetchAllSections(force)
    allPagesLoaded.value = true
    if (!hasTopLevelOffices.value || !hasTopLevelDivisions.value) {
      applyLookupsPayload(null, rows)
    }
  } catch (err) {
    console.error('Failed to load office/division lookups from sections.', err)
  } finally {
    officesLoading.value = false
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
  ensureLookupsLoaded()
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

onMounted(() => {
  const cached = readLibraryCache(CACHE_KEY)
  if (cached) {
    applyLookupsPayload(null, cached)
    allPagesLoaded.value = true
  }
  fetchSections()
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
