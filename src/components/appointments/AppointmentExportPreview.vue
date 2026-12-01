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
              v-if="isCasual && isRai"
              v-model="reportMonth"
              outlined
              dense
              label="RAI reporting month"
            /><q-input
              v-if="isCasual && !isPlantilla"
              v-model="ordinance"
              outlined
              dense
              label="Appropriation ordinance"
            /><q-input
              v-if="isCasual && !isPlantilla"
              v-model="venue"
              outlined
              dense
              label="Oath venue"
            /><q-input
              v-if="status"
              v-model="mayorName"
              outlined
              dense
              label="City Mayor"
            /><q-input
              v-if="isRai || isPlantilla || isContractual || isHonorarium"
              v-model="hrmoName"
              outlined
              dense
              label="HRMO"
            /><q-input
              v-if="isCasual && !isRai && !isPlantilla"
              v-model="accountantName"
              outlined
              dense
              label="City Accountant"
            />
            <q-input
              v-if="isPlantilla"
              v-model="resolutionNo"
              outlined
              dense
              label="CSC resolution number"
            />
            <q-input
              v-if="isPlantilla"
              v-model="accreditationDate"
              outlined
              dense
              type="date"
              label="Accreditation date"
            />
            <template v-if="isContractual || isHonorarium">
              <q-input v-model="budgetName" outlined dense label="City Budget Officer" />
              <q-input v-model="recommendingName" outlined dense label="Recommending approval" />
              <q-input
                v-model="recommendingPosition"
                outlined
                dense
                label="Recommending officer position"
              />
            </template>
          </template>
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

          <!-- PLANTILLA EXPORT PDF -->
          <div ref="previewPages" class="pages" :style="{ zoom: scale }" @dblclick="scale = 1">
            <CasualPlantillaDocument
              v-if="isCasual && isPlantilla"
              :form-number="plantillaForm"
              :employees="employees"
              :hrmo-name="hrmoName"
              :hrmo-position="hrmoPosition"
              :mayor-name="mayorName"
              :mayor-position="mayorPosition"
              :issued-date="issuedDate"
              :resolution-no="resolutionNo"
              :accreditation-date="accreditationDate"
            />

            <!-- RAI EXPORT EXCEL -->
            <template v-else-if="isCasual">
              <section v-if="isRai" class="page rai">
                <header class="rai-header">
                  <div class="rai-form">
                    <em><strong>Enhanced CS Form No. 2</strong><br />Revised 2025</em>
                  </div>
                  <div class="rai-accredited">For Use of Accredited Agencies Only</div>
                  <div class="rai-title">
                    <strong>REPORT ON APPOINTMENTS ISSUED (RAI)</strong
                    ><em
                      >For the month of <span>{{ reportMonth }}</span></em
                    >
                  </div>
                  <div class="rai-csc-use"><em>For CSC RO/FO's use:</em><br />Date Received:</div>
                  <div class="rai-agency">
                    <strong>AGENCY:</strong><span>LGU - TAGUM CITY</span>
                  </div>
                  <div class="rai-resolution">CSC Resolution No:<span></span></div>
                  <div class="rai-instructions">
                    <strong>INSTRUCTIONS</strong>
                    <ol>
                      <li>Fill out the data needed in the form completely and accurately.</li>
                      <li>Do not abbreviate entries in the form.</li>
                      <li>
                        Accomplish the Checklist of Common Requirements and sign the certification.
                      </li>
                      <li>
                        Submit the duly accomplished form in electronic and printed copy (2 copies)
                        to the CSC Field Office<br />together with the original CSC copy of
                        appointments and supporting documents within the 30th day of the succeeding
                        month.
                      </li>
                    </ol>
                  </div>
                </header>
                <div class="rai-caption">Pertinent data on appointment/s issued</div>
                <table class="rai-table">
                  <colgroup>
                    <col class="rai-col-number" />
                    <col class="rai-col-date" />
                    <col class="rai-col-last-name" />
                    <col class="rai-col-first-name" />
                    <col class="rai-col-extension" />
                    <col class="rai-col-middle-name" />
                    <col class="rai-col-sex" />
                    <col class="rai-col-pwd" />
                    <col class="rai-col-level" />
                    <col class="rai-col-position" />
                    <col class="rai-col-item" />
                    <col class="rai-col-grade" />
                    <col class="rai-col-rate" />
                    <col class="rai-col-status" />
                    <col class="rai-col-period" />
                    <col class="rai-col-nature" />
                    <col class="rai-col-publication-date" />
                    <col class="rai-col-publication-code" />
                    <col class="rai-col-identification" />
                    <col class="rai-col-validation" />
                    <col class="rai-col-action-date" />
                    <col class="rai-col-release-date" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th rowspan="2" class="rai-no"></th>
                      <th rowspan="2">Date Issued/<br />Effectivity<br />(mm/dd/yyyy)</th>
                      <th colspan="4">NAME OF APPOINTEE/S</th>
                      <th rowspan="2">Sex (M/F)</th>
                      <th rowspan="2">PWD (Y/N)</th>
                      <th rowspan="2">
                        Level of<br />Position<br />(1<sup>st</sup>/2<sup>nd</sup>)
                      </th>
                      <th rowspan="2">
                        POSITION TITLE<br />(indicate parenthetical title, if applicable)
                      </th>
                      <th rowspan="2">ITEM NO.</th>
                      <th rowspan="2">SALARY/<br />JOB/ PAY<br />GRADE</th>
                      <th rowspan="2">SALARY RATE<br />(Monthly)</th>
                      <th rowspan="2">EMPLOYMENT<br />STATUS</th>
                      <th rowspan="2">
                        PERIOD OF EMPLOYMENT<br />(For Temporary, Casual/<br />Contractual
                        Appointments)<br />(mm/dd/yyyy to mm/dd/yyyy)
                      </th>
                      <th rowspan="2">NATURE OF<br />APPOINTMENT</th>
                      <th colspan="2">PUBLICATION</th>
                      <th colspan="4">CSC ACTION</th>
                    </tr>
                    <tr>
                      <th>Last Name</th>
                      <th>First Name</th>
                      <th>Name Extension<br />(Jr./III)</th>
                      <th>Middle Name</th>
                      <th>
                        DATE<br />(Indicate period of publication)<br />(mm/dd/yyyy to mm/dd/yyyy)
                      </th>
                      <th>
                        CODE<br />(CSC Bulletin of Vacant Positions, Agency Website, Newspaper,
                        etc.)
                      </th>
                      <th>Appointment Identification No.</th>
                      <th>V-Validated INV-Invalidated</th>
                      <th>Date of Action<br />(mm/dd/yyyy)</th>
                      <th>Date of Release<br />(mm/dd/yyyy)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(row, index) in raiRows" :key="row.id || `rai-row-${index}`">
                      <td>{{ index < employees.length ? index + 1 : '' }}</td>
                      <td>{{ index < employees.length ? shortDate(issuedDate) : '' }}</td>
                      <td>{{ row.surname }}</td>
                      <td>{{ row.firstname }}</td>
                      <td></td>
                      <td>{{ row.middlename }}</td>
                      <td>{{ row.sex }}</td>
                      <td>{{ row.pwd || (index < employees.length ? 'N' : '') }}</td>
                      <td></td>
                      <td>{{ row.designation }}</td>
                      <td>{{ row.item_no }}</td>
                      <td>{{ row.grade }}</td>
                      <td>{{ row.rate_month ? money(row.rate_month) : '' }}</td>
                      <td>{{ index < employees.length ? 'CASUAL' : '' }}</td>
                      <td>
                        {{
                          row.from_date
                            ? `${shortDate(row.from_date)} to ${shortDate(row.to_date)}`
                            : ''
                        }}
                      </td>
                      <td>
                        {{
                          index < employees.length ? row.nature_of_appointment || 'APPOINTMENT' : ''
                        }}
                      </td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                      <td></td>
                    </tr>
                  </tbody>
                </table>
                <footer class="rai-footer">
                  <div class="rai-certification">
                    <div>
                      <strong>CERTIFICATION:</strong>
                      <p>
                        This is to certify that the information contained in this report are true,
                        correct, and complete based on the Plantilla of Personnel and appointment/s
                        issued.
                      </p>
                    </div>
                    <div class="rai-signature">
                      <strong>{{ hrmoName || 'JANYLENE A. PALERMO, MM' }}</strong
                      ><br />{{ hrmoPosition }}
                    </div>
                  </div>
                  <div class="rai-certification">
                    <div>
                      <strong>CERTIFICATION:</strong>
                      <p>
                        This is to certify that the appointment/s issued is/are in accordance with
                        existing Civil Service Law, rules, and regulations.
                      </p>
                    </div>
                    <div class="rai-signature">
                      <strong>{{ mayorName || 'REY T. UY' }}</strong
                      ><br />City Mayor
                    </div>
                  </div>
                  <div class="rai-post-audit">
                    <strong>Post-Audited by:</strong>
                    <div class="rai-signature">CSC Official</div>
                  </div>
                  <div class="rai-remarks">
                    <em class="rai-remarks-use">For CSC Use Only:</em>
                    <div class="rai-remarks-grid">
                      <div class="rai-remarks-row">
                        <strong>REMARKS/COMMENTS/RECOMMENDATIONS</strong>
                        (e.g. Reasons for Invalidation):
                      </div>
                      <div class="rai-remarks-row"></div>
                      <div class="rai-remarks-row"></div>
                      <div class="rai-remarks-row"></div>
                      <div class="rai-remarks-row"></div>
                    </div>
                  </div>
                </footer>
              </section>

              <section v-else-if="document === 'certificate'" class="page certificate">
                <header class="certificate-header">
                  <div class="certificate-form">
                    <strong>CS Form No. 13</strong><br />Series of 2025
                  </div>
                  <img :src="tagumLogo" alt="City of Tagum Seal" class="certificate-seal" />
                  <div class="certificate-government">
                    <div>REPUBLIC OF THE PHILIPPINES</div>
                    <div>PROVINCE OF DAVAO DEL NORTE</div>
                    <strong>CITY OF TAGUM</strong>
                  </div>
                </header>
                <div class="certificate-bar"></div>
                <h1 class="certificate-title">
                  CERTIFICATION FOR APPOINTMENTS ISSUED IN<br />LOCAL GOVERNMENT UNITS (LGUs)
                </h1>
                <div class="certificate-content">
                  <p class="certificate-statement">
                    This is to certify that all pertinent provisions of Sec. 325 of RA No. 7160
                    (Local Government Code of 1991) have been complied with relative to the
                    appointments issued on {{ longDate(issuedDate) }}.
                  </p>
                  <div class="certificate-names">
                    <strong>1. {{ names }} ({{ displayEmployees.length }})</strong><br /><em
                      >***Nothing follows***</em
                    >
                  </div>
                  <div class="certificate-signature">
                    <strong>{{ mayorName || 'City Mayor' }}</strong
                    ><br />{{ mayorPosition }}
                  </div>
                  <div class="certificate-date">
                    Date: <u>{{ longDate(issuedDate) }}</u>
                  </div>
                  <h1 class="certificate-funds">CERTIFICATION ON AVAILABILITY OF FUNDS</h1>
                  <p class="certificate-statement certificate-funds-statement">
                    This is to certify that funds are available pursuant to {{ ordinance }}.
                  </p>
                  <div class="certificate-names">
                    <strong>1. {{ names }} ({{ displayEmployees.length }})</strong><br /><em
                      >***Nothing follows***</em
                    >
                  </div>
                  <div class="certificate-signature">
                    <strong>{{ accountantName || 'City Accountant' }}</strong
                    ><br />{{ accountantPosition }}
                  </div>
                  <div class="certificate-date">
                    Date: <u>{{ longDate(issuedDate) }}</u>
                  </div>
                </div>
              </section>

              <section v-else v-for="row in displayEmployees" :key="row.id" class="page oath">
                <div class="government">
                  Republika ng Pilipinas<br />Lalawigan ng Davao<br />Lungsod ng Tagum
                </div>

                <h1 class="oath-heading"><strong>PANUNUMPA SA KATUNGKULAN</strong></h1>

                <p class="oath-statement">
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
                  <strong>{{ name(row) }}</strong>
                  <br />
                </div>
                <div class="oath-case">
                  <em>
                    Sedula Klase ____ Blg. ____<br />Kinuha sa Lungsod ng Tagum<br />Petsa
                    ____________
                  </em>
                </div>
                <div class="line"></div>
                <p class="oath-closing">
                  Nilagdaan at pinanumpaan sa harap ko ngayong {{ longDate(issuedDate) }}, sa
                  {{ venue }}, Lalawigan ng Davao, Pilipinas.
                </p>
                <div class="mayor">
                  <strong>{{ mayorName || 'City Mayor' }}</strong
                  ><br />{{ mayorPosition }}
                </div>
              </section>
            </template>

            <ServiceContractDocument
              v-else-if="isContractual || isHonorarium"
              :employees="employees"
              :status="status"
              :signatories="contractSignatories"
              :issued-date="issuedDate"
            />
          </div>
        </main>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import CasualPlantillaDocument from './CasualPlantillaDocument.vue'
import ServiceContractDocument from './ServiceContractDocument.vue'
import { buildAppointmentPdf } from '@/utils/appointmentPdf'
import { Notify } from 'quasar'
import { buildRaiWorkbook } from '@/utils/raiExport'
import tagumLogo from '@/assets/tagumlogo.png'
import libraryService from '@/services/libraryService'
const props = defineProps({
  modelValue: Boolean,
  employees: { type: Array, default: () => [] },
  status: String,
  plantExport: Boolean,
  initialDocument: { type: String, default: '' },
  appointmentDetails: { type: Object, default: null },
})
const emit = defineEmits(['update:modelValue'])
const previewPages = ref(null)
const budgetName = ref('')
const budgetPosition = ref('City Budget Officer')
const recommendingName = ref('')
const recommendingPosition = ref('City Administrator')
const contractSignatories = computed(() => [
  { name: hrmoName.value, position: hrmoPosition.value },
  { name: budgetName.value, position: budgetPosition.value },
  { name: recommendingName.value, position: recommendingPosition.value },
  { name: mayorName.value, position: mayorPosition.value },
])
const resolutionNo = ref('1701688')
const accreditationDate = ref('2017-12-28')
const document = ref('rai'),
  downloading = ref(false),
  scale = ref(1),
  issuedDate = ref(new Date().toISOString().slice(0, 10)),
  reportMonth = ref(new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })),
  ordinance = ref('Appropriation Ordinance No. 06, Series of 2024'),
  venue = ref('Lungsod ng Tagum'),
  mayorName = ref(''),
  mayorPosition = ref('City Mayor'),
  hrmoName = ref(''),
  hrmoPosition = ref('Human Resource Management Officer'),
  accountantName = ref(''),
  accountantPosition = ref('City Accountant')
const documents = computed(() => {
  if (isCasual.value) {
    if (props.plantExport) {
      return [
        { label: 'CS Form No. 34-B - Plantilla', value: 'casual-34b' },
        { label: 'CS Form No. 34-D - With Nature of Appointment', value: 'casual-34d' },
      ]
    }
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
const isPlantilla = computed(() => ['casual-34b', 'casual-34d'].includes(document.value))
const plantillaForm = computed(() => (document.value === 'casual-34d' ? '34-D' : '34-B'))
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
function raiEmployee(row = {}) {
  const suppliedName = String(
    row.fullname1 || row.displayName || row.fullname || row.name || '',
  ).trim()
  const [parsedSurname = '', parsedGivenNames = ''] = suppliedName.split(',', 2)
  const parsedNameParts = parsedGivenNames.trim().split(/\s+/).filter(Boolean)

  return {
    ...row,
    surname: row.surname || parsedSurname,
    firstname: row.firstname || parsedNameParts.shift() || '',
    middlename: row.middlename || parsedNameParts.join(' '),
  }
}
const raiRows = computed(() => [
  ...props.employees.map((employee) => raiEmployee(employee)),
  ...Array.from({ length: Math.max(0, 10 - props.employees.length) }, () => ({})),
])
const names = computed(() => displayEmployees.value.map(name).join(', '))
let signatoriesReady = Promise.resolve()
async function loadSignatories() {
  const [mayor, appointment, accountant, budget] = await Promise.allSettled([
    libraryService.getMayor(),
    libraryService.getAppointment(),
    libraryService.getAccountant(),
    libraryService.getBudget(),
  ])
  if (mayor.status === 'fulfilled') {
    mayorName.value = mayor.value.data?.fullname || ''
    mayorPosition.value = mayor.value.data?.position || 'City Mayor'
  }
  if (appointment.status === 'fulfilled') {
    const signatories = appointment.value.data || {}
    const hrmoIndex = [1, 2, 3, 4].find((index) =>
      /human resource/i.test(signatories[`position${index}`] || ''),
    )
    const recommendingIndex = [1, 2, 3, 4].find((index) =>
      /administrator/i.test(signatories[`position${index}`] || ''),
    )
    if (recommendingIndex) {
      recommendingName.value = signatories[`signatory${recommendingIndex}`] || ''
      recommendingPosition.value =
        signatories[`position${recommendingIndex}`] || 'City Administrator'
    }
    hrmoName.value = signatories[`signatory${hrmoIndex || 2}`] || ''
    hrmoPosition.value =
      signatories[`position${hrmoIndex || 2}`] || 'Human Resource Management Officer'
  }
  if (budget.status === 'fulfilled') {
    budgetName.value = budget.value.data?.fullname || ''
    budgetPosition.value = budget.value.data?.position || 'City Budget Officer'
  }
  if (accountant.status === 'fulfilled') {
    accountantName.value = accountant.value.data?.fullname || ''
    accountantPosition.value = accountant.value.data?.position || 'City Accountant'
  }
}
onMounted(() => {
  signatoriesReady = loadSignatories()
})
watch(
  () => [props.status, props.plantExport, props.initialDocument, props.modelValue],
  () => {
    document.value = documents.value.some((item) => item.value === props.initialDocument)
      ? props.initialDocument
      : isCasual.value
        ? props.plantExport
          ? 'casual-34b'
          : 'rai'
        : isContractual.value
          ? 'job-order'
          : isHonorarium.value
            ? 'contract-of-service'
            : ''
  },
  { immediate: true },
)
let previousExportDetails = null
watch(
  () => props.modelValue,
  async (open) => {
    if (!open) {
      if (previousExportDetails) {
        issuedDate.value = previousExportDetails.issuedDate
        reportMonth.value = previousExportDetails.reportMonth
        hrmoName.value = previousExportDetails.hrmoName
        mayorName.value = previousExportDetails.mayorName
        previousExportDetails = null
      }
      return
    }
    if (!props.appointmentDetails) return
    await signatoriesReady
    const details = props.appointmentDetails
    if (!props.modelValue || !details) return
    previousExportDetails = {
      issuedDate: issuedDate.value,
      reportMonth: reportMonth.value,
      hrmoName: hrmoName.value,
      mayorName: mayorName.value,
    }
    issuedDate.value = details.dateIssued || ''
    if (details.dateIssued) {
      const date = new Date(`${details.dateIssued.slice(0, 10)}T00:00:00`)
      if (!Number.isNaN(date.getTime())) {
        reportMonth.value = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      }
    }
    hrmoName.value = details.hrm || ''
    mayorName.value = details.mayor || ''
  },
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
async function downloadRai() {
  const response = await fetch(`${import.meta.env.BASE_URL}templates/CASUAL%20RAI.xlsx`)
  if (!response.ok) throw new Error('Unable to load the original RAI template.')
  const workbook = await buildRaiWorkbook(await response.arrayBuffer(), {
    employees: props.employees.map((employee) => {
      const row = raiEmployee(employee)
      return {
        ...row,
        period: row.from_date ? `${shortDate(row.from_date)} to ${shortDate(row.to_date)}` : '',
      }
    }),
    issuedDate: issuedDate.value,
    reportMonth: reportMonth.value,
    hrmoName: hrmoName.value,
    hrmoPosition: hrmoPosition.value,
    mayorName: mayorName.value,
    mayorPosition: mayorPosition.value,
  })
  const buffer = await workbook.xlsx.writeBuffer()
  const url = URL.createObjectURL(
    new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  )
  const link = globalThis.document.createElement('a')
  link.href = url
  link.download = 'CASUAL_RAI.xlsx'
  link.click()
  URL.revokeObjectURL(url)
}
async function downloadPdf() {
  const selector = isPlantilla.value
    ? '.plantilla'
    : document.value === 'oath'
      ? '.oath'
      : document.value === 'certificate'
        ? '.certificate'
        : '.service-contract'
  const pages = previewPages.value.querySelectorAll(selector)
  const isStandard =
    isPlantilla.value || document.value === 'job-order' || document.value === 'contract-of-service'
  const pdf = await buildAppointmentPdf(pages, isStandard)
  pdf.save(
    `${isPlantilla.value ? `Casual_Plantilla_${plantillaForm.value.replace('-', '')}` : document.value === 'oath' ? 'Casual_Panunumpa' : document.value === 'certificate' ? 'Casual_Certification' : standardTitle.value.replaceAll(' ', '_')}.pdf`,
  )
}
async function download() {
  if (!canExport.value || !props.employees.length) return
  downloading.value = true
  try {
    await signatoriesReady
    if (isExcel.value) await downloadRai()
    else await downloadPdf()
  } catch (error) {
    Notify.create({ type: 'negative', message: error.message || 'Unable to download the export.' })
  } finally {
    downloading.value = false
  }
}
defineExpose({ download })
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
  align-items: flex-start;
  width: max-content;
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
  width: 1740px;
  min-height: 816px;
  padding: 4px;
  font-family: Arial, sans-serif;
  font-size: 9px;
}
.certificate h1 {
  text-align: center;
}
.rai-header {
  position: relative;
  height: 250px;
}
.rai-form {
  position: absolute;
  top: 0;
  left: 0;
  line-height: 1.45;
  font-size: 10px;
}
.rai-accredited {
  position: absolute;
  top: 14px;
  right: 0;
  width: 462px;
  border: 2px solid #111;
  text-align: center;
  font-style: italic;
  font-size: 10px;
}
.rai-title {
  position: absolute;
  top: 45px;
  left: 50%;
  width: 330px;
  transform: translateX(-50%);
  text-align: center;
  font-size: 13px;
  align-items: center;
}
.rai-title em {
  display: block;
  margin-top: 4px;
  font-size: 10px;
}
.rai-title span {
  display: inline-block;
  min-width: 165px;
  border-bottom: 1px solid #111;
}
.rai-csc-use {
  position: absolute;
  top: 110px;
  right: 0;
  width: 390px;
  height: 76px;
  padding: 3px;
  border: 2px solid #111;
  line-height: 1.7;
}
.rai-csc-use em {
  display: block;
  margin: -3px -3px 0;
  padding-left: 3px;
  border-bottom: 1px solid #111;
  background: #d9d9d9;
}
.rai-agency,
.rai-resolution {
  position: absolute;
  top: 148px;
  display: flex;
  align-items: end;
  gap: 12px;
  font-size: 10px;
}
.rai-agency {
  left: 10px;
}
.rai-agency span {
  width: 240px;
  border-bottom: 1px solid #111;
  text-align: center;
}
.rai-resolution {
  left: 550px;
}
.rai-resolution span {
  width: 135px;
  border-bottom: 1px solid #111;
}
.rai-instructions {
  position: absolute;
  top: 172px;
  left: 0;
  line-height: 1.25;
}
.rai-instructions ol {
  margin: 0;
  padding-left: 105px;
}
.rai-instructions li {
  padding-left: 0;
}
.rai-caption {
  margin: 0 0 5px 2px;
  font-weight: 700;
  font-size: 10px;
}
.rai-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 8px;
}
.rai-col-number {
  width: 18px;
}
.rai-col-date {
  width: 68px;
}
.rai-col-last-name,
.rai-col-first-name,
.rai-col-middle-name {
  width: 82px;
}
.rai-col-extension {
  width: 56px;
}
.rai-col-sex,
.rai-col-pwd {
  width: 48px;
}
.rai-col-level {
  width: 58px;
}
.rai-col-position {
  width: 78px;
}
.rai-col-item {
  width: 54px;
}
.rai-col-grade,
.rai-col-rate,
.rai-col-status {
  width: 62px;
}
.rai-col-period {
  width: 135px;
}
.rai-col-nature {
  width: 80px;
}
.rai-col-publication-date,
.rai-col-publication-code {
  width: 96px;
}
.rai-col-identification,
.rai-col-validation,
.rai-col-action-date,
.rai-col-release-date {
  width: 78px;
}
.rai th,
.rai td {
  border: 1px solid #222;
  padding: 2px;
  vertical-align: middle;
  overflow-wrap: anywhere;
}
.rai th {
  text-align: center;
  font-weight: 400;
}
.rai-table thead tr:first-child th {
  height: 35px;
  font-weight: 700;
}
.rai-table thead tr:last-child th {
  height: 58px;
}
.rai-table tbody tr {
  height: 13px;
}
.rai-footer {
  display: grid;
  grid-template-columns: 1.25fr 0.9fr 0.9fr;
  column-gap: 60px;
  margin-top: 22px;
  font-size: 9px;
}
.rai-certification p {
  width: 250px;
  margin: 20px 0 18px;
  line-height: 1.25;
}
.rai-signature {
  min-width: 205px;
  border-top: 1px solid #111;
  text-align: center;
}
.rai-certification .rai-signature {
  margin-left: 0;
}
.rai-post-audit {
  padding-top: 0;
}
.rai-post-audit .rai-signature {
  margin-top: 78px;
}
.rai-remarks {
  grid-column: 1 / -1;
  margin-top: 20px;
  font-size: 9px;
}
.rai-remarks-use {
  display: block;
  min-height: 16px;
  line-height: 16px;
}
.rai-remarks-grid {
  border-left: 2px solid #111;
  border-right: 2px solid #111;
}
.rai-remarks-row {
  min-height: 16px;
  border-bottom: 1px solid #111;
  line-height: 16px;
}
.rai-remarks-grid .rai-remarks-row:first-child {
  border-top: 2px solid #111;
}
.preview-header {
  position: relative;
  height: 115px;
}
.preview-seal {
  position: absolute;
  top: -5px;
  left: 50px;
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
  width: auto;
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
.office-bar {
  position: relative;
  z-index: 1;
  height: 26px;
  display: flex;
  align-items: center;
  margin: -59px -66px 28px;
  padding-left: 160px;
  background: #008000;
  color: #ffffff;
  font-size: 17px;
  font-weight: 900;
  line-height: 1;
}
.certificate {
  padding: 28px 20px 40px;
}
.certificate-header {
  position: relative;
  height: 59px;
}
.certificate-form {
  position: absolute;
  top: 12px;
  left: 10px;
  font-size: 12px;
  font-style: italic;
  line-height: 1.2;
}
.certificate-seal {
  position: absolute;
  z-index: 2;
  top: -8px;
  left: 104px;
  width: 94px;
  height: 94px;
  object-fit: contain;
  background: #ffffff;
  border-radius: 0%;
  box-sizing: border-box;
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
.certificate-government {
  position: absolute;
  top: 12px;
  left: 200px;
  color: #008000;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.15;
}
.certificate-government strong {
  font-size: 20px;
  letter-spacing: 0.2px;
  line-height: 1.05;
}
.certificate-bar {
  height: 24px;
  margin: 0 -12px;
  background: #008000;
}

.certificate .certificate-title {
  margin: 10px 0 0;
  font-size: 20px;
  line-height: 1.08;
  font-weight: 600;
}
.certificate-content {
  padding: 0 42px;
  font-size: 16px;
}
.certificate .certificate-statement {
  margin: 44px 0 0;
  text-align: justify;
  font-size: 17px;
  line-height: 1.6;
  text-indent: 3em;
}
.certificate-names {
  margin: 16px 0 0 34px;
  font-size: 16px;
}
.certificate-names em {
  display: block;
  text-align: center;
  width: 225px;
}
.certificate-signature {
  width: 177px;
  margin: 24px 40px 0 auto;
  border-top: 1px solid #111;
  text-align: center;
  font-size: 16px;
}
.certificate-date {
  margin-top: 0;
  font-size: 16px;
}
.certificate .certificate-funds {
  margin: 58px 0 0;
  font-size: 20px;
  font-weight: 600;
}
.certificate .certificate-funds-statement {
  margin-top: 42px;
}
.oath {
  padding: 56px 100px;
  font-family: 'Courier New', monospace;
}
.government,
.oath h1,
.mayor {
  text-align: center;
}
.god {
  text-align: justify;
  text-indent: 3em;
  font-size: 16px;
}
.government {
  font-size: 17px;
}
.oath h1 {
  margin: 40px 0 40px;
  font-size: 26px;
}
.oath p {
  text-align: justify;
  font-size: 16px;
  line-height: 1.32;
}
.oath-statement {
  margin: 0 0 20px;
  text-indent: 3em;
}

.oath-heading {
  font-weight: 600;
}

.oath-sign {
  width: 350px;
  margin: 105px 0 0 auto;
  text-align: center;
  font-size: 16px;
}
.oath-sign em {
  display: block;
  text-align: left;
  font-weight: 400;
}
.oath-case {
  margin: 0 0 20px;
}
.line {
  height: 5px;
  margin-top: 10px;
  margin-bottom: 20px;
  background: #000;
}
.oath-closing {
  text-align: justify;
  text-indent: 3em;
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
