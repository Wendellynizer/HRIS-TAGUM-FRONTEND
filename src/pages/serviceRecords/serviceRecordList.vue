<template>
  <div class="q-pa-md min-h-[100%]">
    <div class="row items-center justify-between q-mb-md">
      <div>
        <div class="text-h5 text-weight-bold text-dark">Service Record List</div>
        <div class="text-caption text-grey-7">
          {{ employeeTitle }}
        </div>
      </div>
      <div class="row q-gutter-sm">
        <q-btn
          unelevated
          color="secondary"
          icon="picture_as_pdf"
          class="create-btn"
          :disable="filteredServiceRows.length === 0"
          @click="openExportPreview"
        >
          <q-tooltip>Review Pdf to export</q-tooltip>
        </q-btn>
        <q-btn
          unelevated
          color="primary"
          icon="add"
          label="New Record"
          class="create-btn"
          @click="openAddDialog"
        />
      </div>
    </div>

    <q-card class="card">
      <q-card-section class="q-pb-none">
        <div class="row items-center justify-between q-col-gutter-md">
          <div class="col-12 col-sm-6 col-md-4 justify-start">
            <q-input
              v-model="serviceSearchQuery"
              outlined
              dense
              clearable
              placeholder="Search service records..."
              class="search-input"
            >
              <template #prepend>
                <q-icon name="search" color="grey-6" />
              </template>
            </q-input>
          </div>

          <div class="justify-end row col-12 col-sm-6 col-md-8 q-col-gutter-md">
            <div class="col-8 col-sm-4 col-md-3">
              <q-input
                v-model="dateRangeLabel"
                outlined
                dense
                readonly
                label="Date Range"
                class="search-input"
              >
                <template #prepend>
                  <q-icon name="event" color="grey-6" />
                </template>
                <template #append>
                  <q-icon
                    v-if="filters.dateRange.from"
                    name="close"
                    class="cursor-pointer"
                    @click.stop="clearDateRange"
                  />
                </template>
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="filters.dateRange" range mask="YYYY-MM-DD">
                    <div class="row items-center justify-end q-gutter-sm">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-input>
            </div>
            <div class="col-12 col-sm-3 col-md-2">
              <q-select
                v-model="filters.status"
                outlined
                dense
                clearable
                emit-value
                map-options
                label="Status"
                :options="statusFilterOptions"
                class="search-input"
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
        <q-table
          flat
          :rows="filteredServiceRows"
          :columns="recordColumns"
          :row-key="getServiceRowKey"
          v-model:pagination="servicePagination"
          :loading="loading"
          class="pds-table"
          :no-data-label="error || 'No service records found'"
        >
          <template #body-cell-charges="props">
            <q-td :props="props">
              <div class="control-badge">
                <q-icon name="receipt_long" size="14px" class="q-mr-xs text-primary" />
                <span class="text-weight-bold text-dark">{{ props.value || 'No charges' }}</span>
              </div>
            </q-td>
          </template>

          <template #body-cell-status="props">
            <q-td :props="props">
              <q-badge
                :color="getStatusColor(props.value)"
                :label="props.value || 'N/A'"
                class="q-px-sm q-py-xs"
                rounded
              />
            </q-td>
          </template>

          <template #body-cell-actions="props">
            <q-td :props="props" class="actions-cell">
              <div class="row items-center no-wrap q-gutter-xs justify-end">
                <q-btn
                  flat
                  round
                  dense
                  color="primary"
                  icon="visibility"
                  @click="viewRecord(props.row)"
                >
                  <q-tooltip>View Service Record</q-tooltip>
                </q-btn>
                <q-btn flat round dense color="warning" icon="edit" @click="editRecord(props.row)">
                  <q-tooltip>Edit Record</q-tooltip>
                </q-btn>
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

          <template #bottom>
            <div class="row items-center justify-between full-width q-pt-md">
              <div class="row items-center q-gutter-sm text-body2 text-grey-8">
                <span class="text-weight-medium">Records per page:</span>
                <q-select
                  v-model="servicePagination.rowsPerPage"
                  :options="[5, 10, 25, 50]"
                  dense
                  outlined
                  options-dense
                  class="rows-per-page-select"
                  @update:model-value="handleRowsPerPageChange"
                />
                <span class="q-ml-sm text-grey-7">
                  {{ servicePageFrom }}-{{ servicePageTo }} of {{ filteredServiceRows.length }}
                </span>
              </div>

              <q-pagination
                v-model="servicePagination.page"
                :max="serviceLastPage"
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
  </div>

  <ServiceRecordExportDialog
    v-model="exportPreviewOpen"
    :filtered-rows="filteredServiceRows"
    :all-rows="allServiceRows"
    :employee="employee"
  />

  <q-dialog
    v-model="serviceModalOpen"
    :persistent="isFormEditable"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="pds-modal-card column no-wrap">
      <q-card-section
        class="pds-modal-header row items-center justify-between no-wrap q-pa-md border-none"
      >
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="pds-modal-avatar">
            <q-icon :name="modalIcon" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              {{ modalTitle }}
            </div>
            <div class="text-caption text-white modal-subtitle">
              {{ employeeTitle }}
            </div>
          </div>
        </div>

        <div class="row items-center q-gutter-sm no-wrap">
          <q-btn
            v-if="isView"
            unelevated
            outline
            color="white"
            icon="edit"
            label="Edit"
            class="action-btn"
            size="sm"
            @click="serviceModalMode = 'edit'"
          />
          <q-btn flat round dense icon="close" color="white" @click="closeServiceModal" />
        </div>
      </q-card-section>

      <q-card-section class="col q-pa-none service-form-container relative-position">
        <q-inner-loading
          :showing="formLoading"
          color="primary"
          label="Loading service record..."
          label-class="text-primary text-weight-bold"
          style="z-index: 999; background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(2px)"
        />

        <q-form class="service-form" @submit.prevent="saveServiceRecord">
          <div class="form-section">
            <div class="section-title">Assignment Details</div>
            <div class="form-grid">
              <q-input
                v-model="serviceForm.from_date"
                outlined
                dense
                type="date"
                label="Date From"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-input
                v-model="serviceForm.to_date"
                outlined
                dense
                type="date"
                label="Date To"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-select
                v-model="serviceForm.branch"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Branch"
                :input-value="comboInputs.branch"
                :options="branchOptions"
                class="pds-field span-2"
                :readonly="!isFormEditable"
                @input-value="setComboInput('branch', $event)"
                @update:model-value="selectComboOption('branch', $event)"
                @blur="commitComboInput('branch')"
                @popup-hide="commitComboInput('branch')"
              />
              <q-select
                v-model="serviceForm.office"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Office"
                :input-value="comboInputs.office"
                :options="officeOptions"
                class="pds-field"
                :readonly="!isFormEditable"
                @input-value="setComboInput('office', $event)"
                @update:model-value="selectComboOption('office', $event)"
                @blur="commitComboInput('office')"
                @popup-hide="commitComboInput('office')"
              />
              <q-input
                v-model="serviceForm.division"
                outlined
                dense
                label="Division"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-input
                v-model="serviceForm.section"
                outlined
                dense
                label="Section"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-select
                v-model="serviceForm.status"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Status"
                :input-value="comboInputs.status"
                :options="statusOptions"
                class="pds-field"
                :readonly="!isFormEditable"
                @input-value="setComboInput('status', $event)"
                @update:model-value="selectComboOption('status', $event)"
                @blur="commitComboInput('status')"
                @popup-hide="commitComboInput('status')"
              />
              <q-select
                v-model="serviceForm.designation"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                label="Designation"
                :input-value="comboInputs.designation"
                :options="designationOptions"
                class="pds-field span-2"
                :readonly="!isFormEditable"
                @input-value="setComboInput('designation', $event)"
                @update:model-value="selectComboOption('designation', $event)"
                @blur="commitComboInput('designation')"
                @popup-hide="commitComboInput('designation')"
              />
            </div>
          </div>

          <div class="form-section">
            <div class="section-title">Salary Details</div>
            <div class="salary-grid">
              <div class="sg-step-row">
                <q-input
                  v-model="serviceForm.salary_grade"
                  outlined
                  dense
                  label="SG"
                  class="pds-field"
                  :readonly="!isFormEditable"
                />
                <q-input
                  v-model="serviceForm.step"
                  outlined
                  dense
                  label="Step"
                  class="pds-field"
                  :readonly="!isFormEditable"
                />
              </div>
              <div class="rate-row">
                <q-input
                  v-model.number="serviceForm.daily_rate"
                  outlined
                  dense
                  type="number"
                  step="0.01"
                  label="Daily Rate"
                  class="pds-field"
                  :readonly="!isFormEditable"
                  @update:model-value="lastRateInput = 'daily'"
                />
                <q-input
                  v-model.number="serviceForm.monthly_rate"
                  outlined
                  dense
                  type="number"
                  step="0.01"
                  label="Monthly Rate"
                  class="pds-field"
                  :readonly="!isFormEditable"
                  @update:model-value="lastRateInput = 'monthly'"
                />
                <q-input
                  v-model.number="serviceForm.annual_rate"
                  outlined
                  dense
                  type="number"
                  step="0.01"
                  label="Yearly Rate"
                  class="pds-field"
                  :readonly="!isFormEditable"
                  @update:model-value="lastRateInput = 'annual'"
                />
                <q-btn
                  outline
                  color="primary"
                  icon="calculate"
                  label="Compute"
                  class="compute-btn"
                  :disable="!isFormEditable"
                  @click="computeRates"
                />
              </div>
            </div>
          </div>

          <div class="form-section">
            <div class="section-title">Separation & Remarks</div>
            <div class="form-grid">
              <q-input
                v-model="serviceForm.SepData"
                outlined
                dense
                type="date"
                label="Sep. Date"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-input
                v-model="serviceForm.SepCause"
                outlined
                dense
                label="Sep. Cause"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-input
                v-model="serviceForm.LVRemarks"
                outlined
                dense
                label="LV Remarks"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-input
                v-model="serviceForm.renew"
                outlined
                dense
                label="Renew"
                class="pds-field"
                :readonly="!isFormEditable"
              />
              <q-input
                v-model="serviceForm.charges"
                outlined
                dense
                label="Charges"
                class="pds-field span-2"
                :readonly="!isFormEditable"
              />
            </div>
          </div>

          <q-card-actions class="service-form-actions row justify-end q-pa-md">
            <q-btn flat color="grey-8" label="CANCEL" @click="closeServiceModal" />
            <q-btn
              v-if="isFormEditable"
              unelevated
              color="primary"
              icon="save"
              :label="isCreate ? 'Save' : 'Update'"
              type="submit"
              :loading="saving"
            />
          </q-card-actions>
        </q-form>
      </q-card-section>
    </q-card>
  </q-dialog>

  <q-dialog v-model="deleteDialog" backdrop-filter="blur(4px)">
    <q-card style="width: 400px; max-width: 90vw" class="modal-card">
      <q-card-section class="row items-center q-pb-none">
        <q-avatar icon="warning" color="red-1" text-color="negative" />
        <span class="q-ml-sm text-subtitle1 text-weight-bold">Delete Record</span>
      </q-card-section>

      <q-card-section class="q-pt-sm text-body2 text-grey-8">
        Are you sure you want to delete this service record
        <strong class="text-dark">{{
          recordToDelete?.designation || recordToDelete?.charges
        }}</strong
        >? This action cannot be undone.
      </q-card-section>

      <q-card-actions align="right" class="q-pa-md">
        <q-btn v-close-popup flat label="Cancel" color="grey-7" />
        <q-btn
          unelevated
          label="Delete"
          color="negative"
          :loading="deleting"
          @click="executeDelete"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import { useActivityLogsStore } from '@/stores/activityLogsStore'
import { useServiceRecordsStore } from '@/stores/serviceRecordsStore'
import ServiceRecordExportDialog from '@/components/serviceRecords/ServiceRecordExportPreview.vue'

const route = useRoute()
const $q = useQuasar()
const activityLogsStore = useActivityLogsStore()
const serviceRecordsStore = useServiceRecordsStore()
const { employee, recordColumns, allServiceRows, loading, error, serviceSearchQuery } =
  storeToRefs(serviceRecordsStore)
const { fetchServices, fetchServiceById, createService, updateService, deleteService } =
  serviceRecordsStore

const serviceModalOpen = ref(false)
const serviceModalMode = ref('view')
const selectedServiceId = ref(null)
const formLoading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const deleteDialog = ref(false)
const recordToDelete = ref(null)
const lastRateInput = ref(null)
const comboInputs = reactive({
  branch: '',
  office: '',
  status: '',
  designation: '',
})
const filters = reactive({
  dateRange: { from: '', to: '' },
  status: null,
})
const servicePagination = ref({
  page: 1,
  rowsPerPage: 10,
  sortBy: 'dateFrom',
  descending: false,
})

const dateRangeLabel = computed(() => {
  const { from, to } = filters.dateRange
  if (!from && !to) return ''
  if (from && to && from !== to) return `${from} - ${to}`
  return from || to
})

function clearDateRange() {
  filters.dateRange = { from: '', to: '' }
}

const defaultStatusOptions = [
  'Permanent',
  'Co-terminous',
  'Casual',
  'Contractual',
  'Elective',
  'Job Order',
]
const defaultBranchOptions = ['LGU-TAGUM', 'National', 'Provincial', 'City', 'Barangay']

const serviceForm = reactive(createEmptyServiceForm())
const exportPreviewOpen = ref(false)
// const exportSettings = reactive(createDefaultExportSettings())

const isCreate = computed(() => serviceModalMode.value === 'create')
const isEdit = computed(() => serviceModalMode.value === 'edit')
const isView = computed(() => serviceModalMode.value === 'view')
const isFormEditable = computed(() => isCreate.value || isEdit.value)
const branchOptions = computed(() =>
  getUniqueOptions(['branch', 'bran_code'], defaultBranchOptions),
)
const officeOptions = computed(() => getUniqueOptions(['office', 'off_code']))
const statusOptions = computed(() =>
  getUniqueOptions(['status', 'stat_code'], defaultStatusOptions),
)
const statusFilterOptions = computed(() =>
  statusOptions.value.map((status) => ({
    label: status,
    value: status,
  })),
)
const designationOptions = computed(() => getUniqueOptions(['designation', 'desig_code']))
const filteredServiceRows = computed(() => {
  const query = serviceSearchQuery.value.toLowerCase().trim()

  return allServiceRows.value.filter((row) => {
    const serviceRow = row || {}
    const rowFromDate = normalizeDate(serviceValue(serviceRow, ['from_date', 'FromDate']))
    const rowToDate = normalizeDate(serviceValue(serviceRow, ['to_date', 'ToDate'])) || rowFromDate
    const rowStatus = serviceValue(serviceRow, ['status', 'Status', 'stat_code', 'StatCode']) || ''
    const matchesSearch =
      !query ||
      searchableValues(serviceRow)
        .filter((value) => value !== null && value !== undefined)
        .some((value) => String(value).toLowerCase().includes(query))
    const matchesFromDate =
      !filters.dateRange.from || !rowToDate || rowToDate >= filters.dateRange.from
    const matchesToDate =
      !filters.dateRange.to || !rowFromDate || rowFromDate <= filters.dateRange.to
    const matchesStatus = !filters.status || rowStatus === filters.status

    return matchesSearch && matchesFromDate && matchesToDate && matchesStatus
  })
})
// const exportRows = computed(() =>
//   exportSettings.useFilteredRows ? filteredServiceRows.value : allServiceRows.value,
// )
// const exportEmployee = computed(() => {
//   const row = employee.value || {}
//   return {
//     surname: row.Surname || row.surname || '',
//     givenName: row.Firstname || row.firstname || '',
//     middleName: row.Middlename || row.middlename || '',
//   }
// })
// const printableExportHtml = computed(() => {
//   const rows = exportRows.value
//     .map(
//       (row) => `
//         <tr>
//           <td>${escapeHtml(shortDate(serviceValue(row, ['from_date', 'FromDate'])))}</td>
//           <td>${escapeHtml(shortDate(serviceValue(row, ['to_date', 'ToDate'])))}</td>
//           <td>${escapeHtml(serviceValue(row, ['designation', 'Designation', 'desig_code', 'DesigCode']) || '')}</td>
//           <td>${escapeHtml(serviceValue(row, ['status', 'Status', 'stat_code', 'StatCode']) || '')}</td>
//           <td>${escapeHtml(moneyLabel(serviceValue(row, ['annual_rate', 'rate_year', 'RateYear'])))}</td>
//           <td>${escapeHtml(serviceValue(row, ['office', 'Office', 'off_code', 'OffCode']) || '')}</td>
//           <td>${escapeHtml(serviceValue(row, ['branch', 'Branch', 'bran_code', 'BranCode']) || '')}</td>
//           <td>${escapeHtml(serviceValue(row, ['division', 'divisions', 'Divisions']) || '')}</td>
//           <td>${escapeHtml(serviceValue(row, ['lv_remarks', 'LVRemarks']) || 'NONE')}</td>
//           <td>${escapeHtml(shortDate(serviceValue(row, ['sep_date', 'SepData'])))}</td>
//           <td>${escapeHtml(serviceValue(row, ['sep_cause', 'SepCause']) || '')}</td>
//         </tr>`,
//     )
//     .join('')

//   return `<!doctype html>
//     <html>
//       <head>
//         <title>Service Record</title>
//         <style>
//           @page { size: legal portrait; margin: 0.45in; }
//           * { box-sizing: border-box; }
//           body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #000; }
//           .page { width: 100%; font-size: 10px; }
//           .header { display: flex; align-items: center; justify-content: center; gap: 12px; }
//           .seal { width: 58px; height: 58px; border-radius: 50%; border: 3px solid #008000; color: #008000; display: flex; align-items: center; justify-content: center; font-weight: 800; }
//           .heading { width: 80%; }
//           .small-green { color: #008000; font-size: 9px; line-height: 1.1; }
//           .city { color: #008000; font-size: 18px; line-height: 1; font-weight: 900; }
//           .office { background: #008000; color: #fff; font-size: 17px; line-height: 1.15; font-weight: 900; padding-left: 8px; }
//           .title { text-align: center; margin-top: 10px; font-size: 18px; font-weight: 900; }
//           .subtitle { text-align: center; font-size: 10px; margin-bottom: 12px; }
//           .bio { display: grid; grid-template-columns: 40px 1fr 1fr 1fr; gap: 4px 8px; align-items: end; margin: 0 0 18px; font-weight: 700; }
//           .bio-line { border-bottom: 1px solid #000; text-align: center; min-height: 15px; }
//           .bio-caption { text-align: center; font-weight: 400; }
//           .cert { margin: 0 auto 10px; width: 88%; text-align: justify; font-weight: 700; line-height: 1.3; }
//           table { width: 100%; border-collapse: collapse; table-layout: fixed; }
//           th, td { border: 1px solid #000; padding: 2px 3px; text-align: center; vertical-align: middle; line-height: 1.12; overflow-wrap: anywhere; }
//           th { font-size: 8px; font-weight: 900; }
//           th span { font-size: 7px; }
//           td { font-size: 7px; }
//           .footer { display: grid; grid-template-columns: 1fr 1fr; margin-top: 8px; gap: 24px; font-size: 10px; }
//           .purpose { margin-top: 8px; font-weight: 900; display: grid; grid-template-columns: 62px 1fr; }
//           .purpose span { border-bottom: 1px solid #000; text-align: center; display: block; }
//           .purpose em { display: block; font-style: normal; border-top: 1px solid #000; margin-top: 4px; padding-top: 2px; }
//           .certified { text-align: center; font-weight: 900; }
//           .certified strong { display: block; margin-top: 22px; border-bottom: 1px solid #000; }
//           .certified span { display: block; font-size: 10px; }
//         </style>
//       </head>
//       <body>
//         <div class="page">
//           <div class="header">
//             <div class="seal">CT</div>
//             <div class="heading">
//               <div class="small-green">REPUBLIC OF THE PHILIPPINES</div>
//               <div class="small-green">PROVINCE OF DAVAO DEL NORTE</div>
//               <div class="city">CITY OF TAGUM</div>
//               <div class="office">${escapeHtml(exportSettings.officeName)}</div>
//             </div>
//           </div>
//           <div class="title">SERVICE RECORD</div>
//           <div class="subtitle">( To be accomplished by employer )</div>
//           <div class="bio">
//             <div>Name</div>
//             <div class="bio-line">${escapeHtml(exportEmployee.value.surname)}</div>
//             <div class="bio-line">${escapeHtml(exportEmployee.value.givenName)}</div>
//             <div class="bio-line">${escapeHtml(exportEmployee.value.middleName)}</div>
//             <div></div>
//             <div class="bio-caption">( Surname )</div>
//             <div class="bio-caption">( Given Name )</div>
//             <div class="bio-caption">( Middle Name )</div>
//           </div>
//           <p class="cert">${escapeHtml(exportSettings.note)}</p>
//           <table>
//             <thead>
//               <tr>
//                 <th colspan="2">SERVICE<br><span>Inclusive Dates</span></th>
//                 <th colspan="3">RECORD OF APPOINTMENT</th>
//                 <th colspan="3">OFFICE/ENTITY/DIVISION</th>
//                 <th>LV/ABS</th>
//                 <th colspan="2">SEPARATION</th>
//               </tr>
//               <tr>
//                 <th>From</th><th>To</th><th>Designation</th><th>Status</th><th>Salary</th>
//                 <th>Station/Place</th><th>Branch</th><th>Div/Pay</th><th>W/o Pay</th><th>Date</th><th>Cause</th>
//               </tr>
//             </thead>
//             <tbody>${rows}</tbody>
//           </table>
//           <div class="footer">
//             <div>
//               <div>O.R. No. <strong>${escapeHtml(exportSettings.orNo)}</strong></div>
//               <div>Amount: <strong>${escapeHtml(exportSettings.amount)}</strong></div>
//               <div>Date: <strong>${escapeHtml(longDate(exportSettings.reportDate))}</strong></div>
//               <div class="purpose"><div>PURPOSE:</div><span><strong>${escapeHtml(exportSettings.purpose)}</strong><em>${escapeHtml(longDate(exportSettings.reportDate))}</em></span></div>
//             </div>
//             <div class="certified">
//               <div>CERTIFIED CORRECT</div>
//               <strong>${escapeHtml(exportSettings.certifierName)}</strong>
//               <span>${escapeHtml(exportSettings.certifierTitle)}</span>
//             </div>
//           </div>
//         </div>
//       </body>
//     </html>`
// })

// function createDefaultExportSettings() {
//   return {
//     reportDate: new Date().toISOString().split('T')[0],
//     purpose: 'RECORDS UPDATE',
//     orNo: '',
//     amount: '0.00',
//     certifierName: 'JANYLENE A. PALERMO, MM',
//     certifierTitle: 'Chief or Head of Office / Acting HRM Officer',
//     officeName: 'CITY HUMAN RESOURCE MANAGEMENT OFFICE',
//     note: 'This is to certify that employee name herein above actually rendered services in this office as shown by the service record below, each line of which is supported by appointment and other papers actually issued by this office and approved by the authorities concerned:',
//     useFilteredRows: true,
//   }
// }

function resetFilters() {
  filters.dateRange = { from: '', to: '' }
  filters.status = null
  serviceSearchQuery.value = ''
  servicePagination.value.page = 1
}

function openExportPreview() {
  exportPreviewOpen.value = true
}

// function printExportPdf() {
//   const printWindow = window.open('', '_blank', 'width=1100,height=800')
//   if (!printWindow) {
//     notify('negative', 'Unable to open export window. Please allow pop-ups and try again.', 'error')
//     return
//   }

//   printWindow.document.open()
//   printWindow.document.write(printableExportHtml.value)
//   printWindow.document.close()
//   printWindow.focus()
//   printWindow.print()
// }

// function shortDate(value) {
//   if (!value) return ''
//   const date = new Date(value)
//   if (Number.isNaN(date.getTime())) return ''
//   return date.toLocaleDateString('en-US', {
//     month: '2-digit',
//     day: '2-digit',
//     year: '2-digit',
//   })
// }

// function longDate(value) {
//   if (!value) return ''
//   const date = new Date(value)
//   if (Number.isNaN(date.getTime())) return ''
//   return date.toLocaleDateString('en-US', {
//     month: 'long',
//     day: 'numeric',
//     year: 'numeric',
//   })
// }

// function moneyLabel(value) {
//   const amount = Number(value || 0)
//   if (!amount) return ''
//   return `P ${amount.toLocaleString('en-US', {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`
// }

// function escapeHtml(value) {
//   return String(value ?? '')
//     .replaceAll('&', '&amp;')
//     .replaceAll('<', '&lt;')
//     .replaceAll('>', '&gt;')
//     .replaceAll('"', '&quot;')
//     .replaceAll("'", '&#039;')
// }

function serviceValue(row, fields) {
  const fieldList = Array.isArray(fields) ? fields : [fields]
  return fieldList
    .map((field) => row?.[field])
    .find((value) => value !== null && value !== undefined)
}

function searchableValues(serviceRow) {
  return [
    serviceValue(serviceRow, ['charges', 'Charges']),
    serviceValue(serviceRow, ['from_date', 'FromDate']),
    serviceValue(serviceRow, ['to_date', 'ToDate']),
    serviceValue(serviceRow, ['designation', 'Designation']),
    serviceValue(serviceRow, ['desig_code', 'DesigCode']),
    serviceValue(serviceRow, ['status', 'Status']),
    serviceValue(serviceRow, ['stat_code', 'StatCode']),
    serviceValue(serviceRow, ['office', 'Office']),
    serviceValue(serviceRow, ['off_code', 'OffCode']),
    serviceValue(serviceRow, ['branch', 'Branch']),
    serviceValue(serviceRow, ['bran_code', 'BranCode']),
    serviceValue(serviceRow, ['division', 'divisions', 'Divisions']),
    serviceValue(serviceRow, ['section', 'sections', 'Sections']),
  ]
}
const serviceLastPage = computed(() =>
  Math.max(1, Math.ceil(filteredServiceRows.value.length / servicePagination.value.rowsPerPage)),
)
const servicePageFrom = computed(() => {
  if (filteredServiceRows.value.length === 0) return 0
  return (servicePagination.value.page - 1) * servicePagination.value.rowsPerPage + 1
})
const servicePageTo = computed(() =>
  Math.min(
    servicePagination.value.page * servicePagination.value.rowsPerPage,
    filteredServiceRows.value.length,
  ),
)

const modalTitle = computed(() => {
  if (isCreate.value) return 'Add Service Record'
  if (isEdit.value) return 'Edit Service Record'
  return 'View Service Record'
})

const modalIcon = computed(() => {
  if (isCreate.value) return 'add_card'
  if (isEdit.value) return 'edit_note'
  return 'badge'
})

const employeeTitle = computed(() => {
  const fullName = formatEmployeeName(employee.value)
  const controlNo = employee.value?.ControlNo || employee.value?.control_no || employee.value?.pmid
  if (!fullName && !controlNo) return 'Employee service history'
  return [controlNo ? `PMID ${controlNo}` : '', fullName].filter(Boolean).join(' | ')
})

function createEmptyServiceForm() {
  return {
    from_date: '',
    to_date: '',
    branch: 'LGU-TAGUM',
    office: '',
    off_code: '',
    division: '',
    section: '',
    status: '',
    designation: '',
    app_code: '0',
    salary_grade: '',
    step: '',
    daily_rate: 0,
    monthly_rate: 0,
    annual_rate: 0,
    SepData: '',
    SepCause: '',
    LVRemarks: '',
    renew: '',
    charges: '',
  }
}

function resetServiceForm() {
  Object.assign(serviceForm, createEmptyServiceForm())
  lastRateInput.value = null
  resetComboInputs()
}

function fillServiceForm(row = {}) {
  Object.assign(serviceForm, {
    from_date: normalizeDate(row.from_date),
    to_date: normalizeDate(row.to_date),
    branch: row.branch || row.bran_code || 'LGU-TAGUM',
    office: row.office || row.off_code || '',
    off_code: limitedCode(row.off_code),
    division: row.division || row.divisions || row.div_code || '',
    section: row.section || row.sections || row.sec_code || '',
    status: row.status || row.stat_code || '',
    designation: row.designation || row.desig_code || '',
    app_code: stringCode(row.app_code),
    salary_grade: row.salary_grade || row.grades || row.sg || row.grade || '',
    step: row.step || row.steps || '',
    daily_rate: row.daily_rate ?? row.rate_day ?? row.daily ?? 0,
    monthly_rate: row.monthly_rate ?? row.rate_mon ?? row.monthly ?? row.salary ?? 0,
    annual_rate: row.annual_rate ?? row.rate_year ?? row.annual ?? 0,
    SepData: normalizeDate(row.SepData || row.separation_date || row.sep_date),
    SepCause: row.SepCause || row.separation_cause || row.sep_cause || '',
    LVRemarks: row.LVRemarks || row.leave_remarks || row.lv_remarks || '',
    renew: row.renew || '',
    charges: row.charges || '',
  })
  lastRateInput.value = null
  resetComboInputs()
}

function getUniqueOptions(fields, fallback = []) {
  const fieldList = Array.isArray(fields) ? fields : [fields]
  const values = allServiceRows.value
    .flatMap((row) => fieldList.map((field) => row?.[field]))
    .filter(Boolean)
  return [...new Set([...fallback, ...values].map((value) => String(value).trim()).filter(Boolean))]
}

function resetComboInputs() {
  Object.keys(comboInputs).forEach((field) => {
    comboInputs[field] = ''
  })
}

function setComboInput(field, value) {
  comboInputs[field] = value || ''
}

function selectComboOption(field, value) {
  serviceForm[field] = value || ''
  comboInputs[field] = ''
}

function commitComboInput(field) {
  const value = comboInputs[field]?.trim()
  if (value) {
    serviceForm[field] = value
  }
  comboInputs[field] = ''
}

function commitAllComboInputs() {
  Object.keys(comboInputs).forEach(commitComboInput)
}

function normalizeDate(value) {
  if (!value) return ''
  return String(value).split('T')[0]
}

function formatEmployeeName(row) {
  if (!row) return ''
  const firstMiddle = [row.Firstname || row.firstname, row.Middlename || row.middlename]
    .filter(Boolean)
    .join(' ')
  return [row.Surname || row.surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
}

function formatServiceRecordDetails(source = serviceForm) {
  const fromDate = source.from_date || source.FromDate || 'No start date'
  const toDate = source.to_date || source.ToDate || 'Present'
  const designation =
    source.designation || source.Designation || source.desig_code || 'No designation'

  return `${employeeTitle.value}: ${designation} (${fromDate} to ${toDate})`
}

function getServiceId(row) {
  return row?.id || row?.service_id || row?.ServiceID || row?.pmid || row?.PMID
}

function getServiceRowKey(row) {
  return getServiceId(row) || `${row?.from_date || ''}-${row?.designation || ''}`
}

function getStatusColor(status) {
  switch (status) {
    case 'Permanent':
      return 'positive'
    case 'Job Order':
      return 'info'
    case 'Casual':
      return 'secondary'
    case 'Contractual':
      return 'warning'
    case 'Honorarium':
      return 'purple'
    default:
      return 'grey-7'
  }
}

function buildPayload() {
  commitAllComboInputs()

  const branch = requiredText(serviceForm.branch, 'LGU-TAGUM')
  const office = requiredText(serviceForm.office)
  const officeCode = limitedCode(serviceForm.off_code || office)
  const division = requiredText(serviceForm.division)
  const section = requiredText(serviceForm.section)
  const status = requiredText(serviceForm.status)
  const designation = requiredText(serviceForm.designation)
  const grade = requiredText(serviceForm.salary_grade)
  const step = requiredText(serviceForm.step)

  return {
    employee_profile_id: route.params.id,
    from_date: serviceForm.from_date,
    to_date: serviceForm.to_date,
    branch,
    office,
    division,
    divisions: division,
    section,
    sections: section,
    status,
    designation,
    salary_grade: grade,
    step,
    daily_rate: moneyValue(serviceForm.daily_rate),
    monthly_rate: moneyValue(serviceForm.monthly_rate),
    annual_rate: moneyValue(serviceForm.annual_rate),
    sep_date: serviceForm.SepData,
    sep_cause: serviceForm.SepCause,
    lv_remarks: serviceForm.LVRemarks,
    SepData: serviceForm.SepData,
    SepCause: serviceForm.SepCause,
    LVRemarks: serviceForm.LVRemarks,
    separation_date: serviceForm.SepData,
    separation_cause: serviceForm.SepCause,
    leave_remarks: serviceForm.LVRemarks,
    renew: serviceForm.renew,
    charges: serviceForm.charges,
    desig_code: designation,
    stat_code: status,
    off_code: officeCode,
    bran_code: branch,
    app_code: stringCode(serviceForm.app_code),
    div_code: division,
    sec_code: section,
    grades: grade,
    steps: step,
    rate_day: moneyValue(serviceForm.daily_rate),
    rate_mon: moneyValue(serviceForm.monthly_rate),
    rate_year: moneyValue(serviceForm.annual_rate),
  }
}

function requiredText(value, fallback = 'N/A') {
  const text = String(value ?? '').trim()
  return text || fallback
}

function moneyValue(value) {
  return Number(value || 0).toFixed(2)
}

function stringCode(value) {
  const text = String(value ?? '').trim()
  return text || '0'
}

function limitedCode(value, fallback = 'N/A', maxLength = 50) {
  return requiredText(value, fallback).slice(0, maxLength)
}

function notify(type, message, icon) {
  $q.notify({
    type,
    icon,
    message,
    position: 'top',
    timeout: 2500,
  })
}

async function refreshServices() {
  await fetchServices(route.params.id)
}

function handleRowsPerPageChange() {
  servicePagination.value.page = 1
}

async function loadServiceForModal(row) {
  const serviceId = getServiceId(row)
  selectedServiceId.value = serviceId
  fillServiceForm(row)

  if (!serviceId) return

  formLoading.value = true
  try {
    const response = await fetchServiceById(serviceId)
    fillServiceForm(response.data || response.service || response)
  } catch (error) {
    console.error('Failed to load service record:', error)
    notify('negative', 'Failed to load service record details.', 'error')
  } finally {
    formLoading.value = false
  }
}

function openAddDialog() {
  selectedServiceId.value = null
  serviceModalMode.value = 'create'
  resetServiceForm()
  serviceModalOpen.value = true
}

async function viewRecord(row) {
  serviceModalMode.value = 'view'
  serviceModalOpen.value = true
  await loadServiceForModal(row)
}

async function editRecord(row) {
  serviceModalMode.value = 'edit'
  serviceModalOpen.value = true
  await loadServiceForModal(row)
}

function closeServiceModal() {
  serviceModalOpen.value = false
}

function computeRates() {
  const source = getRateSource()
  if (source === 'daily') {
    computeFromDaily()
    return
  }
  if (source === 'monthly') {
    computeFromMonthly()
    return
  }
  computeFromAnnual()
}

function getRateSource() {
  if (lastRateInput.value && Number(serviceForm[`${lastRateInput.value}_rate`]) > 0) {
    return lastRateInput.value
  }
  if (Number(serviceForm.daily_rate) > 0) return 'daily'
  if (Number(serviceForm.monthly_rate) > 0) return 'monthly'
  return 'annual'
}

function computeFromDaily() {
  const daily = Number(serviceForm.daily_rate) || 0
  serviceForm.monthly_rate = Number((daily * 22).toFixed(2))
  serviceForm.annual_rate = Number((serviceForm.monthly_rate * 12).toFixed(2))
}

function computeFromMonthly() {
  const monthly = Number(serviceForm.monthly_rate) || 0
  serviceForm.daily_rate = Number((monthly / 22).toFixed(2))
  serviceForm.annual_rate = Number((monthly * 12).toFixed(2))
}

function computeFromAnnual() {
  const annual = Number(serviceForm.annual_rate) || 0
  serviceForm.monthly_rate = Number((annual / 12).toFixed(2))
  serviceForm.daily_rate = Number((serviceForm.monthly_rate / 22).toFixed(2))
}

async function saveServiceRecord() {
  saving.value = true
  try {
    commitAllComboInputs()
    computeRates()

    const payload = buildPayload()
    const logDetails = formatServiceRecordDetails(payload)

    if (isCreate.value) {
      await createService(route.params.id, payload)
      activityLogsStore.addLog('Service Record Added', `Added service record for ${logDetails}.`)
      notify('positive', 'Service record created successfully.', 'check_circle')
    } else {
      await updateService(selectedServiceId.value, payload)
      activityLogsStore.addLog(
        'Service Record Updated',
        `Updated service record for ${logDetails}.`,
      )
      notify('positive', 'Service record updated successfully.', 'check_circle')
    }

    serviceModalOpen.value = false
    await refreshServices()
    servicePagination.value.page = 1
  } catch (error) {
    console.error('Failed to save service record:', error)
    notify('negative', error.response?.data?.message || 'Failed to save service record.', 'error')
  } finally {
    saving.value = false
  }
}

function confirmDelete(row) {
  recordToDelete.value = row
  deleteDialog.value = true
}

async function executeDelete() {
  const serviceId = getServiceId(recordToDelete.value)
  if (!serviceId) return

  deleting.value = true
  try {
    const logDetails = formatServiceRecordDetails(recordToDelete.value)

    await deleteService(serviceId)
    activityLogsStore.addLog('Service Record Deleted', `Deleted service record for ${logDetails}.`)
    notify('info', 'Service record deleted.', 'delete')
    deleteDialog.value = false
    recordToDelete.value = null
    await refreshServices()
    servicePagination.value.page = 1
  } catch (error) {
    console.error('Failed to delete service record:', error)
    notify('negative', error.response?.data?.message || 'Failed to delete service record.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(refreshServices)

let serviceSearchTimeout = null
watch(serviceSearchQuery, () => {
  clearTimeout(serviceSearchTimeout)
  serviceSearchTimeout = setTimeout(() => {
    servicePagination.value.page = 1
  }, 300)
})

watch(filters, () => {
  servicePagination.value.page = 1
})

watch(filteredServiceRows, () => {
  if (servicePagination.value.page > serviceLastPage.value) {
    servicePagination.value.page = serviceLastPage.value
  }
})
</script>

<style scoped>
.employee-profile-page {
  min-height: 100%;
}

.create-btn {
  border-radius: 4px;
  font-weight: 600;
  padding: 8px 16px;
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

.export-modal {
  background: #eef2f7;
}

.export-modal-header {
  min-height: 64px;
  border-bottom: 1px solid #d7dde7;
  background: #ffffff;
}

.export-modal-body {
  flex: 1;
  min-height: 0;
}

.export-sidebar {
  width: 310px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-right: 1px solid #d7dde7;
  background: #ffffff;
  overflow-y: auto;
}

.settings-title {
  color: #176b2c;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.export-preview-wrap {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 24px;
}

.service-record-preview {
  width: 816px;
  min-height: 1248px;
  margin: 0 auto;
  padding: 34px 54px;
  color: #000000;
  background: #ffffff;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10px;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.preview-seal {
  width: 58px;
  height: 58px;
  border: 3px solid #008000;
  border-radius: 50%;
  color: #008000;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
}

.preview-heading {
  width: 80%;
}

.small-green {
  color: #008000;
  font-size: 9px;
  line-height: 1.1;
}

.city-title {
  color: #008000;
  font-size: 18px;
  font-weight: 900;
  line-height: 1;
}

.office-bar {
  padding-left: 8px;
  background: #008000;
  color: #ffffff;
  font-size: 17px;
  font-weight: 900;
  line-height: 1.15;
}

.preview-title {
  margin-top: 10px;
  text-align: center;
  font-size: 18px;
  font-weight: 900;
}

.preview-subtitle {
  margin-bottom: 12px;
  text-align: center;
  font-size: 10px;
}

.bio-grid {
  display: grid;
  grid-template-columns: 40px 1fr 1fr 1fr;
  gap: 4px 8px;
  align-items: end;
  margin-bottom: 18px;
  font-weight: 700;
}

.bio-line {
  min-height: 15px;
  border-bottom: 1px solid #000000;
  text-align: center;
}

.bio-caption {
  text-align: center;
  font-weight: 400;
}

.cert-text {
  width: 88%;
  margin: 0 auto 10px;
  text-align: justify;
  font-weight: 700;
  line-height: 1.3;
}

.export-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

.export-table th,
.export-table td {
  border: 1px solid #000000;
  padding: 2px 3px;
  text-align: center;
  vertical-align: middle;
  line-height: 1.12;
  overflow-wrap: anywhere;
}

.export-table th {
  font-size: 8px;
  font-weight: 900;
}

.export-table th span,
.export-table td {
  font-size: 7px;
}

.preview-footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 8px;
  font-size: 10px;
}

.purpose-row {
  display: grid;
  grid-template-columns: 62px 1fr;
  margin-top: 8px;
  font-weight: 900;
}

.purpose-row span {
  display: block;
  border-bottom: 1px solid #000000;
  text-align: center;
}

.purpose-row em {
  display: block;
  margin-top: 4px;
  padding-top: 2px;
  border-top: 1px solid #000000;
  font-style: normal;
}

.certified-block {
  text-align: center;
  font-weight: 900;
}

.certified-block strong {
  display: block;
  margin-top: 22px;
  border-bottom: 1px solid #000000;
}

.certified-block span {
  display: block;
  font-size: 10px;
}

.pds-modal-card {
  width: 980px;
  max-width: 95vw;
  height: 82vh;
  max-height: 760px;
  overflow: hidden;
  background: #f5f7fa;
}

.pds-modal-header {
  background: linear-gradient(135deg, #176b2c, #0e5420);
  flex-shrink: 0;
}

.pds-modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.modal-subtitle {
  opacity: 0.82;
}

.action-btn {
  border-radius: 8px;
  font-weight: 600;
}

.service-form-container {
  flex: 1;
  overflow: hidden;
}

.service-form {
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 18px 20px 0;
}

.form-section {
  margin-bottom: 16px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  padding: 10px 14px;
  color: #176b2c;
  background: #f0fdf4;
  border-bottom: 1px solid #dcfce7;
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding: 14px;
}

.salary-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  padding: 14px;
}

.sg-step-row {
  display: grid;
  grid-template-columns: minmax(80px, 1fr) minmax(80px, 1fr);
  gap: 12px;
}

.rate-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(140px, 1fr)) auto;
  gap: 12px;
  align-items: start;
}

.span-2 {
  grid-column: span 2;
}

.pds-field :deep(.q-field__control) {
  min-height: 40px;
  border-radius: 4px;
  background: #ffffff;
}

.pds-field :deep(.q-field__native),
.pds-field :deep(.q-field__input) {
  font-weight: 600;
  color: #1f2937;
}

.compute-btn {
  min-height: 40px;
  border-radius: 4px;
  font-weight: 700;
}

.service-form-actions {
  position: sticky;
  bottom: 0;
  margin: 0 -20px;
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
}

@media (max-width: 700px) {
  .export-modal-body {
    flex-direction: column;
  }

  .export-sidebar {
    width: 100%;
    max-height: 42vh;
    border-right: 0;
    border-bottom: 1px solid #d7dde7;
  }

  .export-preview-wrap {
    padding: 14px;
  }

  .service-record-preview {
    width: 816px;
    margin: 0;
  }

  .pds-modal-card {
    height: 92vh;
  }

  .form-grid,
  .salary-grid,
  .sg-step-row,
  .rate-row {
    grid-template-columns: 1fr;
  }

  .span-2 {
    grid-column: span 1;
  }

  .compute-btn {
    width: 100%;
  }
}
</style>
