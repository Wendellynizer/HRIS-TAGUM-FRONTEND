<template>
  <q-dialog
    :model-value="modelValue"
    transition-show="slide-up"
    transition-hide="slide-down"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <q-card class="export column no-wrap">
      <q-card-section class="row items-center justify-between bg-white"
        ><div>
          <div class="text-subtitle1 text-weight-bold">Preview appointment export</div>
          <div class="text-caption text-grey-7">
            {{ employees.length }} employees in the current result
          </div>
        </div>
        <div class="row q-gutter-sm">
          <q-btn flat label="Close" @click="close" /><q-btn
            unelevated
            color="primary"
            :icon="isExcel ? 'table_view' : 'picture_as_pdf'"
            :label="isExcel ? 'Download Excel' : 'Download PDF'"
            :disable="!canExport || !employees.length"
            :loading="downloading"
            @click="download"
          /></div
      ></q-card-section>
      <q-card-section class="body row no-wrap q-pa-none">
        <aside class="settings">
          <div class="label">Document</div>
          <q-option-group
            v-model="document"
            type="radio"
            color="primary"
            :options="documents"
          /><q-banner v-if="!status" dense class="bg-orange-1 text-orange-10"
            >Select an employee status on the appointment page to choose an export format.</q-banner
          ><template v-else
            ><q-separator />
            <div class="label">Details</div>
            <q-input v-model="issuedDate" outlined dense type="date" label="Date issued" /><q-input
              v-if="isCasual"
              v-model="reportMonth"
              outlined
              dense
              label="RAI reporting month" /><q-input
              v-if="isCasual"
              v-model="ordinance"
              outlined
              dense
              label="Appropriation ordinance" /><q-input
              v-if="isCasual"
              v-model="venue"
              outlined
              dense
              label="Oath venue" /><q-input
              v-if="isCasual"
              v-model="mayorName"
              outlined
              dense
              label="City Mayor" /><q-input
              v-if="isCasual"
              v-model="accountantName"
              outlined
              dense
              label="City Accountant"
          /></template>
        </aside>
        <main class="preview-wrap" @wheel="wheel">
          <div class="zoom">
            <q-btn
              round
              dense
              icon="remove"
              size="sm"
              @click="scale = Math.max(0.5, scale - 0.1)"
            /><span>{{ Math.round(scale * 100) }}%</span
            ><q-btn
              round
              dense
              icon="add"
              size="sm"
              @click="scale = Math.min(2.5, scale + 0.1)"
            /><q-btn round dense icon="restart_alt" size="sm" @click="scale = 1" />
          </div>
          <div class="pages" :style="{ zoom: scale }" @dblclick="scale = 1">
            <template v-if="isCasual">
              <section v-if="isRai" class="page rai">
                <div class="form">Enhanced CS Form No. 2<br />Revised 2025</div>
                <h2>REPORT ON APPOINTMENTS ISSUED (RAI)</h2>
                <p>
                  For the month of <strong>{{ reportMonth }}</strong>
                </p>
                <p>AGENCY: <strong>LGU - TAGUM CITY</strong></p>
                <h4>Pertinent data on appointment/s issued</h4>
                <table>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Date issued</th>
                      <th>Name of appointee</th>
                      <th>Position title</th>
                      <th>Salary grade</th>
                      <th>Salary rate (monthly)</th>
                      <th>Status</th>
                      <th>Period of employment</th>
                      <th>Nature</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in displayEmployees" :key="row.id">
                      <td>{{ index + 1 }}</td>
                      <td>{{ shortDate(issuedDate) }}</td>
                      <td>{{ name(row) }}</td>
                      <td>{{ row.designation }}</td>
                      <td>{{ row.grade || 'N/A' }}</td>
                      <td>{{ money(row.rate_month) }}</td>
                      <td>CASUAL</td>
                      <td>{{ shortDate(row.from_date) }} to {{ shortDate(row.to_date) }}</td>
                      <td>APPOINTMENT</td>
                    </tr>
                  </tbody>
                </table>
              </section>
              <section v-else-if="document === 'certificate'" class="page certificate">
                <div class="head">
                  <img :src="tagumLogo" />
                  <div>
                    REPUBLIC OF THE PHILIPPINES<br />PROVINCE OF DAVAO DEL NORTE<br /><strong
                      >CITY OF TAGUM</strong
                    >
                  </div>
                </div>
                <div class="bar"></div>
                <h1>CERTIFICATION FOR APPOINTMENTS ISSUED IN<br />LOCAL GOVERNMENT UNITS (LGUs)</h1>
                <p>
                  This is to certify that all pertinent provisions of Sec. 325 of RA No. 7160 (Local
                  Government Code of 1991) have been complied with relative to the appointments
                  issued on {{ longDate(issuedDate) }}.
                </p>
                <div class="names">
                  <strong>1. {{ names }} ({{ displayEmployees.length }})</strong><br /><em
                    >***Nothing follows***</em
                  >
                </div>
                <div class="sign">
                  <strong>{{ mayorName || 'City Mayor' }}</strong
                  ><br />{{ mayorPosition }}
                </div>
                <div>
                  Date: <u>{{ longDate(issuedDate) }}</u>
                </div>
                <h1 class="funds">CERTIFICATION ON AVAILABILITY OF FUNDS</h1>
                <p>This is to certify that funds are available pursuant to {{ ordinance }}.</p>
                <div class="names">
                  <strong>1. {{ names }} ({{ displayEmployees.length }})</strong><br /><em
                    >***Nothing follows***</em
                  >
                </div>
                <div class="sign">
                  <strong>{{ accountantName || 'City Accountant' }}</strong
                  ><br />{{ accountantPosition }}
                </div>
                <div>
                  Date: <u>{{ longDate(issuedDate) }}</u>
                </div>
              </section>
              <section v-else v-for="row in displayEmployees" :key="row.id" class="page oath">
                <div class="government">
                  Republika ng Pilipinas<br />Lalawigan ng Davao<br />Lungsod ng Tagum
                </div>
                <h1>PANUNUMPA SA KATUNGKULAN</h1>
                <p>
                  Ako, si
                  <strong
                    ><u>{{ name(row) }}</u></strong
                  >
                  ng <strong><u>PAMAHALAANG LOKAL NG LUNGSOD NG TAGUM</u></strong> na
                  (hinirang/itinalaga) sa katungkulan bilang
                  <strong><u>KASWAL NA EMPLEYADO</u></strong> ay taimtim na nanunumpa na tutuparin
                  ko ng buong husay at katapatan sa abot ng aking kakayahan, ang mga tungkulin ng
                  aking kasalukuyang katungkulan at iba pang pagkaraan nito’y gagampanan ko sa
                  ilalim ng Republika ng Pilipinas, na aking itataguyod at ipagtatanggol ang mga
                  Saligang Batas ng Pilipinas; na tunay na mananalig at tatalima ako rito; na
                  susundin ko ang mga batas, mga kautusang legal, at mga dekretong ipinaliliwanag ng
                  mga sadyang itinalagang may kapangyarihan ng Republika ng Pilipinas; at kusa kong
                  babalikatín ang pananagutang ito, nang walang ano mang pasubali o hanggaring
                  umiwas.
                </p>
                <div class="god">KASIHAN NAWA AKO NG DIYOS</div>
                <div class="oath-sign">
                  <strong>{{ name(row) }}</strong
                  ><br /><em
                    >Sedula Klase ____ Blg. ____<br />Kinuha sa Lungsod ng Tagum<br />Petsa
                    ____________</em
                  >
                </div>
                <div class="line"></div>
                <p>
                  Nilagdaan at pinanumpaan sa harap ko ngayong {{ longDate(issuedDate) }}, sa
                  {{ venue }}, Lalawigan ng Davao, Pilipinas.
                </p>
                <div class="mayor">
                  <strong>{{ mayorName || 'City Mayor' }}</strong
                  ><br />{{ mayorPosition }}
                </div>
              </section>
            </template>
            <section v-else class="page standard">
              <div class="head">
                <img :src="tagumLogo" />
                <div>
                  REPUBLIC OF THE PHILIPPINES<br />PROVINCE OF DAVAO DEL NORTE<br /><strong
                    >CITY OF TAGUM</strong
                  >
                </div>
              </div>
              <div class="bar"></div>
              <h1>{{ standardTitle }}</h1>
              <p>
                OFFICE ASSIGNMENT: <strong>{{ employees[0]?.office || '—' }}</strong>
              </p>
              <p>
                FUNDING / CHARGES: <strong>{{ employees[0]?.charges || '—' }}</strong>
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Name of Appointee</th>
                    <th>Designation</th>
                    <th>{{ isContractual ? 'Rate / Day' : 'Rate / Month' }}</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Acknowledgment</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, index) in displayEmployees" :key="row.id">
                    <td>{{ index + 1 }}. {{ name(row) }}</td>
                    <td>{{ row.designation || '—' }}</td>
                    <td>{{ money(isContractual ? row.rate_day : row.rate_month) }}</td>
                    <td>{{ shortDate(row.from_date) }}</td>
                    <td>{{ shortDate(row.to_date) }}</td>
                    <td>{{ index + 1 }}. ______________</td>
                  </tr>
                </tbody>
              </table>
            </section>
          </div>
        </main>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import * as XLSX from 'xlsx'
import tagumLogo from '@/assets/tagumlogo.png'
import libraryService from '@/services/libraryService'
const props = defineProps({
  modelValue: Boolean,
  employees: { type: Array, default: () => [] },
  status: String,
})
const emit = defineEmits(['update:modelValue'])
const document = ref('rai'),
  downloading = ref(false),
  scale = ref(1),
  issuedDate = ref(new Date().toISOString().slice(0, 10)),
  reportMonth = ref(new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })),
  ordinance = ref('Appropriation Ordinance No. 06, Series of 2024'),
  venue = ref('Lungsod ng Tagum'),
  mayorName = ref(''),
  mayorPosition = ref('City Mayor'),
  accountantName = ref(''),
  accountantPosition = ref('City Accountant')
const documents = computed(() => {
  if (isCasual.value) {
    return [
      { label: 'Report on Appointments Issued (RAI) - Excel', value: 'rai' },
      { label: 'Certification for appointments - PDF', value: 'certificate' },
      { label: 'Panunumpa sa katungkulan - PDF', value: 'oath' },
    ]
  }
  if (isContractual.value)
    return [{ label: 'Job Order (Contract of Service) - PDF', value: 'job-order' }]
  if (isHonorarium.value)
    return [{ label: 'Contract of Service - PDF', value: 'contract-of-service' }]
  return []
})
const isCasual = computed(() => String(props.status || '').toUpperCase() === 'CASUAL')
const isContractual = computed(() => String(props.status || '').toUpperCase() === 'CONTRACTUAL')
const isHonorarium = computed(() => String(props.status || '').toUpperCase() === 'HONORARIUM')
const isExcel = computed(() => document.value === 'rai')
const isRai = isExcel
const canExport = computed(() => Boolean(props.status && documents.value.length))
const standardTitle = computed(() =>
  isContractual.value ? 'JOB ORDER (CONTRACT OF SERVICE)' : 'CONTRACT OF SERVICE',
)
const displayEmployees = computed(() =>
  props.employees.length
    ? props.employees
    : [
        {
          id: 'preview-placeholder',
          surname: 'SAMPLE',
          firstname: 'EMPLOYEE',
          designation: 'POSITION',
        },
      ],
)
const names = computed(() => displayEmployees.value.map(name).join(', '))
onMounted(async () => {
  const [mayor, accountant] = await Promise.allSettled([
    libraryService.getMayor(),
    libraryService.getAccountant(),
  ])
  if (mayor.status === 'fulfilled') {
    mayorName.value = mayor.value.data?.fullname || ''
    mayorPosition.value = mayor.value.data?.position || 'City Mayor'
  }
  if (accountant.status === 'fulfilled') {
    accountantName.value = accountant.value.data?.fullname || ''
    accountantPosition.value = accountant.value.data?.position || 'City Accountant'
  }
})
watch(
  () => props.status,
  () => {
    document.value = isCasual.value
      ? 'rai'
      : isContractual.value
        ? 'job-order'
        : isHonorarium.value
          ? 'contract-of-service'
          : ''
  },
  { immediate: true },
)
function close() {
  emit('update:modelValue', false)
}
function name(row) {
  return (
    [row.surname, [row.firstname, row.middlename].filter(Boolean).join(' ')]
      .filter(Boolean)
      .join(', ') ||
    row.name ||
    'EMPLOYEE'
  )
}
function shortDate(value) {
  if (!value) return ''
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('en-US')
}
function longDate(value) {
  if (!value) return ''
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}
function money(value) {
  return Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
function wheel(event) {
  if (!event.ctrlKey) return
  event.preventDefault()
  scale.value = Math.min(2.5, Math.max(0.5, scale.value - event.deltaY * 0.01))
}
function setCell(sheet, row, column, value) {
  const address = XLSX.utils.encode_cell({ r: row, c: column })
  sheet[address] = { t: typeof value === 'number' ? 'n' : 's', v: value }
}
async function downloadRai() {
  const response = await fetch('/templates/CASUAL RAI.xlsx')
  const workbook = XLSX.read(await response.arrayBuffer(), { type: 'array', cellStyles: true })
  const sheet = workbook.Sheets.RAI
  setCell(sheet, 4, 0, `For the month of ${reportMonth.value}`)
  props.employees.forEach((row, index) => {
    const r = 24 + index
    ;[
      index + 1,
      shortDate(issuedDate.value),
      row.surname || '',
      row.firstname || '',
      'N/A',
      row.middlename || '',
      row.sex || '',
      row.pwd || 'N',
      'N/A',
      row.designation || '',
      row.item_no || 'N/A',
      row.grade || 'N/A',
      Number(row.rate_month || 0),
      'CASUAL',
      `${shortDate(row.from_date)} to ${shortDate(row.to_date)}`,
      'APPOINTMENT',
      '',
      '',
      '',
      '',
      '',
      '',
    ].forEach((value, column) => setCell(sheet, r, column, value))
  })
  XLSX.writeFile(workbook, 'CASUAL_RAI.xlsx')
}
async function downloadPdf() {
  const selector =
    document.value === 'oath'
      ? '.oath'
      : document.value === 'certificate'
        ? '.certificate'
        : '.standard'
  const pages = globalThis.document.querySelectorAll(selector)
  const isStandard = document.value === 'job-order' || document.value === 'contract-of-service'
  const pdf = new jsPDF({
    unit: 'mm',
    format: isStandard ? 'legal' : 'a4',
    orientation: isStandard ? 'landscape' : 'portrait',
  })
  for (let index = 0; index < pages.length; index += 1) {
    const canvas = await html2canvas(pages[index], {
      scale: 2,
      backgroundColor: '#fff',
      useCORS: true,
    })
    if (index) pdf.addPage()
    pdf.addImage(
      canvas.toDataURL('image/png'),
      'PNG',
      0,
      0,
      isStandard ? 356 : 210,
      isStandard ? 216 : 297,
      undefined,
      'FAST',
    )
  }
  pdf.save(
    `${document.value === 'oath' ? 'Casual_Panunumpa' : document.value === 'certificate' ? 'Casual_Certification' : standardTitle.value.replaceAll(' ', '_')}.pdf`,
  )
}
async function download() {
  if (!canExport.value || !props.employees.length) return
  downloading.value = true
  try {
    if (isExcel.value) await downloadRai()
    else await downloadPdf()
  } finally {
    downloading.value = false
  }
}
</script>

<style scoped>
.export {
  width: min(1480px, 96vw);
  max-width: 1480px;
  height: min(900px, 92vh);
  max-height: 92vh;
  border-radius: 12px;
  background: #edf1f6;
}
.body {
  flex: 1;
  min-height: 0;
}
.settings {
  width: 310px;
  padding: 18px;
  overflow: auto;
  background: #fff;
  border-right: 1px solid #d8e0e8;
  display: grid;
  align-content: start;
  gap: 12px;
}
.label {
  color: #1976d2;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
}
.preview-wrap {
  flex: 1;
  overflow: auto;
  padding: 24px;
}
.zoom {
  position: sticky;
  top: 0;
  z-index: 4;
  display: flex;
  align-items: center;
  gap: 6px;
  width: max-content;
  margin: 0 0 14px auto;
  padding: 6px 10px;
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 2px 10px #0f172a2e;
}
.zoom span {
  min-width: 40px;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
}
.pages {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
}
.page {
  box-sizing: border-box;
  width: 816px;
  min-height: 1056px;
  padding: 62px 66px;
  background: #fff;
  color: #111;
  box-shadow: 0 8px 28px #0f172a29;
  font-family: Arial, sans-serif;
}
.standard {
  width: 1344px;
  min-height: 816px;
}
.rai {
  width: 1344px;
  min-height: 816px;
}
.rai h2,
.certificate h1 {
  text-align: center;
}
.form {
  font-style: italic;
}
.rai table {
  width: 100%;
  border-collapse: collapse;
  font-size: 10px;
}
.rai th,
.rai td {
  border: 1px solid #222;
  padding: 6px 4px;
  vertical-align: top;
}
.rai th {
  text-align: center;
  background: #f3f5f7;
}
.head {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #087b22;
  font-size: 13px;
}
.head img {
  width: 112px;
  height: 112px;
  object-fit: contain;
}
.head strong {
  font-size: 24px;
}
.bar {
  height: 26px;
  margin: -12px -66px 28px;
  background: #008000;
}
.certificate h1 {
  font-size: 24px;
}
.certificate p {
  margin: 56px 0 20px;
  text-align: justify;
  font-size: 18px;
  line-height: 1.7;
}
.names {
  margin-left: 36px;
  font-size: 17px;
}
.sign {
  width: 220px;
  margin: 38px 24px 0 auto;
  border-top: 1px solid;
  text-align: center;
  font-size: 16px;
}
.funds {
  margin-top: 80px;
}
.oath {
  padding: 56px 100px;
  font-family: 'Courier New', monospace;
}
.government,
.oath h1,
.god,
.mayor {
  text-align: center;
}
.government {
  font-size: 17px;
}
.oath h1 {
  margin: 100px 0 72px;
  font-size: 26px;
}
.oath p {
  text-align: justify;
  font-size: 16px;
  line-height: 1.32;
}
.god {
  margin: 38px;
  font-size: 16px;
}
.oath-sign {
  width: 350px;
  margin: 115px 0 0 auto;
  text-align: center;
  font-size: 16px;
}
.oath-sign em {
  display: block;
  text-align: left;
  font-weight: 400;
}
.line {
  height: 5px;
  margin-top: 10px;
  background: #000;
}
.mayor {
  width: 220px;
  margin: 95px 0 0 auto;
  font-size: 16px;
}
@media (max-width: 700px) {
  .body {
    flex-direction: column;
  }
  .settings {
    width: auto;
    max-height: 35vh;
    border-right: 0;
    border-bottom: 1px solid #d8e0e8;
  }
  .preview-wrap {
    padding: 12px;
  }
}
</style>
