<template>
  <div class="q-pa-md pds-page">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Personal Data Sheet Records</div>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          push
          unelevated
          color="primary"
          icon="add"
          label="New Record"
          class="create-btn"
          size="sm"
          @click="openCreateDialog"
        />
      </div>
    </div>

    <!-- Table Card -->
    <q-card class="card">
      <!-- Toolbar / Searchbar -->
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
        </div>
      </q-card-section>

      <q-card-section class="q-pt-md">
        <!-- Data Table -->
        <q-table
          flat
          :rows="records.data || []"
          :columns="PDS_LIST_COLUMNS"
          row-key="id"
          v-model:pagination="pagination"
          :loading="loading"
          @request="onRequest"
          class="pds-table"
          no-data-label="No PDS records found"
        >
          <!-- Control No. Slot -->
          <template #body-cell-control_no="props">
            <q-td :props="props">
              <div class="control-badge">
                <q-icon name="tag" size="14px" class="q-mr-xs text-primary" />
                <span class="text-weight-bold text-dark font-mono">{{ props.row.control_no }}</span>
              </div>
            </q-td>
          </template>

          <!-- Name Slot -->
          <template #body-cell-name="props">
            <q-td :props="props">
              <div class="row items-center q-gutter-x-xs no-wrap">
                <q-avatar
                  size="34px"
                  class="employee-avatar q-mr-sm flex items-center justify-center"
                >
                  <img
                    v-if="props.row.profile_picture"
                    :src="props.row.profile_picture"
                    alt="profile"
                  />
                  <span v-else>{{ getInitials(props.value) }}</span>
                </q-avatar>
                <div>
                  <div class="text-weight-bold text-dark text-uppercase">{{ props.value }}</div>
                </div>
              </div>
            </q-td>
          </template>

          <!-- Status Slot -->
          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="getStatusColor(props.row.status)"
                :label="props.row.status"
                class="q-px-sm q-py-xs"
                rounded
              />
            </q-td>
          </template>

          <!-- Actions Slot -->
          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <div class="row items-center no-wrap q-gutter-xs justify-end">
                <!-- View Button -->
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  @click="viewRecord(props.row)"
                >
                  <q-tooltip>View PDS</q-tooltip>
                </q-btn>

                <!-- Edit Button -->
                <q-btn flat round dense color="warning" icon="edit" @click="editRecord(props.row)">
                  <q-tooltip>Edit Record</q-tooltip>
                </q-btn>

                <!-- Print PDS Button -->
                <q-btn flat round dense color="blue" icon="print">
                  <q-tooltip>Print PDS</q-tooltip>
                </q-btn>

                <!-- Delete Button -->
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete_outline"
                  @click="confirmDelete(props.row)"
                >
                  <q-tooltip>Delete Record</q-tooltip>
                </q-btn>
              </div>
            </q-td>
          </template>

          <!-- Custom Pagination Bottom Slot -->
          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  v-model="pagination.rowsPerPage"
                  :options="PAGINATION_ROWS_PER_PAG_OPTION"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="onRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ records.from || 0 }}-{{ records.to || 0 }} of
                  {{ records.total || 0 }}
                </span>
              </div>

              <q-pagination
                v-model="pagination.page"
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

    <!-- Delete Confirmation Dialog -->
    <q-dialog v-model="deleteDialog" backdrop-filter="blur(4px)">
      <q-card style="width: 400px; max-width: 90vw" class="modal-card">
        <q-card-section class="row items-center q-pb-none">
          <q-avatar icon="warning" color="red-1" text-color="negative" />
          <span class="q-ml-sm text-subtitle1 text-weight-bold">Delete Record</span>
        </q-card-section>

        <q-card-section class="q-pt-sm text-body2 text-grey-8">
          Are you sure you want to delete the PDS record for
          <strong class="text-dark">{{
            recordToDelete?.name ||
            [
              recordToDelete?.surname,
              [recordToDelete?.firstname, recordToDelete?.middlename].filter(Boolean).join(' '),
            ]
              .filter(Boolean)
              .join(', ')
          }}</strong>
          (Control No:
          <span class="font-mono text-weight-bold">{{ recordToDelete?.control_no }}</span
          >)? This action cannot be undone.
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn unelevated label="Delete" color="negative" @click="executeDelete" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- PDS Multi-Step Form Modal -->
    <PDSForm
      v-model="pdsModalOpen"
      :record-id="selectedPdsId"
      :initial-mode="pdsModalMode"
      @save="fetchRecords"
    />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useQuasar } from 'quasar'
import { usePdsStore } from '@/stores/pdsStore'
import pdsService from '@/services/pdsService'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import PDSForm from '@/pages/pds/PDSForm.vue'
import { PDS_LIST_COLUMNS } from '@/constants/columns'
import { PAGINATION_ROWS_PER_PAG_OPTION } from '@/constants/constants'
import { getInitials } from '@/utils/stringUtils'
import { useLookupStore } from '@/stores/lookupStore'

const $q = useQuasar()
const pdsStore = usePdsStore()
const lookupStore = useLookupStore()

const { records, pagination, loading, searchQuery, fetchRecords, onRequest, onRowsPerPageChange } =
  usePaginatedTable(pdsService.list, {
    initialPagination: {
      sortBy: 'name',
      descending: false,
      rowsPerPage: 5,
    },
  })

// Modal & Dialog States
const pdsModalOpen = ref(false)
const pdsModalMode = ref('view')
const selectedPdsId = ref(null)

const deleteDialog = ref(false)
const recordToDelete = ref(null)

function getStatusColor(status) {
  switch (status) {
    case 'Permanent':
      return 'positive'
    case 'Co-terminous':
      return 'info'
    case 'Casual':
      return 'warning'
    case 'Elective':
      return 'purple'
    default:
      return 'grey-7'
  }
}

function viewRecord(row) {
  selectedPdsId.value = row.id
  pdsModalMode.value = 'view'
  pdsModalOpen.value = true
}

function openCreateDialog() {
  selectedPdsId.value = null
  pdsModalMode.value = 'create'
  pdsModalOpen.value = true
}

function editRecord(row) {
  selectedPdsId.value = row.id
  pdsModalMode.value = 'edit'
  pdsModalOpen.value = true
}

function confirmDelete(row) {
  recordToDelete.value = row
  deleteDialog.value = true
}

async function executeDelete() {
  if (recordToDelete.value) {
    try {
      await pdsStore.deleteRecord(recordToDelete.value.id)
      await fetchRecords()
      $q.notify({
        type: 'positive',
        message: 'PDS record deleted successfully',
        position: 'top',
      })
    } catch (error) {
      console.error('Failed to delete PDS record:', error)
      $q.notify({
        type: 'negative',
        message: error?.response?.data?.message || 'Failed to delete PDS record',
        position: 'top',
      })
    }
  }
  deleteDialog.value = false
  recordToDelete.value = null
}

onMounted(async () => {
  await lookupStore.fetchRegions()
})
</script>

<style scoped>
.pds-page {
  min-height: 100%;
}

.create-btn {
  border-radius: 4px;
  font-weight: 600;
  padding: 8px 16px;
}

/* .search-input :deep(.q-field__control) {
  
} */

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
  background: var(--q-primary, #1b8a3e) !important;
  color: #ffffff !important;
  border-color: var(--q-primary, #1b8a3e) !important;
  box-shadow: 0 2px 4px rgba(27, 138, 62, 0.25);
}

.control-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 6px;
  background: #f0fdf4;
  border: 1px solid #dcfce7;
}

.font-mono {
  font-family: monospace;
}

.employee-avatar {
  background: #eaf6ed;
  color: #176b2c;
  font-weight: 700;
  font-size: 13px;
  border: 1px solid #d5ead9;
}

.actions-cell {
  white-space: nowrap;
}

:deep(.pds-table .q-table__top) {
  padding: 12px 16px;
}

:deep(.pds-table thead tr th) {
  font-weight: 700;
  color: #4b5563;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #f9fafb;
}

:deep(.pds-table tbody tr:hover) {
  background: #f4fbf6 !important;
}
</style>
