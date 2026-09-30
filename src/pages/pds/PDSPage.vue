<template>
  <div class="q-pa-md pds-page">
    <PageTitle title="Personal Data Sheets" subtitle="Manage employee records and profiles" />

    <!-- Table Card -->
    <q-card flat bordered class="rounded-borders bg-white pds-card">
      <!-- Toolbar / Searchbar -->
      <q-card-section class="q-pa-md border-bottom">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-md-10 row q-col-gutter-sm">
            <div class="col-12 col-sm-4">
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

            <div class="col-12 col-sm-2">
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
          </div>

          <div class="col-12 col-md-2 text-right">
            <q-btn
              no-caps
              size="sm"
              unelevated
              color="primary"
              icon="add"
              label="New Record"
              class="rounded-borders"
              padding="sm sm"
              @click="goToCreatePage"
            />
          </div>
        </div>
      </q-card-section>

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
            <div class="text-weight-medium text-blue-grey-8">#{{ props.row.control_no }}</div>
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

                <div v-if="props.row?.services?.designation" class="text-sm text-grey-7">
                  {{ props.row.services.designation }}
                </div>
              </div>
            </div>
          </q-td>
        </template>

        <!-- Actions Slot -->
        <template #body-cell-actions="props">
          <q-td :props="props" class="text-right">
            <div class="row items-center no-wrap q-gutter-xs justify-end">
              <q-btn
                flat
                round
                dense
                color="blue-grey-6"
                icon="visibility"
                @click="viewRecord(props.row)"
              >
                <q-tooltip class="bg-blue-grey-9 text-white">View PDS</q-tooltip>
              </q-btn>
              <q-btn
                flat
                round
                dense
                color="blue-grey-6"
                icon="print"
                @click="printRecord(props.row)"
              >
                <q-tooltip class="bg-blue-grey-9 text-white">Print PDS</q-tooltip>
              </q-btn>
            </div>
          </q-td>
        </template>

        <!-- Custom Pagination Bottom Slot -->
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

    <q-dialog v-model="showPrintDialog" maximized>
      <q-card class="bg-grey-2 column">
        <q-card-section class="row items-center q-pb-none bg-white col-auto border-bottom">
          <div class="text-h6 text-blue-grey-9">Print PDS Preview</div>
          <q-space />
          <q-btn icon="close" flat round dense color="blue-grey-6" v-close-popup />
        </q-card-section>
        <q-card-section class="col scroll q-pa-none">
          <!-- <PrintLayout v-if="showPrintDialog" /> -->
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import pdsService from '@/services/pdsService'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import { PDS_LIST_COLUMNS } from '@/constants/columns'
import { PAGINATION_ROWS_PER_PAG_OPTION } from '@/constants/constants'
import { getInitials } from '@/utils/stringUtils'
import { useLookupStore } from '@/stores/lookupStore'
import { usePdsStore } from '@/stores/pdsStore'
import PageTitle from '@/components/common/PageTitle.vue'

const router = useRouter()
const lookupStore = useLookupStore()
const pdsStore = usePdsStore()

const statusFilter = ref(null)

const statusOptions = computed(() =>
  lookupStore.employmentStatus.map((s) =>
    typeof s === 'string' ? s : s.name || s.status_name || s.description || s.id,
  ),
)

const { records, pagination, loading, searchQuery, fetchRecords, onRequest, onRowsPerPageChange } =
  usePaginatedTable(pdsService.list, {
    initialPagination: {
      sortBy: 'name',
      descending: false,
      rowsPerPage: 5,
    },
    transformParams: (params) => ({
      ...params,
      status: statusFilter.value || undefined,
    }),
  })

watch(statusFilter, () => {
  fetchRecords()
})

// Modal & Dialog States
const showPrintDialog = ref(false)

// function getStatusColor(status) {
//   switch (status) {
//     case 'Permanent':
//       return 'positive'
//     case 'Co-terminous':
//       return 'info'
//     case 'Casual':
//       return 'warning'
//     case 'Elective':
//       return 'purple'
//     default:
//       return 'blue-grey-5'
//   }
// }

function viewRecord(row) {
  router.push(`/pds/${row.id}`)
}

async function printRecord(row) {
  try {
    await pdsStore.fetchRecord(row.id)
    if (pdsStore.currentPds?.personal_addt) {
      await lookupStore.populateAddressFields(pdsStore.currentPds.personal_addt)
    }
    showPrintDialog.value = true
  } catch (error) {
    console.error('Failed to load PDS for print:', error)
  }
}

function goToCreatePage() {
  router.push('/pds/create')
}

onMounted(async () => {
  await Promise.all([lookupStore.fetchRegions(), lookupStore.fetchEmploymentStatus()])
})
</script>

<style scoped>
.pds-page {
  min-height: 100vh;
}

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

:deep(.pds-pagination .q-btn) {
  border-radius: 6px;
}
</style>
