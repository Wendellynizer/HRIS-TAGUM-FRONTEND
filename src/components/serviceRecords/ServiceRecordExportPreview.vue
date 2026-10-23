<template>
  <q-dialog
    :model-value="modelValue"
    maximized
    transition-show="slide-up"
    transition-hide="slide-down"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="export-modal column no-wrap">
      <q-card-section class="export-modal-header row items-center justify-between">
        <div>
          <div class="text-subtitle1 text-weight-bold">Export Service Record</div>
          <div class="text-caption text-grey-7">
            {{ exportRows.length }} records ready for PDF · {{ totalPages }}
            {{ totalPages === 1 ? 'page' : 'pages' }}
          </div>
        </div>
        <div class="row items-center q-gutter-sm">
          <q-btn flat color="grey-8" label="Close" @click="closePreview" />
          <q-btn
            unelevated
            color="primary"
            icon="download"
            label="Download PDF"
            :loading="exportingPdf"
            @click="downloadExportPdf"
          />
        </div>
      </q-card-section>

      <q-card-section class="export-modal-body row no-wrap q-pa-none">
        <aside class="export-sidebar">
          <div class="settings-title">Settings</div>
          <q-btn-toggle
            v-model="settings.salaryBasis"
            spread
            dense
            no-caps
            toggle-color="primary"
            color="white"
            text-color="grey-8"
            :options="[
              { label: 'Salary:', disable: true },
              { label: 'Daily', value: 'day' },
              { label: 'Monthly', value: 'month' },
              { label: 'Yearly', value: 'year' },
            ]"
          />
          <q-input v-model="settings.givenName" outlined dense label="Given Name" class="q-mt-sm" />
          <q-input v-model="settings.middleName" outlined dense label="Middle Name" />
          <q-input v-model="settings.surname" outlined dense label="Surname" />
          <q-input
            v-model="settings.reportDate"
            outlined
            dense
            type="date"
            label="Report Date"
            class="q-mt-sm"
          />
          <q-input v-model="settings.orNo" outlined dense label="O.R. No." />
          <q-input v-model="settings.amount" outlined dense label="Amount" />
          <q-input v-model="settings.orDate" outlined dense type="date" label="O.R. Date" />
          <q-input v-model="settings.purpose" outlined dense label="Purpose" class="q-mt-sm" />
          <q-input v-model="settings.certifierName" outlined dense label="Certified By" />
          <q-input v-model="settings.certifierTitle" outlined dense label="Position" />
          <q-input v-model="settings.certifierChrm" outlined dense label="CHRM Position" />
          <div class="settings-title q-mt-md">Visible Rows</div>
          <q-toggle v-model="settings.useFilteredRows" dense label="Use current filters" />
        </aside>

        <main
          class="export-preview-wrap"
          ref="previewWrapRef"
          @wheel="handleWheelZoom"
          @touchstart="handleTouchStart"
          @touchmove="handleTouchMove"
        >
          <div class="zoom-controls">
            <q-btn round dense unelevated color="grey-8" icon="remove" size="sm" @click="zoomOut" />
            <div class="zoom-readout">{{ Math.round(previewScale * 100) }}%</div>
            <q-btn round dense unelevated color="grey-8" icon="add" size="sm" @click="zoomIn" />
            <q-btn
              round
              dense
              unelevated
              color="grey-8"
              icon="restart_alt"
              size="sm"
              @click="previewScale = 1"
            />
          </div>

          <!-- All pages live inside one zoomed stack so zoom/pinch affects every page equally -->
          <div class="pages-stack" :style="{ zoom: previewScale }" @dblclick="previewScale = 1">
            <div
              v-for="(pageRows, pageIdx) in pages"
              :key="`page-${pageIdx}`"
              class="service-record-preview"
            >
              <div class="preview-header">
                <img :src="tagumLogo" alt="City of Tagum Seal" class="preview-seal" />
                <div class="preview-heading">
                  <div class="small-green">REPUBLIC OF THE PHILIPPINES</div>
                  <div class="small-green">PROVINCE OF DAVAO DEL NORTE</div>
                  <div class="city-title">CITY OF TAGUM</div>
                </div>
              </div>

              <div class="office-bar">CITY HUMAN RESOURCE MANAGEMENT OFFICE</div>
              <div class="preview-title">SERVICE RECORD</div>
              <div class="preview-subtitle">( To be accomplished by employer )</div>

              <div class="bio-grid">
                <div class="bio-label text-[11px]">NAME</div>
                <div class="bio-line">{{ settings.surname }}</div>
                <div class="bio-line">{{ settings.givenName }}</div>
                <div class="bio-line">{{ settings.middleName }}</div>
                <div></div>
                <div class="bio-caption">( Surname )</div>
                <div class="bio-caption">( Given Name )</div>
                <div class="bio-caption">( Middle Name )</div>
              </div>
              <div class="bio-desc1">*If married woman give also full maiden name</div>

              <div class="bio-birth">
                <div class="bio-label text-[11px]">BIRTH</div>
                <div class="bio-line">{{ exportEmployee.birthdate }}</div>
                <div class="bio-line">{{ exportEmployee.birthplace }}</div>
                <div></div>
                <div class="bio-caption">( Date )</div>
                <div class="bio-caption">( Place )</div>
              </div>
              <div class="bio-desc">
                *Data herein should be checked from birth or baptismal certificate or some other
                reliable documents
              </div>

              <p class="cert-text">{{ settings.note }}</p>

              <div class="record-content">
                <div class="table-wrap">
                  <table class="export-table">
                    <colgroup>
                      <col class="col-from" />
                      <col class="col-to" />
                      <col class="col-designation" />
                      <col class="col-status" />
                      <col class="col-salary" />
                      <col class="col-station" />
                      <col class="col-branch" />
                      <col class="col-wopay" />
                      <col class="col-sepdate" />
                      <col class="col-sepcause" />
                    </colgroup>
                    <thead>
                      <tr>
                        <th colspan="2">SERVICE<br /><span>Inclusive Dates</span></th>
                        <th colspan="3">RECORD OF APPOINTMENT</th>
                        <th colspan="2">OFFICE/ENTITY/DIVISION</th>
                        <th>LV/ABS</th>
                        <th colspan="2">SEPARATION</th>
                      </tr>
                      <tr>
                        <th>From</th>
                        <th>To</th>
                        <th>Designation</th>
                        <th>Status</th>
                        <th>{{ salaryColumnLabel }}</th>
                        <th>Station/Place</th>
                        <th>Branch</th>
                        <th>W/o Pay</th>
                        <th>Date</th>
                        <th>Cause</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr
                        v-for="(row, idx) in pageRows"
                        :key="row.__filler ? `filler-${pageIdx}-${idx}` : getServiceRowKey(row)"
                        :class="{ 'filler-row': row.__filler }"
                      >
                        <td>
                          {{
                            row.__filler
                              ? ''
                              : shortDate(serviceValue(row, ['from_date', 'FromDate']))
                          }}
                        </td>
                        <td>
                          {{
                            row.__filler ? '' : shortDate(serviceValue(row, ['to_date', 'ToDate']))
                          }}
                        </td>
                        <td>
                          {{
                            cellValue(row, [
                              'designation',
                              'Designation',
                              'desig_code',
                              'DesigCode',
                            ])
                          }}
                        </td>
                        <td>
                          {{ cellValue(row, ['status', 'Status', 'stat_code', 'StatCode']) }}
                        </td>
                        <td class="text-right text-weight-bold">
                          {{ rowSalary(row) }}
                        </td>
                        <td>
                          {{ cellValue(row, ['office', 'Office', 'off_code', 'OffCode']) }}
                        </td>
                        <td>
                          {{ cellValue(row, ['branch', 'Branch', 'bran_code', 'BranCode']) }}
                        </td>
                        <td>
                          {{
                            cellValue(row, ['lv_remarks', 'LVRemarks'], row.__filler ? '' : 'NONE')
                          }}
                        </td>
                        <td>
                          {{
                            row.__filler
                              ? ''
                              : shortDate(serviceValue(row, ['sep_date', 'SepDate']))
                          }}
                        </td>
                        <td>{{ cellValue(row, ['sep_cause', 'SepCause']) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div class="circular-note">
                  Issued in compliance with Executive Order No. 54 dated August 10, 1954, and in
                  accordance with Circular No. 58, dated August 10, 1954 of the System.
                </div>

                <div class="preview-footer">
                  <div class="footer-left">
                    <div>
                      O.R. No. <strong>{{ settings.orNo }}</strong>
                    </div>
                    <div>
                      Amount: <strong>{{ settings.amount }}</strong>
                    </div>
                    <div>
                      Date: <strong>{{ longDate(settings.orDate) }}</strong>
                    </div>
                  </div>
                  <div class="certified-heading">CERTIFIED CORRECT</div>
                  <div class="certifier-block">
                    <strong>{{ settings.certifierName }}</strong>
                    <span>{{ settings.certifierTitle }}</span>
                    <span>{{ settings.certifierChrm }}</span>
                  </div>
                  <div class="purpose-row">
                    <div>PURPOSE:</div>
                    <span>
                      <strong>{{ settings.purpose }}</strong>
                      <em>{{ longDate(settings.reportDate) }}</em>
                    </span>
                  </div>
                </div>

                <div class="page-number">Page {{ pageIdx + 1 }} of {{ totalPages }}</div>
              </div>
            </div>
          </div>
        </main>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import tagumLogo from '@/assets/tagumlogo.png'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true,
  },
  filteredRows: {
    type: Array,
    default: () => [],
  },
  allRows: {
    type: Array,
    default: () => [],
  },
  employee: {
    type: Object,
    default: () => ({}),
  },
})

const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()

const settings = reactive(createDefaultSettings())

const previewWrapRef = ref(null)
const previewScale = ref(1)
const exportingPdf = ref(false)
const MIN_SCALE = 0.5
const MAX_SCALE = 2.5

function clampScale(value) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value))
}

function handleWheelZoom(e) {
  if (!e.ctrlKey) return // trackpad pinch and ctrl+scroll both set ctrlKey; plain scroll passes through untouched
  e.preventDefault()
  previewScale.value = clampScale(previewScale.value - e.deltaY * 0.01)
}

let pinchStartDistance = 0
let pinchStartScale = 1

function getTouchDistance(touches) {
  const [a, b] = touches
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}

function handleTouchStart(e) {
  if (e.touches.length === 2) {
    pinchStartDistance = getTouchDistance(e.touches)
    pinchStartScale = previewScale.value
  }
}

function handleTouchMove(e) {
  if (e.touches.length === 2) {
    e.preventDefault()
    const ratio = getTouchDistance(e.touches) / pinchStartDistance
    previewScale.value = clampScale(pinchStartScale * ratio)
  }
}

const ZOOM_STEP = 0.1
function zoomIn() {
  previewScale.value = clampScale(previewScale.value + ZOOM_STEP)
}
function zoomOut() {
  previewScale.value = clampScale(previewScale.value - ZOOM_STEP)
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      previewScale.value = 1
      settings.givenName = props.employee?.Firstname || props.employee?.firstname || ''
      settings.middleName = props.employee?.Middlename || props.employee?.middlename || ''
      settings.surname = props.employee?.Surname || props.employee?.surname || ''
    }
  },
)

const exportRows = computed(() => (settings.useFilteredRows ? props.filteredRows : props.allRows))
const exportEmployee = computed(() => ({
  surname: props.employee?.Surname || props.employee?.surname || '',
  givenName: props.employee?.Firstname || props.employee?.firstname || '',
  middleName: props.employee?.Middlename || props.employee?.middlename || '',
  birthdate: longDate(
    props.employee?.birthdate || props.employee?.BirthDate || props.employee?.birthDate || '',
  ),
  birthplace:
    props.employee?.birth_place || props.employee?.BirthPlace || props.employee?.birthPlace || '',
}))

// repeats the exact same header/note/footer/page-number layout.
const ROWS_PER_PAGE = 21

// Splits the export rows into fixed-size pages.
const pages = computed(() => {
  const rows = exportRows.value
  const chunks = []

  if (rows.length === 0) {
    chunks.push([])
  } else {
    for (let i = 0; i < rows.length; i += ROWS_PER_PAGE) {
      chunks.push(rows.slice(i, i + ROWS_PER_PAGE))
    }
  }

  return chunks.map((chunk) => {
    const fillerCount = ROWS_PER_PAGE - chunk.length
    const fillers = Array.from({ length: fillerCount }, () => ({ __filler: true }))
    return [...chunk, ...fillers]
  })
})

const totalPages = computed(() => pages.value.length)

function createDefaultSettings() {
  return {
    givenName: props.employee?.Firstname || props.employee?.firstname || '',
    middleName: props.employee?.Middlename || props.employee?.middlename || '',
    surname: props.employee?.Surname || props.employee?.surname || '',
    reportDate: new Date().toISOString().split('T')[0],
    purpose: 'RECORDS UPDATE',
    orNo: '',
    amount: '0.00',
    orDate: new Date().toISOString().split('T')[0],
    certifierName: 'JANYLENE A. PALERMO, MM',
    certifierTitle: 'Chief or Head of Office',
    certifierChrm: 'City Human Resource Management Officer',
    note: 'This is to certify that employee name herein above actually rendered services in this office as shown by the service record below, each line of which is supported by appointment and other papers actually issued by this office and approved by the authorities concerned:',
    useFilteredRows: true,
    salaryBasis: 'year', // 'day' | 'month' | 'year'P
  }
}

function closePreview() {
  emit('update:modelValue', false)
}

const SALARY_FIELD_MAP = {
  day: ['daily_rate', 'rate_day', 'daily', 'rateDay', 'RateDay'],
  month: ['monthly_rate', 'rate_mon', 'rate_month', 'monthly', 'salary', 'RateMon'],
  year: ['annual_rate', 'rate_year', 'rate_annual', 'annual', 'RateYear'],
}

const salaryColumnLabel = computed(() => {
  return { day: 'Salary/Day', month: 'Salary/Month', year: 'Salary/Year' }[settings.salaryBasis]
})

function rowSalary(row) {
  if (row?.__filler) return ''
  const fields = SALARY_FIELD_MAP[settings.salaryBasis] || SALARY_FIELD_MAP.year
  return moneyLabel(serviceValue(row, fields))
}

async function downloadExportPdf() {
  const sources = document.querySelectorAll('.pages-stack .service-record-preview')
  if (!sources.length) {
    $q.notify({
      type: 'negative',
      icon: 'error',
      message: 'Unable to find the service record preview.',
      position: 'top',
      timeout: 2500,
    })
    return
  }

  try {
    exportingPdf.value = true
    $q.loading.show({
      message: `Generating Service Record PDF (${sources.length} page${
        sources.length > 1 ? 's' : ''
      })...`,
    })

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    })

    // Render every page in the stack (same structure/spacing/margins as the
    // live preview) and add each as its own page in the PDF, in order.
    for (let i = 0; i < sources.length; i++) {
      const source = sources[i]
      const clone = source.cloneNode(true)

      // The preview is fixed to A4 portrait CSS dimensions.
      clone.style.width = '794px'
      clone.style.height = '1123px'
      clone.style.minHeight = '1123px'
      clone.style.margin = '0'
      clone.style.padding = '35px 40px 22px'
      clone.style.zoom = '1'
      clone.style.boxShadow = 'none'
      clone.style.position = 'absolute'
      clone.style.left = '-100000px'
      clone.style.top = '0'
      clone.style.transform = 'none'
      clone.style.overflow = 'hidden'

      let canvas
      try {
        document.body.appendChild(clone)

        // Wait for the cloned logo/images to finish loading before rendering.
        const images = Array.from(clone.querySelectorAll('img'))
        await Promise.all(
          images.map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise((resolve) => {
                  img.onload = resolve
                  img.onerror = resolve
                }),
          ),
        )

        canvas = await html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: 794,
          height: 1123,
          windowWidth: 794,
          windowHeight: 1123,
          logging: false,
        })
      } finally {
        clone.remove()
      }

      const imageData = canvas.toDataURL('image/png', 1.0)

      if (i > 0) {
        pdf.addPage('a4', 'portrait')
      }
      pdf.addImage(imageData, 'PNG', 0, 0, 210, 297, undefined, 'FAST')
    }

    const employeeName = [
      exportEmployee.value.surname,
      exportEmployee.value.givenName,
      exportEmployee.value.middleName,
    ]
      .filter(Boolean)
      .join(' ')

    const safeFileName =
      employeeName.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Service_Record'

    downloadPdfBlob(pdf.output('blob'), `${safeFileName}_Service_Record.pdf`)
  } catch (error) {
    console.error('Service Record PDF export failed:', error)

    $q.notify({
      type: 'negative',
      icon: 'error',
      message: 'Unable to generate the PDF. Please try again.',
      position: 'top',
      timeout: 3000,
    })
  } finally {
    exportingPdf.value = false
    $q.loading.hide()
  }
}

function downloadPdfBlob(blob, fileName) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function getServiceRowKey(row) {
  return row?.id || row?.service_id || row?.ServiceID || row?.pmid || row?.PMID
}

function serviceValue(row, fields) {
  const fieldList = Array.isArray(fields) ? fields : [fields]
  return fieldList
    .map((field) => row?.[field])
    .find((value) => value !== null && value !== undefined)
}

// Wraps serviceValue so filler rows always render blank instead of falling
// back to a placeholder like "NONE" bleeding into empty printed lines.
function cellValue(row, fields, fallback = '') {
  if (row?.__filler) return ''
  const value = serviceValue(row, fields)
  return value === null || value === undefined || value === '' ? fallback : value
}

function shortDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: '2-digit',
  })
}

function longDate(value) {
  if (!value) return ''
  const [year, month, day] = String(value).split('-').map(Number)
  if (!year || !month || !day) return ''
  const date = new Date(year, month - 1, day) // local time, no UTC shift
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function moneyLabel(value) {
  const amount = Number(value || 0)
  if (!amount) return ''
  return `P ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}
</script>

<style scoped>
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
  color: #1976d2;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}

.export-preview-wrap {
  position: relative;
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 24px;
  touch-action: none;
}

.zoom-controls {
  position: sticky;
  top: 0;
  left: 100%;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
  margin-bottom: 12px;
  padding: 6px 10px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.18);
}

.zoom-readout {
  min-width: 40px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: #37474f;
}

/* Holds every printed page stacked vertically. Zoom is applied here once
   so all pages scale together instead of independently. */
.pages-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}

.service-record-preview {
  width: 794px;
  height: 1123px;
  min-height: 1123px;
  flex-shrink: 0;
  margin: 0 auto;
  padding: 35px 40px 22px;
  color: #000000;
  background: #ffffff;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10px;
}

.preview-header {
  position: relative;
  height: 115px;
}

.preview-seal {
  position: absolute;
  left: 50px;
  top: -5px;
  z-index: 2;
  width: 98px;
  height: 98px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 0%;
  box-sizing: border-box;
}

.preview-heading {
  position: relative;
  z-index: 2;
  margin-left: 160px;
  padding-top: 15px;
  width: auto;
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

.bio-desc {
  align-items: right;
  right: 0;
  align-items: end;
  font-weight: 500;
  margin-left: 43%;
  font-size: 9px;
}

.bio-desc1 {
  align-items: right;
  right: 0;
  align-items: end;
  font-weight: 500;
  margin-left: 73%;
  font-size: 9px;
}

.bio-grid {
  display: grid;
  grid-template-columns: 40px 1fr 1fr 1fr;
  gap: 4px 8px;
  align-items: end;
  font-weight: 700;
}

.bio-birth {
  display: grid;
  grid-template-columns: 40px 1fr 1fr;
  gap: 4px 8px;
  align-items: end;
  font-weight: 700;
}

.bio-line {
  min-height: 15px;
  border-bottom: 1px solid #000000;
  text-align: center;
  text-transform: uppercase;
  font-size: 11px;
}

.bio-caption {
  text-align: center;
  font-weight: 400;
  font-size: 11px;
}

.cert-text {
  width: 98%;
  margin: 0 auto 5px;
  text-align: justify;
  font-weight: 700;
  line-height: 1.3;
  text-indent: 40px;
  font-size: 11px;
}

.record-content {
  display: flex;
  flex-direction: column;
  height: 750px;
  min-height: 740px;
}

.table-wrap {
  flex: 1 1 auto;
  min-height: 0;
}

.export-table {
  width: 100%;
  max-height: 70%;
  border-collapse: collapse;
  table-layout: fixed;
}

.col-from {
  width: 6.5%;
}
.col-to {
  width: 6.5%;
}
.col-designation {
  width: 25%;
}
.col-status {
  width: 7%;
}
.col-salary {
  width: 10%;
}
.col-station {
  width: 18%;
}
.col-branch {
  width: 12%;
}
.col-wopay {
  width: 10%;
}
.col-sepdate {
  width: 6.5%;
}
.col-sepcause {
  width: 12%;
}

.export-table th {
  padding: 2px 1.5px;
  text-align: center;
  vertical-align: middle;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.export-table td {
  padding: -4px 1px;
  text-align: center;
  vertical-align: middle;
  line-height: 1;
  overflow-wrap: anywhere;
}

/* Keep the complete grid in the table header. */
.export-table thead th {
  border: 1px solid #000000;
}

/* Service-record body: vertical column lines only.
   No horizontal lines between individual records. */
.export-table tbody td {
  border-left: 1px solid #000000;
  border-right: 1px solid #000000;
  border-top: 0;
  border-bottom: 0;
}

/* Close the bottom of the table without adding row separators. */
.export-table tbody tr:last-child td {
  border-bottom: 1px solid #000000;
}

.export-table thead {
  height: 30px;
}

.export-table tbody tr {
  height: 24px;
}

.export-table th {
  font-size: 8px;
  font-weight: 900;
}

.export-table th span,
.export-table td {
  font-size: 8px;
}

.circular-note {
  flex: 0 0 auto;
  margin-top: 8px;
  text-align: left;
  text-indent: 40px;
  font-size: 11px;
  line-height: 1.25;
  font-weight: 700;
}

.preview-footer {
  flex: 0 0 auto;
  display: grid;
  gap: 15px;
  margin-top: 8px;
  font-size: 10px;
}

.footer-left {
  min-width: 0;
}

.purpose-row {
  grid-column: 1;
  grid-row: 2;
  display: grid;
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

.certified-heading {
  grid-column: 2;
  grid-row: 1;
  text-align: left;
  margin-top: 25px;
  font-size: 11px;
  font-weight: 900;
}

.certifier-block {
  grid-column: 2;
  text-align: center;
  font-weight: 900;
}

.certifier-block strong {
  display: block;
  margin-top: 22px;
  border-bottom: 1px solid #000000;
}

.certifier-block span {
  display: block;
  font-size: 10px;
}

.page-number {
  flex: 0 0 auto;
  margin-top: 14px;
  text-align: center;
  font-size: 10px;
  font-weight: 700;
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
    width: 794px;
    height: 1123px;
    min-height: 1123px;
    margin: 0;
  }
}
</style>
