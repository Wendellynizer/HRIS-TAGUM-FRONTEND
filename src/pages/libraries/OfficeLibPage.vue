<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">List of Offices</div>
        <div class="text-caption text-grey-7">
          Manage office codes, abbreviations, and active status
        </div>
      </div>

      <q-btn
        unelevated
        color="primary"
        icon="add"
        label="Add Office"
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
              placeholder="Search code, description, or abbr..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="filteredOffices"
          :columns="columns"
          row-key="id"
          v-model:pagination="tablePagination"
          :loading="loading"
          binary-state-sort
          class="pds-table"
          :no-data-label="loadError || 'No offices found'"
        >
          <!-- Code Slot -->
          <template #body-cell-office_code="props">
            <q-td :props="props">
              <div class="control-badge">
                <span class="text-dark font-mono">{{ props.value }}</span>
              </div>
            </q-td>
          </template>

          <!-- Active Slot -->
          <template #body-cell-active="props">
            <q-td :props="props">
              <q-badge
                :color="props.value ? 'positive' : 'grey-7'"
                :label="props.value ? 'Active' : 'Inactive'"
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
                <q-tooltip>Edit Office</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="openDeleteDialog(props.row)"
              >
                <q-tooltip>Delete Office</q-tooltip>
              </q-btn>
            </q-td>
          </template>

          <!-- Custom Pagination Slot -->
          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  v-model="tablePagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="handleRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ pageFrom }}-{{ pageTo }} of {{ filteredOffices.length }}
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
            {{ isEditing ? 'Edit Office' : 'Add Office' }}
          </span>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-sm">
          <q-input
            v-if="isEditing"
            :model-value="formModel.office_code"
            outlined
            dense
            readonly
            label="Office Code"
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

          <q-input
            v-model="formModel.ncode"
            outlined
            dense
            label="N-Code"
            :error="!!formErrors.ncode"
            :error-message="formErrors.ncode"
          />

          <div class="row items-center justify-between">
            <span class="text-body2 text-grey-8">Active</span>
            <q-toggle v-model="formModel.active" color="positive" />
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            :label="isEditing ? 'Save Changes' : 'Add Office'"
            color="primary"
            :loading="submitting"
            :disable="!formModel.description.trim()"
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
          <span class="text-subtitle1 text-weight-bold">Delete Office</span>
        </q-card-section>
        <q-card-section class="q-pt-none text-body2 text-grey-8">
          Are you sure you want to delete
          <strong>{{ selectedOffice?.description }}</strong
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
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import libraryService from '@/services/libraryService'
import { fetchAllPages } from '@/utils/fetchAllPages'

const $q = useQuasar()
const router = useRouter()
const authStore = useAuthStore()

const columns = [
  { name: 'office_code', label: 'Office Code', field: 'office_code', align: 'left', sortable: true },
  {
    name: 'description',
    label: 'Description',
    field: 'description',
    align: 'left',
    sortable: true,
  },
  { name: 'abbr', label: 'Abbr', field: 'abbr', align: 'left', sortable: true },
  { name: 'ncode', label: 'N-Code', field: 'ncode', align: 'left', sortable: true },
  { name: 'active', label: 'Status', field: 'active', align: 'left', sortable: true },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' },
]

const allOffices = ref([])
const loading = ref(false)
const loadError = ref('')
const searchQuery = ref('')

const tablePagination = ref({
  sortBy: 'description',
  descending: false,
  page: 1,
  rowsPerPage: 10,
})

function mapOffice(item) {
  return {
    id: item.id,
    office_code: item.office_code,
    description: item.description,
    abbr: item.abbr ?? '',
    ncode: item.ncode ?? '',
    active: !!item.active,
  }
}

const filteredOffices = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const rows = !query
    ? allOffices.value
    : allOffices.value.filter((row) =>
        `${row.office_code} ${row.description} ${row.abbr} ${row.ncode}`
          .toLowerCase()
          .includes(query),
      )

  const { sortBy, descending } = tablePagination.value
  if (!sortBy) return rows

  const sorted = [...rows].sort((a, b) => {
    const left = String(a[sortBy] ?? '').toLowerCase()
    const right = String(b[sortBy] ?? '').toLowerCase()
    return left.localeCompare(right)
  })

  return descending ? sorted.reverse() : sorted
})

const lastPage = computed(() =>
  Math.max(1, Math.ceil(filteredOffices.value.length / tablePagination.value.rowsPerPage)),
)

const pageFrom = computed(() => {
  if (filteredOffices.value.length === 0) return 0
  return (tablePagination.value.page - 1) * tablePagination.value.rowsPerPage + 1
})

const pageTo = computed(() =>
  Math.min(
    tablePagination.value.page * tablePagination.value.rowsPerPage,
    filteredOffices.value.length,
  ),
)

async function fetchOffices({ force = false } = {}) {
  loading.value = true
  loadError.value = ''
  try {
    const rows = await fetchAllPages(
      (params) => libraryService.getOffices(params),
      'offices-cache',
      { force },
    )
    allOffices.value = rows.map(mapOffice)
  } catch (err) {
    loadError.value = err.response?.data?.message || 'Failed to load offices.'
  } finally {
    loading.value = false
  }
}

function handleRowsPerPageChange() {
  tablePagination.value.page = 1
}

// Add / Edit dialog
const formDialogOpen = ref(false)
const isEditing = ref(false)
const submitting = ref(false)
const formModel = reactive({
  id: null,
  office_code: '',
  description: '',
  abbr: '',
  ncode: '',
  active: true,
})
const formErrors = reactive({ description: '', abbr: '', ncode: '' })

function resetForm() {
  formModel.id = null
  formModel.office_code = ''
  formModel.description = ''
  formModel.abbr = ''
  formModel.ncode = ''
  formModel.active = true
  formErrors.description = ''
  formErrors.abbr = ''
  formErrors.ncode = ''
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
  formModel.office_code = row.office_code
  formModel.description = row.description
  formModel.abbr = row.abbr ?? ''
  formModel.ncode = row.ncode ?? ''
  formModel.active = row.active
  formDialogOpen.value = true
}

function notify(type, message, icon) {
  $q.notify({ type, icon, message, position: 'top', timeout: 2500 })
}

async function submitForm() {
  formErrors.description = ''
  if (!formModel.description.trim()) {
    formErrors.description = 'Description is required.'
    return
  }

  submitting.value = true
  try {
    const payload = {
      description: formModel.description.trim(),
      abbr: formModel.abbr.trim(),
      ncode: formModel.ncode.trim() || null,
      active: formModel.active,
    }

    if (isEditing.value) {
      await libraryService.updateOffice(formModel.id, payload)
      notify('positive', 'Office updated.', 'check_circle')
    } else {
      await libraryService.createOffice(payload)
      notify('positive', 'Office added.', 'check_circle')
    }
    formDialogOpen.value = false
    await fetchOffices({ force: true })
  } catch (err) {
    const message = err.response?.data?.message || 'Failed to save office.'
    const serverErrors = err.response?.data?.errors || {}
    formErrors.description = serverErrors.description?.[0] || ''
    formErrors.abbr = serverErrors.abbr?.[0] || ''
    formErrors.ncode = serverErrors.ncode?.[0] || ''
    if (!formErrors.description && !formErrors.abbr && !formErrors.ncode) {
      notify('negative', message, 'error')
    }
  } finally {
    submitting.value = false
  }
}

// Delete dialog
const deleteDialogOpen = ref(false)
const deleting = ref(false)
const selectedOffice = ref(null)

function openDeleteDialog(row) {
  selectedOffice.value = row
  deleteDialogOpen.value = true
}

async function confirmDelete() {
  if (!selectedOffice.value) return
  deleting.value = true
  try {
    await libraryService.deleteOffice(selectedOffice.value.id)
    notify('info', 'Office deleted.', 'delete')
    deleteDialogOpen.value = false
    await fetchOffices({ force: true })
  } catch (err) {
    notify('negative', err.response?.data?.message || 'Failed to delete office.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  fetchOffices()
})

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) router.push('/login')
  },
)

let searchTimeout = null
watch(searchQuery, () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    tablePagination.value.page = 1
  }, 400)
})

watch(filteredOffices, () => {
  if (tablePagination.value.page > lastPage.value) {
    tablePagination.value.page = lastPage.value
  }
})

onBeforeUnmount(() => {
  clearTimeout(searchTimeout)
})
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