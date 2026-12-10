<template>
  <q-dialog
    :model-value="modelValue"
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
                <div class="bio-label">NAME</div>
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
                <div class="bio-label">BIRTH</div>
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
                        <th colspan="2">SERVICE</th>
                        <th colspan="3">RECORD OF APPOINTMENT</th>
                        <th colspan="2">OFFICE/ENTITY/DIVISION</th>
                        <th>LV/ABS</th>
                        <th colspan="2">SEPARATION</th>
                      </tr>
                      <tr>
                        <th colspan="2">Inclusive Dates</th>
                        <th>Designation</th>
                        <th>Status</th>
                        <th>{{ salaryColumnLabel }}</th>
                        <th rowspan="2">Station/Place<br />of Assignment</th>
                        <th>Branch</th>
                        <th>W/o Pay</th>
                        <th>Date</th>
                        <th>Cause</th>
                      </tr>
                      <tr>
                        <th>From</th>
                        <th>To</th>
                        <th colspan="3"></th>
                        <th></th>
                        <th></th>
                        <th colspan="2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      <template
                        v-for="(row, idx) in pageRows"
                        :key="row.__filler ? `filler-${pageIdx}-${idx}` : getServiceRowKey(row)"
                      >
                        <tr :class="{ 'filler-row': row.__filler }">
                          <td>
                            {{
                              row.__filler
                                ? ''
                                : shortDate(serviceValue(row, ['from_date', 'FromDate']))
                            }}
                          </td>
                          <td>
                            {{
                              row.__filler
                                ? ''
                                : shortDate(serviceValue(row, ['to_date', 'ToDate']))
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
                          <td class="status-cell">{{ shortServiceStatus(row) }}</td>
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
                              cellValue(
                                row,
                                ['lv_remarks', 'LVRemarks'],
                                row.__filler ? '' : 'NONE',
                              )
                            }}
                          </td>
                          <td>
                            {{
                              row.__filler || serviceTermNote(row)
                                ? ''
                                : shortDate(
                                    serviceValue(row, [
                                      'separation_date',
                                      'sep_date',
                                      'SepDate',
                                      'sepDate',
                                    ]),
                                  )
                            }}
                          </td>
                          <td>
                            {{
                              serviceTermNote(row)
                                ? ''
                                : cellValue(row, [
                                    'separation_cause',
                                    'sep_cause',
                                    'SepCause',
                                    'sepCause',
                                  ])
                            }}
                          </td>
                        </tr>
                        <tr v-if="serviceTermNote(row)" class="term-row">
                          <td v-for="column in 7" :key="column"></td>
                          <td colspan="3">
                            <span>{{ serviceTermNote(row) }}</span>
                          </td>
                        </tr>
                      </template>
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
import { serviceRecordRates } from '@/utils/serviceRecordRates'
import tagumLogo from '@/assets/tagumlogo.png'
import {
  serviceEmployeeMiddleName,
  chronologicalServiceRows,
  shortServiceStatus,
  serviceTermNote,
} from '@/utils/serviceRecordExport'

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
      settings.middleName = serviceEmployeeMiddleName(props.employee)
      settings.surname = props.employee?.Surname || props.employee?.surname || ''
    }
  },
)

// Employee details can arrive after the dialog has opened.
watch(
  () => serviceEmployeeMiddleName(props.employee),
  (middleName) => {
    if (props.modelValue) settings.middleName = middleName
  },
)

const exportRows = computed(() =>
  chronologicalServiceRows(settings.useFilteredRows ? props.filteredRows : props.allRows),
)
const exportEmployee = computed(() => ({
  surname: props.employee?.Surname || props.employee?.surname || '',
  givenName: props.employee?.Firstname || props.employee?.firstname || '',
  middleName: serviceEmployeeMiddleName(props.employee),
  birthdate: longDate(
    props.employee?.birthdate || props.employee?.BirthDate || props.employee?.birthDate || '',
  ),
  birthplace:
    props.employee?.birth_place || props.employee?.BirthPlace || props.employee?.birthPlace || '',
}))

// Reserve room for wrapped cells on the Letter form, including the footer.
const ROWS_PER_PAGE = 21
const BODY_HEIGHT = 420

function estimatedRowHeight(row) {
  const columns = [
    [['designation', 'Designation', 'desig_code', 'DesigCode'], 24],
    [['office', 'Office', 'off_code', 'OffCode'], 19],
    [['branch', 'Branch', 'bran_code', 'BranCode'], 12],
    [['lv_remarks', 'LVRemarks'], 8],
    [['separation_cause', 'sep_cause', 'SepCause', 'sepCause'], 11],
  ]
  const lines = Math.max(
    ...columns.map(([fields, width]) =>
      Math.ceil(String(serviceValue(row, fields) || '').length / width),
    ),
  )
  return Math.max(20, lines * 11 + 6) + (serviceTermNote(row) ? 26 : 0)
}

// Keep short records compact while allowing long appointments to wrap.
const pages = computed(() => {
  const rows = exportRows.value
  const chunks = []
  let chunk = []
  let usedHeight = 0
  for (const row of rows) {
    const height = estimatedRowHeight(row)
    if (chunk.length && (usedHeight + height > BODY_HEIGHT || chunk.length === ROWS_PER_PAGE)) {
      chunks.push(chunk)
      chunk = []
      usedHeight = 0
    }
    chunk.push(row)
    usedHeight += height
  }
  if (chunk.length || !chunks.length) chunks.push(chunk)
  return chunks.map((chunk) => {
    // One flexible blank row extends the column rules to the bottom of the form.
    return [...chunk, { __filler: true }]
  })
})

const totalPages = computed(() => pages.value.length)

function createDefaultSettings() {
  return {
    givenName: props.employee?.Firstname || props.employee?.firstname || '',
    middleName: serviceEmployeeMiddleName(props.employee),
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

const salaryColumnLabel = computed(() => {
  return { day: 'Salary/Day', month: 'Salary/Month', year: 'Salary/Year' }[settings.salaryBasis]
})

function rowSalary(row) {
  if (row?.__filler) return ''
  const key = { day: 'daily_rate', month: 'monthly_rate', year: 'annual_rate' }[
    settings.salaryBasis
  ]
  return moneyLabel(serviceRecordRates(row)[key])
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
      format: 'letter',
    })

    // Render every page in the stack (same structure/spacing/margins as the
    // live preview) and add each as its own page in the PDF, in order.
    for (let i = 0; i < sources.length; i++) {
      const source = sources[i]
      const clone = source.cloneNode(true)

      // Match the reference's US Letter page at 96 CSS pixels per inch.
      clone.style.width = '816px'
      clone.style.height = '1056px'
      clone.style.minHeight = '1056px'
      clone.style.margin = '0'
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
        await document.fonts.ready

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
          scale: 3,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: 816,
          height: 1056,
          windowWidth: 816,
          windowHeight: 1056,
          logging: false,
        })
      } finally {
        clone.remove()
      }

      const imageData = canvas.toDataURL('image/png', 1.0)

      if (i > 0) {
        pdf.addPage('letter', 'portrait')
      }
      pdf.addImage(imageData, 'PNG', 0, 0, 215.9, 279.4, undefined, 'FAST')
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
    .find((value) => value !== null && value !== undefined && value !== '')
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
  width: 1280px;
  max-width: calc(100vw - 48px);
  height: 90vh;
  max-height: calc(100vh - 48px);
  border-radius: 12px;
  overflow: hidden;
  background: #eef2f7;
}

.export-modal-header {
  flex-shrink: 0;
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
  color: #004d25;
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

/* US Letter, matching the supplied service-record form. */
.service-record-preview {
  box-sizing: border-box;
  width: 816px;
  height: 1056px;
  min-height: 1056px;
  flex-shrink: 0;
  margin: 0 auto;
  padding: 27px 54px 28px 75px;
  color: #000;
  background: #fff;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.16);
  font-family: Arial, Helvetica, sans-serif;
  font-size: 10px;
  line-height: 1.2;
  display: flex;
  flex-direction: column;
}
.preview-header {
  position: relative;
  height: 51px;
  flex-shrink: 0;
}
.preview-seal {
  position: absolute;
  left: 34px;
  top: 0;
  z-index: 2;
  width: 76px;
  height: 76px;
  object-fit: contain;
  background: #fff;
}
.preview-heading {
  margin-left: 118px;
  padding-top: 4px;
}
.small-green {
  color: #008000;
  font-size: 10.5px;
  line-height: 1.5;
}
.city-title {
  color: #008000;
  font-size: 19px;
  font-weight: 900;
  line-height: 1;
}
.office-bar {
  flex-shrink: 0;
  height: 23px;
  margin-right: -30px;
  padding-left: 118px;
  display: flex;
  align-items: center;
  background: #008000;
  color: #fff;
  font-size: 19px;
  font-weight: 900;
  line-height: 1;
  white-space: nowrap;
}
.preview-title {
  margin-top: 11px;
  text-align: center;
  font-size: 21px;
  font-weight: 900;
}
.preview-subtitle {
  margin-top: 4px;
  margin-bottom: 14px;
  text-align: center;
  font-size: 12px;
}
.bio-grid,
.bio-birth {
  display: grid;
  align-items: end;
  font-size: 11px;
  font-weight: 700;
}
.bio-grid {
  grid-template-columns: 40px repeat(3, minmax(0, 1fr));
  column-gap: 8px;
}
.bio-birth {
  grid-template-columns: 40px repeat(2, minmax(0, 1fr));
  column-gap: 8px;
  margin-top: 3px;
}
.bio-line {
  min-height: 20px;
  border-bottom: 0.5px solid #000;
  text-align: center;
}
.bio-line {
  text-transform: uppercase;
}
.bio-caption {
  text-align: center;
  font-weight: 400;
  font-size: 11px;
  padding-top: 5px;
}
.bio-desc1 {
  text-align: right;
  font-size: 9px;
  font-weight: 400;
  white-space: nowrap;
  padding-top: 4px;
}
.bio-desc {
  font-size: 9px;
  font-weight: 400;
  text-align: right;
  line-height: 1.4;
  padding-top: 3px;
}
.export-table td.status-cell {
  white-space: nowrap;
  overflow-wrap: normal;
  font-size: 8px;
}
.export-table tbody tr.term-row {
  height: 26px;
}
.term-row span {
  background: white;
  font-size: 9px;
  line-height: 1.4;
}
.cert-text {
  margin: 21px 0 9px;
  text-align: left;
  font-weight: 700;
  line-height: 1.35;
  text-indent: 17px;
  font-size: 13px;
}
.record-content {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.table-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
}
.export-table {
  width: 100%;
  height: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  border: 0.5px solid #000;
}
.col-from,
.col-to {
  width: 8.25%;
}
.col-designation {
  width: 19%;
}
.col-status {
  width: 4.75%;
}
.col-salary {
  width: 12%;
}
.col-station {
  width: 15.5%;
}
.col-branch {
  width: 10%;
}
.col-wopay {
  width: 6.75%;
}
.col-sepdate {
  width: 6.25%;
}
.col-sepcause {
  width: 9.25%;
}
/* Draw each edge once: collapsed borders are doubled by html2canvas. */
.export-table th,
.export-table td {
  border: 0;
  border-right: 0.5px solid #000;
  text-align: center;
  vertical-align: middle;
  overflow-wrap: anywhere;
}
.export-table tr > :last-child {
  border-right: 0;
}
.export-table thead th {
  border-bottom: 0.5px solid #000;
  padding: 1px;
  font-family: 'Times New Roman', serif;
  font-size: 9px;
  font-weight: 700;
  line-height: 1.15;
  height: 15px;
}
.export-table tbody td {
  padding: 2px 1px;
  font-size: 8.5px;
  line-height: 1.15;
}
.export-table tbody tr {
  height: 20px;
}
.export-table tbody tr.filler-row {
  height: auto;
}
.circular-note {
  margin-top: 7px;
  text-align: left;
  text-indent: 77px;
  font-size: 13px;
  line-height: 1.4;
  font-weight: 700;
}
.preview-footer {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 220px;
  column-gap: 90px;
  row-gap: 12px;
  margin-top: 14px;
  font-size: 10px;
}
.footer-left {
  min-width: 0;
  line-height: 1.2;
}
.footer-left strong {
  font-weight: 400;
}
.certified-heading {
  position: absolute;
  top: 8px;
  left: 260px;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
}
.purpose-row {
  grid-column: 1;
  grid-row: 2;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  font-size: 13px;
  font-weight: 700;
}
.purpose-row span {
  display: block;
  text-align: center;
}
.purpose-row strong {
  display: block;
  border-bottom: 0.5px solid #000;
  padding-bottom: 2px;
}
.purpose-row em {
  display: block;
  border-bottom: 0.5px solid #000;
  padding: 2px 0;
  font-style: normal;
}
.certifier-block {
  grid-column: 2;
  grid-row: 2;
  text-align: center;
  font-size: 13px;
  font-weight: 700;
}
.certifier-block strong {
  display: block;
  border-bottom: 0.5px solid #000;
  padding-bottom: 2px;
  margin-bottom: 5px;
}
.certifier-block span {
  display: block;
  font-size: 12px;
  line-height: 1.1;
}
.page-number {
  margin-top: 20px;
  text-align: right;
  font-size: 9px;
}

@media (max-width: 700px) {
  .export-modal {
    max-width: calc(100vw - 32px);
    max-height: calc(100vh - 48px);
  }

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
    height: 1056px;
    min-height: 1056px;
    margin: 0;
  }
}
</style>
