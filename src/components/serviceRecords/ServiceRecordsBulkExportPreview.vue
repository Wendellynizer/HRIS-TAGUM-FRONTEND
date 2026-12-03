<template>
  <q-dialog
    :model-value="modelValue"
    maximized
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="bulk-export column no-wrap">
      <q-card-section class="row items-center justify-between bg-white">
        <div>
          <div class="text-subtitle1 text-weight-bold">Export service records</div>
          <div class="text-caption text-grey-7">
            {{ prepared.length }} employee{{ prepared.length === 1 ? '' : 's' }} in the current
            result
          </div>
        </div>
        <div class="row q-gutter-sm">
          <q-btn flat label="Close" @click="close" />
          <q-btn
            color="primary"
            unelevated
            icon="download"
            label="Download PDF"
            :loading="downloading"
            :disable="!prepared.length"
            @click="download"
          />
        </div>
      </q-card-section>

      <q-card-section class="body row no-wrap q-pa-none">
        <aside class="settings">
          <div class="settings-title">Template</div>
          <q-option-group
            v-model="template"
            type="radio"
            color="primary"
            :options="[
              { label: 'Template 1 - service list', value: 'list' },
              { label: 'Template 2 - official service record', value: 'official' },
            ]"
          />
          <q-separator />
          <div class="settings-title">Options</div>
          <q-btn-toggle
            v-model="salaryBasis"
            spread
            dense
            no-caps
            toggle-color="primary"
            color="white"
            text-color="grey-8"
            :options="[
              { label: 'Daily', value: 'day' },
              { label: 'Monthly', value: 'month' },
              { label: 'Yearly', value: 'year' },
            ]"
          />
          <q-input v-model="purpose" outlined dense label="Purpose" />
          <q-input v-model="reportDate" outlined dense type="date" label="Report date" />
          <q-input v-model="orNo" outlined dense label="O.R. No." />
          <q-input v-model="amount" outlined dense label="Amount" />
          <q-input v-model="orDate" outlined dense type="date" label="O.R. date" />
          <q-input v-model="certifier" outlined dense label="Certified by" />
          <q-input v-model="certifierTitle" outlined dense label="Position" />
          <q-input v-model="certifierChrm" outlined dense label="CHRM position" />
          <q-banner v-if="loading" dense class="bg-blue-1 text-primary"
            >Loading service records…</q-banner
          >
          <q-banner v-if="loadError" dense class="bg-orange-1 text-orange-10"
            >Some employees could not be loaded and were skipped.</q-banner
          >
        </aside>

        <main
          ref="previewWrapRef"
          class="preview-wrap"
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
          <div class="pages-stack" :style="{ zoom: previewScale }" @dblclick="previewScale = 1">
            <template v-for="employee in previewPages" :key="employee.pageKey">
              <section v-if="template === 'list'" class="pdf-page service-list-page">
                <div class="list-employee-name">{{ employee.name }}</div>
                <div class="list-designation">
                  {{ employee.currentDesignation || 'SERVICE RECORD' }}
                </div>
                <table class="list-table">
                  <thead>
                    <tr>
                      <th>FROM</th>
                      <th>TO</th>
                      <th>POSITION</th>
                      <th>AGENCY</th>
                      <th>SALARY</th>
                      <th>SG &amp; STEP</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in employee.services" :key="serviceKey(row)">
                      <td>{{ shortDate(row.from_date || row.FromDate) }}</td>
                      <td>{{ shortDate(row.to_date || row.ToDate) }}</td>
                      <td>{{ value(row, ['designation', 'Designation', 'desig_code']) }}</td>
                      <td>{{ value(row, ['office', 'Office', 'off_code'], 'LGU-TAGUM') }}</td>
                      <td>{{ money(salary(row)) }}</td>
                      <td>{{ gradeStep(row) }}</td>
                      <td>{{ shortServiceStatus(row) }}</td>
                    </tr>
                  </tbody>
                </table>
                <div v-if="employee.isLastPage" class="list-certification">
                  <div>Certified by:</div>
                  <div class="list-certifier">
                    <strong>{{ certifier }}</strong
                    ><span>{{ certifierTitle }}</span>
                  </div>
                </div>
                <div class="list-page-footer">
                  <span>Page {{ employee.pageNumber }} of {{ employee.pageTotal }}</span
                  ><span>{{ employee.name }}</span>
                </div>
              </section>

              <section v-else class="pdf-page official-page">
                <div class="preview-header">
                  <img :src="tagumLogo" class="preview-seal" />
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
                  <div class="name-line-group">
                    <span>{{ employee.surname }}</span>
                    <span>{{ employee.givenName }}</span>
                    <span>{{ employee.middleName }}</span>
                    <span>{{ employee.maidenName }}</span>
                  </div>
                  <div></div>
                  <div class="name-captions">
                    <span>( Surname )</span>
                    <span>( Given Name )</span>
                    <span>( Middle Name )</span>
                    <span>{{
                      employee.maidenName
                        ? '( Full Maiden Name )'
                        : '*If married woman give also full maiden name'
                    }}</span>
                  </div>
                </div>
                <div class="bio-birth">
                  <div class="bio-label">BIRTH</div>
                  <div class="bio-line">{{ longDate(employee.birthdate) }}</div>
                  <div class="bio-line">{{ employee.birthplace }}</div>
                  <div></div>
                  <div class="bio-caption">( Date )</div>
                  <div class="bio-caption">( Place )</div>
                </div>
                <div class="bio-desc">
                  *Data herein should be checked from birth or baptismal certificate or some other
                  reliable documents
                </div>
                <p class="cert-text">
                  This is to certify that employee name herein above actually rendered services in
                  this office as shown by the service record below, each line of which is supported
                  by appointment and other papers actually issued by this office and approved by the
                  authorities concerned:
                </p>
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
                          <th>{{ salaryLabel }}</th>
                          <th>Station/Place</th>
                          <th>Branch</th>
                          <th>W/o Pay</th>
                          <th>Date</th>
                          <th>Cause</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="(row, index) in employee.officialRows"
                          :key="row.__filler ? `filler-${index}` : serviceKey(row)"
                        >
                          <td>
                            {{ row.__filler ? '' : shortDate(row.from_date || row.FromDate) }}
                          </td>
                          <td>{{ row.__filler ? '' : shortDate(row.to_date || row.ToDate) }}</td>
                          <td>{{ value(row, ['designation', 'Designation', 'desig_code']) }}</td>
                          <td>{{ shortServiceStatus(row) }}</td>
                          <td>{{ money(salary(row)) }}</td>
                          <td>{{ value(row, ['office', 'Office', 'off_code']) }}</td>
                          <td>{{ value(row, ['branch', 'Branch', 'bran_code']) }}</td>
                          <td>{{ value(row, ['lv_remarks', 'LVRemarks']) }}</td>
                          <td>
                            {{
                              row.__filler
                                ? ''
                                : shortDate(
                                    value(row, [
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
                              value(row, ['separation_cause', 'sep_cause', 'SepCause', 'sepCause'])
                            }}
                          </td>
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
                        O.R. No. <strong>{{ orNo }}</strong>
                      </div>
                      <div>
                        Amount: <strong>{{ amount }}</strong>
                      </div>
                      <div>
                        Date: <strong>{{ longDate(orDate) }}</strong>
                      </div>
                    </div>
                    <div class="certified-heading">CERTIFIED CORRECT</div>
                    <div class="certifier-block">
                      <strong>{{ certifier }}</strong
                      ><span>{{ certifierTitle }}</span
                      ><span>{{ certifierChrm }}</span>
                    </div>
                    <div class="purpose-row">
                      <div>PURPOSE:</div>
                      <span
                        ><strong>{{ purpose }}</strong
                        ><em>{{ longDate(reportDate) }}</em></span
                      >
                    </div>
                  </div>
                  <div class="page-number">
                    Page {{ employee.pageNumber }} of {{ employee.pageTotal }}
                  </div>
                </div>
              </section>
            </template>
          </div>
        </main>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import { serviceRecordRates } from '@/utils/serviceRecordRates'
import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'
import tagumLogo from '@/assets/tagumlogo.png'
import {
  serviceEmployeeMiddleName,
  chronologicalServiceRows,
  shortServiceStatus,
} from '@/utils/serviceRecordExport'

const props = defineProps({ modelValue: Boolean, employees: { type: Array, default: () => [] } })
const emit = defineEmits(['update:modelValue'])
const $q = useQuasar()
const prepared = ref([]),
  loading = ref(false),
  downloading = ref(false),
  loadError = ref(false)
const template = ref('list'),
  salaryBasis = ref('month'),
  purpose = ref('RECORDS UPDATE')
const certifier = ref('JANYLENE A. PALERMO, MM'),
  certifierTitle = ref('City Human Resource Management Officer')
const certifierChrm = ref('City Human Resource Management Officer')
const today = new Date().toISOString().split('T')[0]
const reportDate = ref(today),
  orNo = ref(''),
  amount = ref('0.00'),
  orDate = ref(today)
const previewWrapRef = ref(null),
  previewScale = ref(1)
const MIN_SCALE = 0.5,
  MAX_SCALE = 2.5,
  ZOOM_STEP = 0.1
const salaryLabel = computed(
  () => ({ day: 'Salary/Day', month: 'Salary/Month', year: 'Salary/Year' })[salaryBasis.value],
)
const previewPages = computed(() => {
  const rowsPerPage = template.value === 'official' ? 21 : 42
  return prepared.value.flatMap((employee) => {
    const chunks = []
    const sortedServices = chronologicalServiceRows(employee.services)
    for (let start = 0; start < employee.services.length; start += rowsPerPage)
      chunks.push(sortedServices.slice(start, start + rowsPerPage))
    const pages = chunks.length ? chunks : [[]]
    return pages.map((services, index) => ({
      ...employee,
      services,
      officialRows: [
        ...services,
        ...Array.from({ length: Math.max(0, 21 - services.length) }, () => ({ __filler: true })),
      ],
      pageKey: `${employee.key}-${index}`,
      pageNumber: index + 1,
      pageTotal: pages.length,
      isLastPage: index === pages.length - 1,
    }))
  })
})

watch(
  () => props.modelValue,
  async (open) => {
    if (open) {
      previewScale.value = 1
      await loadEmployees()
    }
  },
)

function clampScale(value) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value))
}
function zoomIn() {
  previewScale.value = clampScale(previewScale.value + ZOOM_STEP)
}
function zoomOut() {
  previewScale.value = clampScale(previewScale.value - ZOOM_STEP)
}
function handleWheelZoom(event) {
  if (!event.ctrlKey) return
  event.preventDefault()
  previewScale.value = clampScale(previewScale.value - event.deltaY * 0.01)
}
let pinchStartDistance = 0,
  pinchStartScale = 1
function touchDistance(touches) {
  const [a, b] = touches
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}
function handleTouchStart(event) {
  if (event.touches.length === 2) {
    pinchStartDistance = touchDistance(event.touches)
    pinchStartScale = previewScale.value
  }
}
function handleTouchMove(event) {
  if (event.touches.length === 2) {
    event.preventDefault()
    previewScale.value = clampScale(
      pinchStartScale * (touchDistance(event.touches) / pinchStartDistance),
    )
  }
}

async function loadEmployees() {
  loading.value = true
  loadError.value = false
  try {
    const responses = await Promise.allSettled(
      props.employees.map(async (employee) => {
        const id =
          employee?.pmid ??
          employee?.PMID ??
          employee?.personal_info_id ??
          employee?.id ??
          employee?.control_no ??
          employee?.ControlNo
        const { data } = await api.get(`${BASEURL.SERVICE_RECORD}/${id}`)
        const profile = data?.employee || employee
        const services = Array.isArray(data?.services) ? data.services : []
        return {
          key: id,
          services,
          surname: profile?.surname || profile?.Surname || '',
          givenName: profile?.firstname || profile?.Firstname || '',
          middleName: serviceEmployeeMiddleName(profile),
          birthdate: profile?.birthdate || profile?.BirthDate || profile?.birthDate || '',
          birthplace: profile?.birth_place || profile?.BirthPlace || profile?.birthPlace || '',
          maidenName:
            profile?.full_maiden_name ||
            profile?.fullMaidenName ||
            profile?.maiden_name ||
            profile?.maidenName ||
            profile?.MaidenName ||
            '',
          name: fullName(profile),
          currentDesignation: employee?.designation || services[0]?.designation || '',
        }
      }),
    )
    prepared.value = responses
      .filter((item) => item.status === 'fulfilled' && item.value.services.length)
      .map((item) => item.value)
    loadError.value = responses.some((item) => item.status === 'rejected')
  } finally {
    loading.value = false
  }
}
function fullName(row) {
  return [
    row?.surname || row?.Surname,
    [row?.firstname || row?.Firstname, row?.middlename || row?.Middlename]
      .filter(Boolean)
      .join(' '),
  ]
    .filter(Boolean)
    .join(', ')
    .toUpperCase()
}
function value(row, fields, fallback = '') {
  return (
    fields
      .map((field) => row?.[field])
      .find((item) => item !== null && item !== undefined && item !== '') ?? fallback
  )
}
function salary(row) {
  const key = { day: 'daily_rate', month: 'monthly_rate', year: 'annual_rate' }[salaryBasis.value]
  return serviceRecordRates(row)[key]
}
function money(amount) {
  const number = Number(amount)
  return Number.isFinite(number) && number
    ? number.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : ''
}
function gradeStep(row) {
  return (
    [value(row, ['salary_grade', 'sg']), value(row, ['step'])].filter(Boolean).join(' / ') || 'N/A'
  )
}
function serviceKey(row) {
  return row?.id || row?.service_id || `${row?.from_date}-${row?.designation}`
}
function shortDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
}
function longDate(value) {
  if (!value) return ''
  const [year, month, day] = String(value).split('-').map(Number)
  if (!year || !month || !day) return ''
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}
function close() {
  emit('update:modelValue', false)
}
async function download() {
  const pages = document.querySelectorAll('.bulk-export .pdf-page')
  if (!pages.length) return
  downloading.value = true
  try {
    // The supplied service-list sample is deliberately taller and narrower
    // than A4. Preserve that paper proportion for template 1; template 2
    // stays A4 to match the existing single-employee service-record export.
    const isListTemplate = template.value === 'list'
    const pageHeight = isListTemplate ? 356 : 297
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: isListTemplate ? [210, pageHeight] : 'a4',
    })
    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i], {
        scale: 2,
        backgroundColor: '#fff',
        useCORS: true,
      })
      if (i) pdf.addPage()
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, 210, pageHeight, undefined, 'FAST')
    }
    pdf.save('Service_Records_Export.pdf')
  } catch (error) {
    console.error('Bulk service record export failed:', error)
    $q.notify({ type: 'negative', message: 'Unable to generate the PDF.' })
  } finally {
    downloading.value = false
  }
}
</script>

<style scoped>
.bulk-export {
  background: #eef2f7;
  height: 100%;
}
.body {
  flex: 1;
  min-height: 0;
}
.settings {
  width: 280px;
  padding: 16px;
  background: #fff;
  border-right: 1px solid #d7dde7;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: auto;
}
.settings-title {
  color: #1976d2;
  font-weight: 800;
  font-size: 12px;
  text-transform: uppercase;
}
.preview-wrap {
  position: relative;
  flex: 1;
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
  background: #fff;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.18);
}
.zoom-readout {
  min-width: 40px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  color: #37474f;
}
.pages-stack {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}
.pdf-page {
  box-sizing: border-box;
  width: 794px;
  min-height: 1123px;
  padding: 44px 42px;
  background: #fff;
  color: #151515;
  font-family: Arial, sans-serif;
  box-shadow: 0 8px 28px #0f172a29;
}
.service-list-page {
  display: flex;
  flex-direction: column;
  height: 1344px;
  min-height: 1344px;
  font-size: 10px;
}
.list-employee-name {
  font-size: 15px;
  font-weight: 800;
  text-transform: uppercase;
}
.list-designation {
  margin: 3px 0 22px;
  font-size: 11px;
  text-transform: uppercase;
}
.list-table,
.official-table {
  width: 100%;
  border-collapse: collapse;
}
.list-table th {
  padding: 7px 4px;
  border-bottom: 2px solid #444;
  text-align: center;
  font-size: 10px;
}
.list-table td {
  padding: 6px 5px;
  border-bottom: 1px dashed #b0b0b0;
  vertical-align: top;
}
.list-table th:nth-child(1),
.list-table th:nth-child(2) {
  width: 11%;
}
.list-table th:nth-child(3) {
  width: 28%;
}
.list-certification {
  margin-top: auto;
  font-size: 10px;
}
.list-certifier {
  margin: 38px 0 0 25px;
  text-align: center;
  width: 180px;
}
.list-certifier strong {
  display: block;
  text-decoration: underline;
}
.list-certifier span {
  display: block;
  margin-top: 3px;
}
.list-page-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 26px;
  font-size: 9px;
}
.official-header {
  display: flex;
  align-items: center;
  gap: 18px;
  color: #087c30;
  font-size: 9px;
  font-weight: 700;
}
.official-page {
  width: 794px;
  height: 1123px;
  min-height: 1123px;
  padding: 35px 40px 22px;
  font-size: 10px;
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
.official-office-bar {
  position: relative;
  z-index: 1;
  height: 27px;
  margin-top: -59px;
  padding-left: 160px;
  display: flex;
  align-items: center;
  font-size: 17px;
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
.bio-grid {
  display: grid;
  grid-template-columns: 40px 1fr;
  gap: 4px 8px;
  align-items: end;
  font-weight: 700;
}
.name-line-group,
.name-captions {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1.5fr;
}
.name-line-group {
  min-height: 15px;
  border-bottom: 1px solid #000;
  text-align: center;
  text-transform: uppercase;
  font-size: 11px;
}
.name-captions {
  text-align: center;
  font-size: 10px;
  font-weight: 400;
}
.name-captions span:last-child {
  font-size: 9px;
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
  border-bottom: 1px solid #000;
  text-align: center;
  text-transform: uppercase;
  font-size: 11px;
}
.bio-caption {
  text-align: center;
  font-weight: 400;
  font-size: 11px;
}
.bio-desc {
  margin-left: 43%;
  font-size: 9px;
  font-weight: 500;
}
.bio-desc1 {
  margin-left: 73%;
  font-size: 9px;
  font-weight: 500;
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
  border-collapse: collapse;
  table-layout: fixed;
}
.col-from,
.col-to,
.col-sepdate {
  width: 6.5%;
}
.col-designation {
  width: 25%;
}
.col-status {
  width: 7%;
}
.col-salary,
.col-wopay {
  width: 10%;
}
.col-station {
  width: 18%;
}
.col-branch {
  width: 12%;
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
  font-size: 8px;
  font-weight: 900;
}
.export-table td {
  padding: 0 1px;
  text-align: center;
  vertical-align: middle;
  line-height: 1;
  overflow-wrap: anywhere;
  font-size: 8px;
}
.export-table thead th {
  border: 1px solid #000;
}
.export-table tbody td {
  border-left: 1px solid #000;
  border-right: 1px solid #000;
  border-top: 0;
  border-bottom: 0;
}
.export-table tbody tr:last-child td {
  border-bottom: 1px solid #000;
}
.export-table thead {
  height: 30px;
}
.export-table tbody tr {
  height: 24px;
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
.purpose-row {
  grid-column: 1;
  grid-row: 2;
  display: grid;
  margin-top: 8px;
  font-weight: 900;
}
.purpose-row span {
  display: block;
  border-bottom: 1px solid #000;
  text-align: center;
}
.purpose-row em {
  display: block;
  margin-top: 4px;
  padding-top: 2px;
  border-top: 1px solid #000;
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
  border-bottom: 1px solid #000;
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
.official-header img {
  width: 72px;
  height: 72px;
  object-fit: contain;
}
.official-header strong {
  font-size: 18px;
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

.official-title {
  margin-top: 14px;
  text-align: center;
  font-size: 18px;
  font-weight: 900;
}
.official-subtitle {
  text-align: center;
  font-size: 10px;
}
.name-grid {
  display: grid;
  grid-template-columns: 42px 1fr 1fr 1fr;
  gap: 4px 8px;
  margin-top: 20px;
  align-items: end;
  font-size: 10px;
}
.name-grid span {
  min-height: 17px;
  border-bottom: 1px solid #000;
  text-align: center;
  text-transform: uppercase;
}
.name-grid small {
  text-align: center;
  font-weight: 400;
}
.certificate {
  margin: 14px 0 9px;
  text-align: justify;
  font-size: 10px;
  line-height: 1.3;
}
.official-table {
  table-layout: fixed;
  font-size: 7px;
}
.official-table th,
.official-table td {
  border: 1px solid #111;
  padding: 3px 2px;
  text-align: center;
  overflow-wrap: anywhere;
}
.official-table th {
  font-size: 7px;
}
.official-table th:nth-child(3) {
  width: 19%;
}
.official-table th:nth-child(6) {
  width: 15%;
}
footer {
  display: flex;
  justify-content: space-between;
  margin-top: 28px;
  font-size: 10px;
}
.certified {
  text-align: center;
}
.certified strong {
  display: block;
  margin-top: 25px;
  border-bottom: 1px solid #111;
}
@media (max-width: 700px) {
  .body {
    flex-direction: column;
  }
  .settings {
    width: auto;
    max-height: 35vh;
    border-right: 0;
    border-bottom: 1px solid #d7dde7;
  }
  .preview-wrap {
    padding: 14px;
  }
  .pdf-page {
    margin: 0;
  }
}
</style>
