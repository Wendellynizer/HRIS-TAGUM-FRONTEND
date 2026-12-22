<template>
  <div class="q-pa-md">
    <div class="row justify-between">
      <PageTitle :title="pageTitle" :subtitle="pageSubtitle" class="justify-start" />

      <div class="row justify-end items-center q-gutter-sm q-mb-md">
        <q-input
          v-if="isNosi"
          v-model="incrementPeriod"
          outlined
          dense
          type="month"
          label="With increment for month"
          class="increment-period-input"
        />
        <q-input
          v-if="isNosi"
          v-model="asOfDate"
          outlined
          dense
          label="Date as of"
          type="date"
          class="effectivity-input"
        />
        <q-input
          v-else
          v-model="effectivityDate"
          outlined
          dense
          label="Effectivity date"
          type="date"
          class="effectivity-input"
        />
        <q-btn
          color="primary"
          unelevated
          icon="update"
          label="Update all"
          :disable="!(records.total || records.data?.length)"
          :loading="updatingAll"
          @click="updateAllNotices"
        />
        <q-toggle
          v-if="isNosi"
          v-model="autoUpdate"
          dense
          label="Auto update"
          @update:model-value="handleAutoUpdate"
        />
        <!-- <q-btn outline color="primary" icon="done_all" label="Select filtered" @click="selectVisible" /> -->
        <q-btn
          color="primary"
          unelevated
          icon="print"
          label="Preview selected notices"
          :disable="!selectedEmployees.length || !effectivityDate"
          :loading="loadingPrintDetails"
          @click="openExportPreview"
        />
      </div>
    </div>

    <!-- <q-banner class="bg-blue-1 text-blue-10 q-mb-md" rounded>
      <template #avatar><q-icon name="info" /></template>
      This page is for regular and casual employees only. Select employees, set the effectivity date,
      then print the prepared notices as PDF from your browser.
    </q-banner> -->

    <q-card flat bordered class="nosa-card">
      <q-card-section class="q-pa-md border-bottom">
        <div class="row q-col-gutter-md items-end">
          <div class="col-12 col-md-5 col-lg-4">
            <q-input
              v-model="search"
              outlined
              dense
              clearable
              debounce="300"
              label="Search employee"
              placeholder="Name or control no."
              class="search-field"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
          </div>

          <div class="col-12 col-md-7 col-lg-8">
            <div class="row q-col-gutter-sm items-end filter-row">
              <div class="col">
                <q-select
                  v-model="office"
                  :options="officeOptions"
                  outlined
                  dense
                  clearable
                  use-input
                  label="Office"
                  class="filter-field"
                  @filter="filterOffices"
                />
              </div>
              <div v-if="!isNosi" class="col-4 col-md-3">
                <q-select
                  v-model="employeeStatus"
                  :options="visibleStatusOptions"
                  outlined
                  dense
                  emit-value
                  map-options
                  label="Employee status"
                  class="filter-field"
                />
              </div>
              <div v-if="!isNosi" class="col-3 col-md-2">
                <q-input
                  v-model="asOfDate"
                  outlined
                  dense
                  label="Date as of"
                  type="date"
                  class="filter-field"
                />
              </div>

              <div class="col-auto">
                <q-btn
                  color="primary"
                  flat
                  icon="refresh"
                  :loading="loading"
                  class="refresh-btn"
                  @click="refreshTable"
                />
              </div>
            </div>
          </div>
        </div>
      </q-card-section>

      <q-table
        v-model:pagination="pagination"
        v-model:selected="selectedEmployees"
        :rows="records.data || []"
        :columns="columns"
        :rows-per-page-options="PAGINATION_ROWS_PER_PAG_OPTION"
        :loading="loading"
        selection="multiple"
        row-key="id"
        flat
        class="nosa-table"
        no-data-label="No regular or casual employees found"
        @request="onRequest"
      >
        <template #body-cell-name="props">
          <q-td :props="props">
            <div class="text-weight-medium text-uppercase">{{ props.row.name }}</div>
          </q-td>
        </template>
        <template #body-cell-status="props">
          <q-td :props="props">
            <q-badge :color="statusColor(props.value)" outline>{{ props.value || '—' }}</q-badge>
          </q-td>
        </template>
        <template #body-cell-rate_flag="props">
          <q-td :props="props">
            <q-badge
              v-if="rateComparisonFor(props.row).flagged"
              color="negative"
              outline
              class="rate-flag-badge"
            >
              <q-icon name="warning" size="14px" class="q-mr-xs" />
              Above schedule
              <q-tooltip>
                Current: ₱{{ formatMoney(rateComparisonFor(props.row).currentRate) }} &gt; Schedule:
                ₱{{ formatMoney(rateComparisonFor(props.row).scheduleRate) }}
              </q-tooltip>
            </q-badge>
          </q-td>
        </template>
        <template #body-cell-notice_status="props">
          <q-td :props="props">
            <q-badge
              :color="
                props.value === 'Updated'
                  ? 'positive'
                  : props.value === 'Prepared'
                    ? 'primary'
                    : 'grey-6'
              "
              outline
            >
              {{ props.value }}
            </q-badge>
          </q-td>
        </template>
        <template #body-cell-actions="props">
          <q-td :props="props" auto-width>
            <q-btn
              unelevated
              no-caps
              rounded
              color="primary"
              icon="edit_note"
              class="prepare-notice-btn"
              @click.stop="openNoticeDialog(props.row)"
            />
            <!-- :label="noticeDrafts.has(props.row.id) ? 'Edit notice' : 'Prepare NOSA'" -->
          </q-td>
        </template>
      </q-table>
    </q-card>

    <q-dialog v-model="noticeDialog" persistent>
      <q-card class="notice-dialog">
        <q-card-section class="notice-dialog-header">
          <div class="row items-center no-wrap">
            <q-avatar size="46px" class="notice-dialog-icon">
              <q-icon name="description" size="24px" />
            </q-avatar>
            <div class="q-ml-md col">
              <div class="text-h7 text-weight-bold">{{ noticeTypeLabel }}</div>
              <!-- <div class="text-body2 text-grey-7">
                Review the employee details and complete the notice.
              </div> -->
            </div>
            <q-btn
              flat
              round
              dense
              icon="close"
              color="grey-7"
              aria-label="Close"
              @click="closeNoticeDialog"
            />
          </div>
        </q-card-section>

        <q-separator />

        <q-card-section class="notice-dialog-body">
          <div class="employee-summary q-mb-sm">
            <q-avatar color="blue-1" text-color="primary" size="42px">
              {{ noticeForm.name.slice(0, 1) || 'E' }}
            </q-avatar>
            <div class="q-ml-md">
              <div class="text-weight-bold text-grey-9">{{ noticeForm.name || 'Employee' }}</div>
              <div class="text-caption text-grey-7">
                {{ noticeForm.position || 'Position not specified' }}
                <span v-if="noticeForm.pmisNo">· PMIS {{ noticeForm.pmisNo }}</span>
              </div>
            </div>
          </div>

          <div class="form-section-title">Employee information</div>
          <div class="row q-col-gutter-md q-mb-lg">
            <div class="col-12 col-sm-6">
              <q-input v-model="noticeForm.pmisNo" outlined dense readonly label="PMIS No." />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="noticeForm.position" outlined dense readonly label="Position" />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="noticeForm.title" outlined dense label="Title" />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="noticeForm.heading" outlined dense label="Heading" />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="noticeForm.plantilla" outlined dense label="Plantilla" readonly />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="noticeForm.step"
                outlined
                dense
                :label="isNosi ? 'From step' : 'Step'"
                readonly
              />
            </div>
            <div v-if="isNosi" class="col-12 col-sm-6">
              <q-input v-model="noticeForm.nextStep" outlined dense label="To step" />
            </div>
          </div>

          <!-- <div class="form-section-title">
            {{ isNosi ? 'Salary increment' : 'Salary adjustment' }}
          </div> -->
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="noticeForm.previousSalary"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Previous salary"
                prefix="₱"
                readonly
              />
            </div>
            <!-- <div class="col-12 col-sm-6">
              <q-input
                v-model="noticeForm.adjustedSalary"
                outlined
                dense
                type="number"
                min="0"
                step="0.01"
                label="Adjusted salary"
                prefix="₱"
                readonly
              />
            </div> -->

            <div class="col-12 col-sm-6">
              <q-input
                v-model="noticeForm.previousDate"
                outlined
                dense
                type="date"
                label="Previous date"
                readonly
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="noticeForm.effectivityDate"
                outlined
                dense
                type="date"
                label="Effectivity date"
                readonly
              />
            </div>

            <!-- <div class="col-12">
              <q-input
                v-model="noticeForm.remarks"
                outlined
                type="textarea"
                autogrow
                label="Remarks"
                placeholder="Add a reference or additional details"
              />
            </div> -->
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right" class="notice-dialog-actions">
          <!-- <q-btn flat no-caps color="grey-7" label="Cancel" @click="closeNoticeDialog" />
          <q-btn
            unelevated
            no-caps
            rounded
            color="primary"
            icon="save"
            label="Save notice"
            :disable="!noticeForm.effectivityDate"
            @click="saveNoticeDraft"
          /> -->
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="exportPreviewOpen">
      <q-card class="nosa-export column no-wrap">
        <q-card-section class="row items-center justify-between bg-white">
          <div>
            <div class="text-subtitle1 text-weight-bold">
              Preview {{ isNosi ? 'NOSI' : 'NOSA' }} export
            </div>
            <div class="text-caption text-grey-7">
              {{ selectedEmployees.length }} notice{{ selectedEmployees.length === 1 ? '' : 's' }}
              ready to print
            </div>
          </div>
          <div class="row q-gutter-sm">
            <q-btn flat round dense icon="remove" aria-label="Zoom out" @click="zoomOut" />
            <div class="nosa-zoom-readout">{{ Math.round(previewScale * 100) }}%</div>
            <q-btn flat round dense icon="add" aria-label="Zoom in" @click="zoomIn" />
            <q-btn
              flat
              round
              dense
              icon="restart_alt"
              aria-label="Reset zoom"
              @click="previewScale = 0.72"
            />
            <q-btn
              color="primary"
              unelevated
              icon="download"
              label="Download PDF"
              :loading="exportingPdf"
              @click="downloadNoticesPdf"
            />
            <q-btn flat label="Close" @click="exportPreviewOpen = false" />
          </div>
        </q-card-section>

        <q-card-section class="nosa-export-body q-pa-none">
          <main class="nosa-preview-wrap" @wheel="handleWheelZoom">
            <div class="nosa-pages-stack" :style="{ zoom: previewScale }">
              <section
                v-for="employee in selectedEmployees"
                :key="employee.id"
                class="nosa-preview-page official-page"
              >
                <div class="preview-header">
                  <img :src="tagumLogo" class="preview-seal" />
                  <div class="preview-heading">
                    <div class="small-green">REPUBLIC OF THE PHILIPPINES</div>
                    <div class="small-green">PROVINCE OF DAVAO DEL NORTE</div>
                    <div class="city-title">CITY OF TAGUM</div>
                  </div>
                </div>
                <div class="nosa-office-bar">CITY HUMAN RESOURCE MANAGEMENT OFFICE</div>
                <div class="nosa-body-content">
                  <div class="nosa-budget-box">
                    <div>TAGUM CITY BUDGET OFFICE</div>
                    <div>PASSED &amp; REVIEWED</div>
                  </div>

                  <div class="nosa-document-title">{{ documentTitle(employee) }}</div>

                  <div class="nosa-date">
                    Date: <span class="nosa-date-line">{{ formatDate(asOfDate) }}</span>
                  </div>

                  <div class="nosa-addressee">
                    <div class="text-uppercase">
                      {{ noticeFor(employee).name || employee.name }}
                    </div>
                    <div
                      v-if="
                        noticeFor(employee).position ||
                        (employee.designation && employee.designation !== '—')
                      "
                      class="text-uppercase"
                    >
                      {{ noticeFor(employee).position || employee.designation }}
                    </div>
                    <div v-if="employee.office && employee.office !== '—'" class="text-uppercase">
                      {{ employee.office }}
                    </div>
                    <div>Tagum City</div>
                  </div>

                  <div class="nosa-salutation">
                    Dear {{ noticeFor(employee).heading || employee.firstname || 'Employee' }}:
                  </div>

                  <p class="nosa-paragraph">
                    Pursuant to Local Budget Circular No.
                    {{ noticeFor(employee).issuanceReference || '____' }} dated
                    {{
                      noticeFor(employee).issuanceDate
                        ? formatDate(noticeFor(employee).issuanceDate)
                        : '____________'
                    }}, implementing Executive Order No.
                    {{ noticeFor(employee).eoNumber || '____' }} dated
                    {{
                      noticeFor(employee).eoDate
                        ? formatDate(noticeFor(employee).eoDate)
                        : '____________'
                    }}, your {{ payTerm(employee) }} is hereby
                    {{ isNosi ? 'incremented' : 'adjusted' }} effective
                    {{ formatDate(noticeFor(employee).effectivityDate || effectivityDate) }}, as
                    follows:
                  </p>

                  <ol class="nosa-adjustments">
                    <li>
                      <div class="nosa-adjustment-row">
                        <div class="nosa-adjustment-text">
                          {{
                            isNosi ? 'Adjusted monthly basic salary' : adjustedPayLabel(employee)
                          }}
                          effective
                          {{ formatDate(noticeFor(employee).effectivityDate || effectivityDate) }},
                          <br />
                          under the New Salary Schedule; SG
                          {{ noticeFor(employee).plantilla || '____' }}, Step
                          {{
                            isNosi
                              ? noticeFor(employee).nextStep || '____'
                              : noticeFor(employee).step || '____'
                          }}
                        </div>
                        <!-- <span class="nosa-amount-line">
                          ₱ {{ formatMoney(noticeFor(employee).adjustedSalary) }}
                        </span> -->
                      </div>
                    </li>
                    <li>
                      <div class="nosa-adjustment-row">
                        <div class="nosa-adjustment-text">
                          {{ previousPayLabel(employee) }} as of
                          {{ formatDate(previousAsOfDate(noticeFor(employee))) }};
                          <br />
                          SG
                          {{ noticeFor(employee).plantilla || '____' }}, Step
                          {{ noticeFor(employee).step || '____' }}
                        </div>
                        <span class="nosa-amount-line">
                          ₱ {{ formatMoney(noticeFor(employee).previousSalary) }}
                        </span>
                      </div>
                    </li>
                    <li>
                      <div class="nosa-adjustment-row">
                        <div class="nosa-adjustment-text">
                          {{ isNosi ? 'Monthly salary increment' : adjustmentLabel(employee) }}
                          effective
                          {{ formatDate(noticeFor(employee).effectivityDate || effectivityDate) }}
                        </div>
                        <!-- <span class="nosa-amount-line">
                          ₱ {{ formatMoney(salaryDifference(noticeFor(employee))) }}
                        </span> -->
                      </div>
                    </li>
                  </ol>

                  <p class="nosa-paragraph">
                    It is understood that this salary adjustment is subject to usual accounting and
                    auditing rules and regulations, and to appropriate re-adjustment and refund if
                    found not in order.
                  </p>

                  <p v-if="noticeFor(employee).remarks" class="nosa-remarks">
                    <strong>Remarks:</strong> {{ noticeFor(employee).remarks }}
                  </p>

                  <div class="nosa-signature">
                    <div>Very truly yours,</div>
                    <div class="nosa-signatory-name">
                      {{ employee.mayor || 'HEAD OF AGENCY' }}
                    </div>
                  </div>

                  <div class="nosa-footer-details">
                    <div>
                      Position Title :
                      {{
                        noticeFor(employee).title ||
                        noticeFor(employee).position ||
                        (employee.designation !== '—' ? employee.designation : '')
                      }}
                    </div>
                    <div>Salary Grade : {{ noticeFor(employee).plantilla || '____' }}</div>
                    <div v-if="!isCasual(employee)">
                      Item No. FY {{ effectivityYear(noticeFor(employee)) }} Plantilla of Personnel
                      : {{ noticeFor(employee).pmisNo || employee.control_no || '____________' }}
                    </div>
                    <div class="nosa-copy-furnished">Copy Furnished: GSIS</div>
                  </div>
                </div>
              </section>
            </div>
          </main>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import PageTitle from '@/components/common/PageTitle.vue'
import libraryService from '@/services/libraryService'
import lookupService from '@/services/lookupService'
import noticeService from '@/services/noticeService'
import { usePaginatedTable } from '@/composables/usePaginatedTable'
import { PAGINATION_ROWS_PER_PAG_OPTION } from '@/constants/constants'
import tagumLogo from '@/assets/tagumlogo.png'

const props = defineProps({
  mode: {
    type: String,
    default: 'adjustment',
  },
})

const $q = useQuasar()
const isNosi = computed(() => props.mode === 'increment')
const noticeTypeLabel = computed(() =>
  isNosi.value ? 'Notice of Salary Increment' : 'Notice of Salary Adjustment',
)
const pageTitle = computed(() =>
  isNosi.value ? 'Notices of Salary Increment' : 'Notices of Salary Adjustment',
)
const pageSubtitle = computed(() =>
  isNosi.value
    ? 'Prepare NOSI notices for regular employees'
    : 'Prepare NOSA notices for regular and casual employees',
)
const today = new Date().toISOString().slice(0, 10)
const asOfDate = ref(today)
const effectivityDate = ref(today)
const search = ref('')
const office = ref(null)
const employeeStatus = ref('all')
const selectedEmployees = ref([])
const updatingAll = ref(false)
const allOffices = ref([])
const officeOptions = ref([])
const salarySchedules = ref([])
let lookupsLoaded = false
const REGULAR_STATUSES = new Set([
  'REGULAR',
  'PERMANENT',
  'ELECTIVE',
  'CO-TERMINOUS',
  'APPOINTED',
  'TEMPORARY',
])
const REGULAR_SCHEDULE_GROUP = 'REGULAR:ELECTIVE:CO-TERMINOUS:APPOINTED:TEMPORARY'
const CASUAL_STATUSES = new Set(['CASUAL'])
const updatedEmployeeIds = ref(new Set())
const noticeDrafts = ref(new Map())
const noticeDialog = ref(false)
const activeNoticeEmployee = ref(null)
const noticeForm = ref(createEmptyNoticeForm())
const exportPreviewOpen = ref(false)
const loadingPrintDetails = ref(false)
const previewScale = ref(0.72)
const exportingPdf = ref(false)
const autoUpdate = ref(false)
const incrementPeriod = ref(new Date().toISOString().slice(0, 7))
const statusOptions = [
  { label: 'Regular and Casual', value: 'all' },
  { label: 'Regular', value: 'regular' },
  { label: 'Casual', value: 'casual' },
]
const visibleStatusOptions = computed(() =>
  isNosi.value ? statusOptions.filter((option) => option.value === 'regular') : statusOptions,
)

const columns = [
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left', sortable: true },
  { name: 'name', label: 'Full name', field: 'name', align: 'left', sortable: true },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
  { name: 'office', label: 'Office', field: 'office', align: 'left' },
  { name: 'status', label: 'Employee status', field: 'status', align: 'left' },
  { name: 'rate_flag', label: '', field: 'rate_flag', align: 'left' },
  // { name: 'notice_status', label: 'Update status', field: 'notice_status', align: 'left' },
  { name: 'actions', label: '', field: 'actions', align: 'right' },
]

function createEmptyNoticeForm() {
  return {
    pmisNo: '',
    name: '',
    position: '',
    title: '',
    heading: '',
    plantilla: '',
    step: '',
    nextStep: '',
    previousSalary: '',
    adjustedSalary: '',
    previousDate: '',
    effectivityDate: today,
    remarks: '',
  }
}

function mapEmployee(row) {
  const service = row.services || {}
  const controlNo = String(row.control_no ?? row.ControlNo ?? '').trim()
  return {
    ...row,
    id: row.id ?? controlNo,
    control_no: controlNo,
    name:
      row.fullname ||
      [[row.surname], [row.firstname, row.middlename].filter(Boolean).join(' ')]
        .flat()
        .filter(Boolean)
        .join(', '),
    designation: row.designation || service.designation || '—',
    office: service.office || '—',
    status: service.status || '—',
    notice_status: updatedEmployeeIds.value.has(row.id ?? controlNo)
      ? 'Updated'
      : noticeDrafts.value.has(row.id ?? controlNo)
        ? 'Prepared'
        : 'Not updated',
  }
}

function mapPrintDetail(detail) {
  const service = detail.latest_service || {}
  const controlNo = String(detail.control_no ?? '').trim()
  const name =
    detail.name ||
    [[detail.surname], [detail.firstname, detail.middlename].filter(Boolean).join(' ')]
      .flat()
      .filter(Boolean)
      .join(', ')

  return {
    id: controlNo,
    control_no: controlNo,
    name,
    firstname: detail.firstname || '',
    surname: detail.surname || '',
    middlename: detail.middlename || '',
    mayor: detail.mayor || '',
    budgetOfficer: detail.budget_officer || '',
    designation: service.designation || '—',
    office: service.office || '—',
    status: service.status || '—',
    services: {
      ...service,
      plantilla: service.grade || '',
      salary: service.rate_month ?? '',
      monthly_salary: service.rate_month ?? '',
      from_date: service.from_date || '',
      to_date: service.to_date || '',
    },
  }
}

function normalizeKeyPart(value) {
  const str = String(value ?? '').trim()
  if (!str) return ''
  return /^\d+$/.test(str) ? String(Number(str)) : str.toUpperCase()
}

function expandLibraryScheduleRows(rows = []) {
  const expanded = []
  rows.forEach((row) => {
    const status = String(row.Status ?? row.status ?? '').trim()
    const grade = row.Grade ?? row.salary_grade ?? row.grade ?? ''
    const effectivity = row.EffectivityDate ?? row.effectivity_date ?? ''
    const issuanceReference = row.IssuanceReference ?? row.issuance_reference ?? ''
    for (let step = 1; step <= 8; step += 1) {
      const salary = row[`step${step}`]
      if (salary === undefined || salary === null || Number(salary) <= 0) continue
      expanded.push({
        status,
        grade,
        steps: String(step),
        salary: Number(salary),
        effectivityDate: effectivity ? String(effectivity).slice(0, 10) : '',
        issuanceReference: issuanceReference ? String(issuanceReference).trim() : '',
      })
    }
  })
  return expanded
}

function findMatchedSchedule(service = {}) {
  if (!salarySchedules.value.length) return null
  const grade = normalizeKeyPart(service.grade ?? service.plantilla)
  const step = normalizeKeyPart(service.step)
  const status = String(service.status ?? '')
    .trim()
    .toUpperCase()
  if (!grade || !step || !status) return null

  const matchByStatus = (targetStatus) =>
    salarySchedules.value.find(
      (item) =>
        String(item.status || '')
          .trim()
          .toUpperCase() === targetStatus &&
        normalizeKeyPart(item.grade) === grade &&
        normalizeKeyPart(item.steps) === step,
    )

  return (
    matchByStatus(status) ||
    (REGULAR_STATUSES.has(status)
      ? matchByStatus(REGULAR_SCHEDULE_GROUP) ||
        matchByStatus('REGULAR') ||
        matchByStatus('PERMANENT')
      : null)
  )
}

function rateComparisonFor(employee) {
  const service = employee?.services || {}
  const rawRate = service.rate_month ?? service.salary ?? service.monthly_salary
  if (rawRate === '' || rawRate === null || rawRate === undefined) {
    return { flagged: false, currentRate: null, scheduleRate: null }
  }
  const currentRate = Number(rawRate)
  const matched = findMatchedSchedule(service)
  const scheduleRate = matched ? Number(matched.salary) : NaN
  if (!Number.isFinite(currentRate) || !Number.isFinite(scheduleRate)) {
    return { flagged: false, currentRate: null, scheduleRate: null }
  }
  return {
    flagged: Math.round(currentRate * 100) > Math.round(scheduleRate * 100),
    currentRate,
    scheduleRate,
  }
}

async function ensureLookupsLoaded() {
  if (lookupsLoaded) return
  lookupsLoaded = true
  const [officesRes, lookupSchedulesRes, librarySchedulesRes] = await Promise.allSettled([
    lookupService.getOffices(),
    lookupService.getSalarySchedules(),
    libraryService.getSalarySchedules({ per_page: 50 }),
  ])

  if (officesRes.status === 'fulfilled') {
    const officeNames = (officesRes.value.data || [])
      .map((item) => item.description || item.office_name || item.name)
      .filter(Boolean)
    allOffices.value = [...new Set([...allOffices.value, ...officeNames])].sort()
    officeOptions.value = allOffices.value
  }

  const combinedSchedules = []
  if (lookupSchedulesRes.status === 'fulfilled' && Array.isArray(lookupSchedulesRes.value.data)) {
    combinedSchedules.push(...lookupSchedulesRes.value.data)
  }
  if (librarySchedulesRes.status === 'fulfilled') {
    const paginated = librarySchedulesRes.value.data?.data
    const libraryRows = Array.isArray(paginated?.data) ? paginated.data : []
    combinedSchedules.push(...expandLibraryScheduleRows(libraryRows))
  }
  salarySchedules.value = combinedSchedules
}

async function ensureSalarySchedulesForEmployees(employees = []) {
  await ensureLookupsLoaded()
  const missingPairs = new Map()
  employees.forEach((employee) => {
    const service = employee.services || {}
    if (findMatchedSchedule(service)) return
    const grade = String(service.grade ?? service.plantilla ?? '').trim()
    const status = String(service.status ?? '')
      .trim()
      .toUpperCase()
    if (!grade || !status) return
    const candidateStatuses = REGULAR_STATUSES.has(status)
      ? [status, REGULAR_SCHEDULE_GROUP, 'REGULAR', 'PERMANENT']
      : [status]
    candidateStatuses.forEach((candidate) => {
      const key = `${candidate}__${grade}`
      if (!missingPairs.has(key)) missingPairs.set(key, { status: candidate, grade })
    })
  })

  if (!missingPairs.size) return

  const fetched = await Promise.allSettled(
    Array.from(missingPairs.values()).map(({ status, grade }) =>
      libraryService.getSalarySchedule(status, grade),
    ),
  )

  const addedRows = fetched
    .filter((res) => res.status === 'fulfilled' && res.value?.data)
    .map((res) => res.value.data)
  if (addedRows.length) {
    salarySchedules.value = [...salarySchedules.value, ...expandLibraryScheduleRows(addedRows)]
  }
}

function isEligible(status) {
  const value = String(status || '')
    .trim()
    .toUpperCase()
  if (!value || value === '—') return true
  if (isNosi.value || employeeStatus.value === 'regular') return REGULAR_STATUSES.has(value)
  if (employeeStatus.value === 'casual') return CASUAL_STATUSES.has(value)
  return REGULAR_STATUSES.has(value) || CASUAL_STATUSES.has(value)
}

function matchesClientFilters(row) {
  if (!isEligible(row.status)) return false
  if (office.value && row.office !== office.value) return false
  const query = search.value?.trim().toLowerCase()
  if (query) {
    const haystack =
      `${row.control_no || ''} ${row.name || ''} ${row.designation || ''}`.toLowerCase()
    if (!haystack.includes(query)) return false
  }
  return true
}

async function enrichEmployeesWithPrintDetails(employees) {
  const controlNos = employees.map((employee) => employee.control_no).filter(Boolean)
  if (!controlNos.length) return employees

  const response = await noticeService.getNosaPrintDetails(controlNos)
  const detailsByControlNo = new Map(
    (response.data || []).map((detail) => [
      String(detail.control_no ?? '').trim(),
      mapPrintDetail(detail),
    ]),
  )

  return employees.map((employee) => {
    const detail = detailsByControlNo.get(employee.control_no)
    if (!detail) return employee
    return {
      ...employee,
      ...detail,
      name: employee.name || detail.name,
      designation:
        detail.designation && detail.designation !== '—'
          ? detail.designation
          : employee.designation,
    }
  })
}

const { records, pagination, loading, fetchRecords, onRequest } = usePaginatedTable(
  async (params) => {
    if (!isNosi.value) {
      await ensureLookupsLoaded()
    }

    const response = await (isNosi.value
      ? noticeService.listStepIncrements({
          page: params.page,
          per_page: params.per_page,
          search: search.value?.trim() || undefined,
        })
      : noticeService.listNosa({
          page: params.page,
          per_page: params.per_page,
          status: employeeStatus.value || 'all',
        }))
    const payload = response.data
    let rows = (payload.data || []).map(mapEmployee)

    if (!isNosi.value && rows.length) {
      try {
        rows = await enrichEmployeesWithPrintDetails(rows)
        await ensureSalarySchedulesForEmployees(rows)
      } catch (error) {
        // The list route still gives a usable employee list if print details are unavailable.
        console.warn('Unable to enrich NOSA employees with print details.', error)
      }
    }

    const rowOffices = rows.map((row) => row.office).filter((value) => value && value !== '—')
    allOffices.value = [...new Set([...allOffices.value, ...rowOffices])].sort()
    officeOptions.value = allOffices.value

    rows = rows.filter(matchesClientFilters)
    return { ...payload, data: rows, total: payload.total }
  },
  {
    initialPagination: { sortBy: 'name', descending: false, rowsPerPage: 10 },
    immediate: false,
    onError: (err) => {
      $q.notify({
        type: 'negative',
        message: err?.response?.data?.message || 'Unable to load NOSA employees.',
      })
    },
  },
)

function refreshTable() {
  selectedEmployees.value = []
  pagination.value.page = 1
  fetchRecords()
}

function handleAutoUpdate(enabled) {
  if (enabled) updateAllNotices()
}

function filterOffices(value, update) {
  update(() => {
    const query = value.toLowerCase()
    officeOptions.value = allOffices.value.filter((item) => item.toLowerCase().includes(query))
  })
}

function buildNoticeData(employee) {
  const service = employee.services || {}
  const designation = employee.designation === '—' ? '' : employee.designation
  const matchedSchedule = findMatchedSchedule(service)
  return {
    ...createEmptyNoticeForm(),
    pmisNo: employee.control_no || employee.pmid || '',
    name: employee.name || '',
    position: designation,
    title: service.title || designation || '',
    heading: employee.firstname || '',
    plantilla: service.plantilla || service.grade || '',
    step: service.step || '',
    previousSalary: service.salary ?? service.monthly_salary ?? '',
    adjustedSalary: matchedSchedule ? matchedSchedule.salary : '',
    previousDate: service.from_date || '',
    effectivityDate: effectivityDate.value || matchedSchedule?.effectivityDate || today,
    issuanceReference: matchedSchedule?.issuanceReference || '',
  }
}

async function openNoticeDialog(employee) {
  await ensureSalarySchedulesForEmployees([employee])
  activeNoticeEmployee.value = employee
  const savedDraft = noticeDrafts.value.get(employee.id)
  const baseData = buildNoticeData(employee)
  noticeForm.value = savedDraft
    ? { ...savedDraft }
    : { ...baseData, heading: baseData.heading || baseData.name }
  noticeDialog.value = true
}

function closeNoticeDialog() {
  noticeDialog.value = false
  activeNoticeEmployee.value = null
}

// function saveNoticeDraft() {
//   const employee = activeNoticeEmployee.value
//   if (!employee || !noticeForm.value.effectivityDate) return

//   const drafts = new Map(noticeDrafts.value)
//   drafts.set(employee.id, { ...noticeForm.value })
//   noticeDrafts.value = drafts
//   if (!selectedEmployees.value.some((selected) => selected.id === employee.id)) {
//     selectedEmployees.value = [...selectedEmployees.value, employee]
//   }
//   const updatedRows = (records.value.data || []).map((row) => ({
//     ...row,
//     notice_status: updatedEmployeeIds.value.has(row.id)
//       ? 'Updated'
//       : drafts.has(row.id)
//         ? 'Prepared'
//         : 'Not updated',
//   }))
//   records.value.data = updatedRows
//   $q.notify({
//     type: 'positive',
//     icon: 'check_circle',
//     message: `NOSA details saved for ${employee.name} and added to your selection.`,
//   })
//   closeNoticeDialog()
// }

// function selectVisible() {
//   selectedEmployees.value = [...(records.value.data || [])]
// }

async function updateAllNotices() {
  if (updatingAll.value) return

  updatingAll.value = true
  try {
    const statuses =
      employeeStatus.value === 'casual'
        ? ['CASUAL']
        : employeeStatus.value === 'regular'
          ? [REGULAR_SCHEDULE_GROUP]
          : [REGULAR_SCHEDULE_GROUP, 'CASUAL']
    const responses = await Promise.all(
      statuses.map((status) => noticeService.updateAllNosaSalaries(status)),
    )
    const affectedRows = responses.reduce(
      (total, response) => total + Number(response.data?.affected_rows || 0),
      0,
    )

    const updated = new Set(updatedEmployeeIds.value)
    ;(records.value.data || []).forEach((employee) => updated.add(employee.id))
    updatedEmployeeIds.value = updated

    refreshNoticeStatuses(updated)

    $q.notify({
      type: 'positive',
      icon: 'check_circle',
      message: `${affectedRows} employee${affectedRows === 1 ? '' : 's'} updated.`,
    })
    await fetchRecords()
  } catch (error) {
    console.error('Failed to update all NOSA notices:', error)
    $q.notify({
      type: 'negative',
      message:
        error?.response?.data?.message || 'Unable to update all NOSA notices. Please try again.',
    })
  } finally {
    updatingAll.value = false
  }
}

function refreshNoticeStatuses(updated = updatedEmployeeIds.value) {
  records.value.data = records.value.data.map((employee) => ({
    ...employee,
    notice_status: updated.has(employee.id)
      ? 'Updated'
      : noticeDrafts.value.has(employee.id)
        ? 'Prepared'
        : 'Not updated',
  }))
}

function statusColor(status) {
  return REGULAR_STATUSES.has(
    String(status || '')
      .trim()
      .toUpperCase(),
  )
    ? 'positive'
    : 'secondary'
}

function formatDate(value) {
  if (!value) return '______________'
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'long' }).format(
    new Date(`${value}T00:00:00`),
  )
}

function noticeFor(employee) {
  return noticeDrafts.value.get(employee.id) || buildNoticeData(employee)
}

function formatMoney(value) {
  if (value === '' || value === null || value === undefined) return '____________'
  const amount = Number(value)
  return Number.isFinite(amount)
    ? amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '____________'
}

// function salaryDifference(draft) {
//   const hasPrevious =
//     draft.previousSalary !== '' &&
//     draft.previousSalary !== null &&
//     draft.previousSalary !== undefined
//   const hasAdjusted =
//     draft.adjustedSalary !== '' &&
//     draft.adjustedSalary !== null &&
//     draft.adjustedSalary !== undefined
//   if (!hasPrevious || !hasAdjusted) return ''

//   const adjusted = Number(draft.adjustedSalary)
//   const previous = Number(draft.previousSalary)
//   return Number.isFinite(adjusted) && Number.isFinite(previous) ? adjusted - previous : ''
// }

function previousAsOfDate(notice) {
  const eff = notice.effectivityDate || effectivityDate.value
  if (eff) {
    const date = new Date(`${eff}T00:00:00`)
    if (!Number.isNaN(date.getTime())) {
      date.setDate(date.getDate() - 1)
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate(),
      ).padStart(2, '0')}`
    }
  }
  return notice.previousDate || ''
}

function effectivityYear(notice) {
  const eff = notice.effectivityDate || effectivityDate.value || today
  return String(eff).slice(0, 4) || '____'
}

function isCasual(employee) {
  return String(employee.status || '')
    .toLowerCase()
    .includes('casual')
}

function documentTitle(employee) {
  if (isNosi.value) return 'NOTICE OF SALARY INCREMENT'
  return isCasual(employee) ? 'NOTICE OF SALARY / WAGE ADJUSTMENT' : 'NOTICE OF SALARY ADJUSTMENT'
}

function payTerm(employee) {
  return isCasual(employee) ? 'salary/daily wage' : 'salary'
}

function adjustedPayLabel(employee) {
  return isCasual(employee)
    ? 'Monthly basic salary/daily wage rate'
    : 'Adjusted monthly basic salary'
}

function previousPayLabel(employee) {
  return isCasual(employee)
    ? 'Actual monthly basic salary/daily wage rate'
    : 'Actual monthly basic salary'
}

function adjustmentLabel(employee) {
  return isCasual(employee)
    ? 'Monthly salary adjustment/Daily wage adjustment'
    : 'Monthly salary adjustment'
}

function zoomIn() {
  previewScale.value = Math.min(1.25, Number((previewScale.value + 0.1).toFixed(2)))
}

function zoomOut() {
  previewScale.value = Math.max(0.4, Number((previewScale.value - 0.1).toFixed(2)))
}

function handleWheelZoom(event) {
  if (!event.ctrlKey) return
  event.preventDefault()
  previewScale.value = Math.min(
    1.25,
    Math.max(0.4, Number((previewScale.value - event.deltaY * 0.01).toFixed(2))),
  )
}

async function openExportPreview() {
  if (!isNosi.value) {
    loadingPrintDetails.value = true
    try {
      const enriched = await enrichEmployeesWithPrintDetails(selectedEmployees.value)
      await ensureSalarySchedulesForEmployees(enriched)
      selectedEmployees.value = enriched
    } catch (error) {
      console.error('Failed to load NOSA print details:', error)
      $q.notify({ type: 'warning', message: 'Showing the available notice details.' })
    } finally {
      loadingPrintDetails.value = false
    }
  }
  exportPreviewOpen.value = true
}

async function downloadNoticesPdf() {
  const pages = document.querySelectorAll('.nosa-pages-stack .nosa-preview-page')
  if (!pages.length) return

  exportingPdf.value = true
  try {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

    for (let index = 0; index < pages.length; index += 1) {
      const clone = pages[index].cloneNode(true)
      clone.style.cssText = [
        'width:794px',
        'height:1123px',
        'min-height:1123px',
        'margin:0',
        'padding:68px 76px',
        'zoom:1',
        'box-shadow:none',
        'position:absolute',
        'left:-100000px',
        'top:0',
        'overflow:hidden',
      ].join(';')
      document.body.appendChild(clone)

      try {
        await Promise.all(
          Array.from(clone.querySelectorAll('img')).map((image) =>
            image.complete
              ? Promise.resolve()
              : new Promise((resolve) => {
                  image.onload = resolve
                  image.onerror = resolve
                }),
          ),
        )
        const canvas = await html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: 794,
          height: 1123,
          windowWidth: 794,
          windowHeight: 1123,
          logging: false,
        })
        if (index) pdf.addPage('a4', 'portrait')
        pdf.addImage(canvas.toDataURL('image/png', 1), 'PNG', 0, 0, 210, 297, undefined, 'FAST')
      } finally {
        clone.remove()
      }
    }

    pdf.save(`NOSA_Notices_${new Date().toISOString().slice(0, 10)}.pdf`)
  } catch (error) {
    console.error('NOSA PDF export failed:', error)
    $q.notify({ type: 'negative', message: 'Unable to generate the NOSA PDF. Please try again.' })
  } finally {
    exportingPdf.value = false
  }
}

watch(isNosi, () => {
  employeeStatus.value = isNosi.value ? 'regular' : 'all'
  selectedEmployees.value = []
  pagination.value.page = 1
  fetchRecords()
})

watch(incrementPeriod, () => {
  if (!isNosi.value) return
  selectedEmployees.value = []
  pagination.value.page = 1
  fetchRecords()
})

watch([search, office, employeeStatus, asOfDate], () => {
  if (!isNosi.value) refreshTable()
})

fetchRecords().catch(() => {})
</script>

<style scoped>
.nosa-card {
  border-color: rgba(0, 0, 0, 0.1);
}
.rate-flag-badge {
  font-weight: 600;
  padding: 4px 8px;
}
.prepare-notice-btn {
  min-height: 34px;
  padding: 0 12px;
  box-shadow: 0 2px 6px rgba(25, 118, 210, 0.16);
}
.notice-dialog {
  width: 760px;
  max-width: 94vw;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 24px 70px rgba(15, 23, 42, 0.2);
}
.notice-dialog-header {
  padding: 10px 14px;
  background: linear-gradient(135deg, #f3f8ff 0%, #ffffff 78%);
}
.notice-dialog-icon {
  flex: 0 0 auto;
  color: #1976d2;
  background: #e3f0ff;
}
.notice-dialog-body {
  max-height: 70vh;
  overflow-y: auto;
  padding: 14px 24px;
}
.employee-summary {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border: 1px solid #e6edf5;
  border-radius: 12px;
  background: #f8fafc;
}
.form-section-title {
  margin-bottom: 12px;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.notice-dialog-actions {
  padding: 14px 24px;
  background: #fbfcfe;
}
.border-bottom {
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}
:deep(.nosa-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}
:deep(.nosa-table th.q-table--col-auto-width),
:deep(.nosa-table td.q-table--col-auto-width) {
  width: 40px;
  min-width: 40px;
  padding-right: 8px;
  padding-left: 8px;
}
:deep(.nosa-table .q-table--col-auto-width .q-checkbox) {
  transform: scale(0.8);
}
:deep(.nosa-table .q-checkbox__bg) {
  border: 1px solid #cbd5e1;
  background: #fff;
}
:deep(.nosa-table .q-checkbox__inner--truthy .q-checkbox__bg),
:deep(.nosa-table .q-checkbox__inner--indet .q-checkbox__bg) {
  background: var(--q-primary);
  border-color: var(--q-primary);
}
:deep(.nosa-table tbody tr:hover) {
  background: #f8fafc;
}
.effectivity-input {
  width: 185px;
}
.increment-period-input {
  width: 220px;
}
.filter-row {
  width: 100%;
}
.search-field,
.filter-field {
  width: 100%;
}
.search-field :deep(.q-field__control),
.filter-field :deep(.q-field__control) {
  min-height: 40px;
}
.refresh-btn {
  margin-bottom: 2px;
}
.nosa-export {
  width: 1040px;
  max-width: 95vw;
  height: 88vh;
  max-height: 900px;
  overflow: hidden;
}
.nosa-zoom-readout {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  color: #64748b;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.nosa-export-body {
  min-height: 0;
  flex: 1;
  overflow: auto;
  background: #edf1f5;
}
.nosa-preview-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  padding: 32px;
}
.nosa-pages-stack {
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.nosa-preview-page {
  box-sizing: border-box;
  width: 210mm;
  min-height: 297mm;
  padding: 18mm 20mm;
  background: #fff;
  color: #151515;
  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.18);
  font-family: Arial, sans-serif;
  font-size: 12px;
  line-height: 1.4;
}
.nosa-preview-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #08773f;
  text-align: center;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.4px;
}
.nosa-preview-seal {
  width: 54px;
  height: 54px;
  object-fit: contain;
}
.nosa-preview-heading strong {
  display: block;
  font-size: 17px;
  line-height: 1.2;
}

.official-page {
  width: 794px;
  height: 1123px;
  min-height: 1123px;
  padding: 35px 40px 22px;
  font-size: 10px;
}

.nosa-office-bar {
  position: relative;
  z-index: 1;
  height: 27px;
  margin-top: -59px;
  padding-left: 160px;
  display: flex;
  align-items: center;
  background: #008000;
  color: #ffffff;
  font-size: 17px;
  font-weight: 900;
  line-height: 1;
}

.nosa-body-content {
  padding: 12px 34px 0;
  font-family: 'Times New Roman', Times, Georgia, serif;
  font-size: 13px;
  line-height: 1.5;
  color: #111;
}

.nosa-budget-box {
  width: 220px;
  min-height: 62px;
  margin: 4px 0 10px auto;
  padding: 4px 8px;
  border: 1px solid #222;
  font-family: Arial, sans-serif;
  font-size: 9px;
  line-height: 1.3;
}

.nosa-document-title {
  margin: 8px 0 18px;
  font-size: 18px;
  font-weight: 700;
  text-align: center;
  letter-spacing: 0.3px;
}
.nosa-date {
  margin: 14px 0 22px;
  text-align: right;
}
.nosa-date-line {
  display: inline-block;
  min-width: 170px;
  border-bottom: 1px solid #222;
  text-align: center;
  padding: 0 6px 1px;
}
.nosa-addressee {
  min-height: 60px;
  margin-bottom: 18px;
  line-height: 1.45;
}
.nosa-salutation {
  margin-bottom: 12px;
}
.nosa-paragraph {
  margin: 0 0 14px;
  text-indent: 36px;
  text-align: justify;
}
.nosa-adjustments {
  margin: 10px 0 14px;
  padding-left: 52px;
}
.nosa-adjustments li {
  margin: 12px 0;
  padding-left: 6px;
}
.nosa-adjustment-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}
.nosa-adjustment-text {
  flex: 1;
}
.nosa-amount-line {
  flex: 0 0 130px;
  border-bottom: 1px solid #222;
  text-align: right;
  font-weight: 700;
  padding-bottom: 1px;
  white-space: nowrap;
}
.nosa-remarks {
  margin: 8px 0 12px;
}
.nosa-signature {
  width: 240px;
  margin: 34px 16px 36px auto;
  text-align: center;
}
.nosa-signatory-name {
  margin-top: 56px;
  font-weight: 700;
  text-transform: uppercase;
}
.nosa-footer-details {
  margin-top: 24px;
  font-size: 12px;
  line-height: 1.5;
}
.nosa-copy-furnished {
  margin-top: 16px;
}

.official-page .preview-header {
  position: relative;
  height: 115px;
}
.official-page .preview-seal {
  position: absolute;
  left: 50px;
  top: -5px;
  z-index: 2;
  width: 98px;
  height: 98px;
  object-fit: contain;
  background: #fff;
  box-sizing: border-box;
}
.official-page .preview-heading {
  position: relative;
  z-index: 2;
  margin-left: 160px;
  padding-top: 15px;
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

@media (max-width: 760px) {
  .nosa-preview-wrap {
    align-items: flex-start;
    padding: 16px;
  }
  .nosa-preview-page {
    transform-origin: top left;
    transform: scale(0.62);
    margin-bottom: -112mm;
  }
}
</style>
