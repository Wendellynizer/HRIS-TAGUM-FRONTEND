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
          <div class="pages-stage">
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
                <template v-if="isRai">
                  <section class="page rai">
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
                      <div class="rai-csc-use">
                        <em>For CSC RO/FO's use:</em><br />Date Received:
                      </div>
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
                            Accomplish the Checklist of Common Requirements and sign the
                            certification.
                          </li>
                          <li>
                            Submit the duly accomplished form in electronic and printed copy (2
                            copies) to the CSC Field Office<br />together with the original CSC copy
                            of appointments and supporting documents within the 30th day of the
                            succeeding month.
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
                            DATE<br />(Indicate period of publication)<br />(mm/dd/yyyy to
                            mm/dd/yyyy)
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
                              index < employees.length
                                ? row.nature_of_appointment || 'APPOINTMENT'
                                : ''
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
                            This is to certify that the information contained in this report are
                            true, correct, and complete based on the Plantilla of Personnel and
                            appointment/s issued.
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
                            This is to certify that the appointment/s issued is/are in accordance
                            with existing Civil Service Law, rules, and regulations.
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

                  <section class="page rai rai-checklist">
                    <table class="rai-checklist-table">
                      <colgroup>
                        <col class="rai-checklist-col-no" />
                        <col class="rai-checklist-col-req" />
                        <col class="rai-checklist-col-office" />
                        <col class="rai-checklist-col-office" />
                      </colgroup>
                      <thead>
                        <tr class="rai-checklist-title-row">
                          <th colspan="2">CHECKLIST OF COMMON REQUIREMENTS</th>
                          <th>HRMO</th>
                          <th>CSC FO</th>
                        </tr>
                        <tr class="rai-checklist-instructions-row">
                          <th colspan="4">
                            Instructions: Put a check if the requirements are complete. If
                            incomplete, use the space provided to indicate the name of appointee and
                            the lacking requirement/s.
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr
                          v-for="item in raiChecklistItems"
                          :key="item.number"
                          class="rai-checklist-item-row"
                        >
                          <td class="rai-checklist-no">{{ item.number }}</td>
                          <td class="rai-checklist-req">{{ item.text }}</td>
                          <td></td>
                          <td></td>
                        </tr>
                        <tr class="rai-checklist-cert-row">
                          <td colspan="2" class="rai-checklist-spacer"></td>
                          <td class="rai-checklist-cert">
                            <div class="rai-checklist-cert-box">
                              <p>
                                This is to certify that I have checked the veracity, authenticity,
                                and completeness of all the requirements in support of the
                                appointments attached herein.
                              </p>
                              <div class="rai-checklist-sign">HRMO</div>
                            </div>
                          </td>
                          <td class="rai-checklist-cert">
                            <div class="rai-checklist-cert-box">
                              <p>
                                This is to certify that I have checked all the requirements in
                                support of the appointments attached herein and found these to be [
                                &nbsp; ] complete / [ &nbsp; ] lacking.
                              </p>
                              <div class="rai-checklist-sign">CSC FO Receiving Officer</div>
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <div class="rai-checklist-page-number">Page 2 of 2</div>
                  </section>
                </template>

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
                  <header class="oath-header">
                    <img :src="tagumLogo" alt="City of Tagum Seal" class="oath-seal" />
                    <div class="oath-government">
                      <div>REPUBLIC OF THE PHILIPPINES</div>
                      <div>PROVINCE OF DAVAO DEL NORTE</div>
                      <strong>CITY OF TAGUM</strong>
                    </div>
                  </header>
                  <div class="oath-bar"></div>

                  <div class="oath-form-stamps">
                    <div><strong>SS Porma Blg. 32</strong><br /><em>CS Form No. 32</em></div>
                    <div><strong>Narebisa 2025</strong><br /><em>Revised 2025</em></div>
                  </div>

                  <div class="oath-title-block">
                    <h1 class="oath-heading">PANUNUMPA SA KATUNGKULAN</h1>
                    <div class="oath-subtitle">OATH OF OFFICE</div>
                  </div>

                  <div class="oath-body">
                    <p class="oath-content">
                      <span v-for="(word, idx) in oathWords(row)" :key="idx" class="oath-phrase">
                        <span :class="{ 'oath-highlight': word.highlight }">{{ word.fil }}</span>
                        <span v-if="word.eng" class="oath-sub">{{ word.eng }}</span>
                      </span>
                    </p>

                    <div class="oath-god">
                      <span class="oath-phrase">
                        <span>KASIHAN NAWA AKO NG DIYOS.</span>
                        <span class="oath-sub">SO HELP ME GOD</span>
                      </span>
                    </div>

                    <div class="oath-appointee-wrap">
                      <div class="oath-appointee-name">{{ name(row) }}</div>
                    </div>

                    <div class="oath-id-block">
                      <div>
                        Government ID:
                        <span class="oath-id-value">{{
                          tinNumber(row) ? 'TIN' : '\u00A0'.repeat(24)
                        }}</span>
                      </div>
                      <div>
                        Numero ng ID:
                        <span class="oath-id-value">{{
                          tinNumber(row) || '\u00A0'.repeat(24)
                        }}</span>
                      </div>
                      <div>
                        Araw ng Pagkakaloob:
                        <span class="oath-id-date"></span>
                      </div>
                    </div>

                    <div class="oath-double-line"></div>

                    <p class="oath-closing">
                      Nilagdaan at pinanumpaan sa harap ko ngayong {{ tagalogDate(issuedDate) }} sa
                      {{ venue || 'Tagum City' }}, Davao Del Norte, Pilipinas.
                    </p>

                    <div class="oath-mayor-wrap">
                      <div class="oath-mayor-section">
                        <div class="oath-mayor-name">{{ mayorName || 'City Mayor' }}</div>
                        <div class="oath-mayor-line"></div>
                        <div class="oath-mayor-title">
                          {{ (mayorPosition || 'CITY MAYOR').toUpperCase() }}
                        </div>
                      </div>
                    </div>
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
  venue = ref('Tagum City'),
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
const raiChecklistItems = [
  {
    number: 1,
    text: 'APPOINTMENT FORM (CS Form No. 33-B, Revised 2025) - Certified True Copy of appointment form',
  },
  {
    number: 2,
    text: 'PLANTILLA OF CASUAL APPOINTMENT (CS Form No. 34-B, Revised 2025) - Certified True Copy for CSC',
  },
  {
    number: 3,
    text: 'PERSONAL DATA SHEET (CS Form No. 212, Revised 2025)',
  },
  {
    number: 4,
    text: "PROOF OF ELIGIBILITY - Report of rating/license/certificate of admission to the Bar/ certificate of eligibility/ eligibility card (original copy, authenticated copy, certified true copy, photocopy, scanned copy, or site/screen capture of eligibility using CSC's CSEVS, PRC's LERIS, or SC's Lawyer's List)",
  },
  {
    number: 5,
    text: 'POSITION DESCRIPTION FORM (DBM-CSC Form No. 1, Revised 2017)',
  },
  {
    number: 6,
    text: 'PANUNUMPA SA KATUNGKULAN (SS Porma Blg. 32, Narebisa 2025)',
  },
  {
    number: 7,
    text: 'CERTIFICATE OF ASSUMPTION TO DUTY (CS Form No. 4, Revised 2025)',
  },
]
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
    if (details.dateIssued) {
      issuedDate.value = details.dateIssued
      const date = new Date(`${details.dateIssued.slice(0, 10)}T00:00:00`)
      if (!Number.isNaN(date.getTime())) {
        reportMonth.value = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      }
    }
    if (details.hrm) hrmoName.value = details.hrm
    if (details.mayor) mayorName.value = details.mayor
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
    row.fullname ||
    'EMPLOYEE'
  )
}
function designationLabel(row = {}) {
  const value = String(row.designation || row.position || '').trim()
  return !value || value === '—' ? 'CASUAL EMPLOYEE' : value
}
function tinNumber(row = {}) {
  return String(row.TINNo || row.tin_no || row.tin || '').trim()
}
const tagalogMonths = [
  'Enero',
  'Pebrero',
  'Marso',
  'Abril',
  'Mayo',
  'Hunyo',
  'Hulyo',
  'Agosto',
  'Setyembre',
  'Oktubre',
  'Nobyembre',
  'Disyembre',
]
function tagalogDate(value) {
  if (!value) return ''
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return String(value)
  return `ika-${date.getDate()} ng ${tagalogMonths[date.getMonth()]}, ${date.getFullYear()}`
}
function oathWords(row = {}) {
  return [
    { fil: 'Ako', eng: 'I' },
    { fil: 'si', eng: '' },
    { fil: name(row), eng: '(Name of Appointee)', highlight: true },
    { fil: 'ng', eng: '' },
    { fil: 'TAGUM CITY, DAVAO DEL NORTE', eng: '(Address)', highlight: true },
    { fil: 'na itinalaga bilang', eng: 'having been appointed to' },
    { fil: designationLabel(row), eng: '(Position)', highlight: true },
    { fil: 'ay taimtim na nanunumpa na', eng: 'hereby solemnly swear,' },
    { fil: 'sa abot ng aking kakayahan,', eng: 'to the best of my ability,' },
    {
      fil: 'ang mga katungkulang pinagtalagahan sa akin',
      eng: 'the duties of my present position',
    },
    {
      fil: "at sa dapat gampanan sa iba pang pagkaraan nito'y gagampanan ko",
      eng: 'and of all others that I may hereafter hold',
    },
    { fil: 'sa ilalim ng Republika ng Pilipinas;', eng: 'under the Republic of the Philippines;' },
    {
      fil: 'na aking itataguyod at ipagtatangol ang Saligang Batas ng Pilipinas;',
      eng: 'to uphold and defend the Constitution,',
    },
    {
      fil: 'na tunay na mananalig at tatalima ako rito;',
      eng: 'that I will bear true faith and allegiance to the same;',
    },
    {
      fil: 'na susundin ko ang mga batas at mga kautusang legal,',
      eng: 'that I will obey the laws, legal orders,',
    },
    { fil: 'at mga dekretong pinaiiral ng mga sadyang', eng: 'and decrees promulgated' },
    {
      fil: 'itinakdang maykapangyarihan ng Republika ng Pilipinas;',
      eng: 'by the duly constituted authorities of the Republic of the Philippines;',
    },
    {
      fil: 'at kusa kong babalikatin ang pananagutang ito',
      eng: 'and that I impose this obligation upon myself voluntarily,',
    },
    {
      fil: 'ng walang ano mang pasubali o hangaring umiwas.',
      eng: 'without mental reservation or purpose of evasion.',
    },
  ]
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
.pages-stage {
  display: flex;
  justify-content: center;
  min-width: 100%;
  width: max-content;
}
.pages {
  display: flex;
  flex-direction: column;
  align-items: center;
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
.rai-checklist {
  padding: 16px 18px 14px;
}
.rai-checklist-table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}
.rai-checklist-col-no {
  width: 38px;
}
.rai-checklist-col-req {
  width: 40%;
}
.rai-checklist-col-office {
  width: auto;
}
.rai-checklist-table th,
.rai-checklist-table td {
  border: 2px solid #111;
  padding: 6px 10px;
}
.rai-checklist-title-row th {
  height: 44px;
  font-size: 20px;
  font-weight: 400;
}
.rai-checklist-instructions-row th {
  height: 34px;
  font-size: 14px;
  font-weight: 400;
}
.rai-checklist-item-row td {
  height: 82px;
}
.rai-checklist-no {
  text-align: center;
  font-size: 17px;
}
.rai-checklist-req {
  font-style: italic;
  font-size: 13.5px;
  line-height: 1.3;
  text-align: left;
}
.rai-checklist-table td.rai-checklist-spacer {
  border: 0;
}
.rai-checklist-table td.rai-checklist-cert {
  vertical-align: top;
  padding: 8px 12px 10px;
}
.rai-checklist-cert-box {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 195px;
  font-size: 14.5px;
  line-height: 1.35;
  text-align: left;
}
.rai-checklist-cert-box p {
  margin: 0;
  text-indent: 1.8em;
}
.rai-checklist-sign {
  width: 82%;
  margin: 28px auto 0;
  padding-top: 4px;
  border-top: 1px solid #111;
  text-align: center;
}
.rai-checklist-page-number {
  margin-top: 6px;
  text-align: right;
  font-style: italic;
  font-size: 14px;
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
  padding: 40px 72px 48px;
  font-family: Arial, sans-serif;
  color: #000;
}
.oath-header {
  position: relative;
  height: 59px;
}
.oath-seal {
  position: absolute;
  z-index: 2;
  top: 6px;
  left: 4px;
  width: 90px;
  height: 90px;
  object-fit: contain;
  background: #ffffff;
  padding: 3px;
  box-sizing: border-box;
}
.oath-government {
  position: absolute;
  top: 10px;
  left: 104px;
  color: #00703c;
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.15;
}
.oath-government strong {
  display: block;
  padding-top: 2px;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.05;
}
.oath-bar {
  height: 28px;
  margin: 0 -72px 14px;
  background: #008000;
}
.oath-form-stamps {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 10.5px;
  line-height: 1.25;
  margin-bottom: 16px;
}
.oath-title-block {
  text-align: center;
  margin-bottom: 20px;
}
.oath-heading {
  margin: 6px 0 4px;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
  line-height: 1.3;
}
.oath-subtitle {
  font-size: 14px;
  font-weight: 400;
}
.oath-body {
  font-family: 'Times New Roman', Times, serif;
  font-size: 14.5px;
  line-height: 1.35;
}
.oath-content {
  margin: 0 0 12px;
  text-align: justify;
  text-indent: 2em;
}
.oath-phrase {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  vertical-align: top;
  text-indent: 0;
  margin: 0 4px 8px 0;
  line-height: 1.25;
}
.oath-highlight {
  font-weight: 700;
  text-decoration: underline;
}
.oath-sub {
  margin-top: 2px;
  font-size: 10px;
  font-style: italic;
  color: #7f8c8d;
  line-height: 1.1;
}
.oath-god {
  padding-left: 2em;
  margin-bottom: 12px;
}
.oath-appointee-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 40px;
}
.oath-appointee-name {
  min-width: 260px;
  font-weight: 700;
  text-align: center;
  text-transform: uppercase;
}
.oath-id-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 22px;
  font-size: 14px;
}
.oath-id-value {
  display: inline-block;
  min-width: 140px;
  border-bottom: 1px solid #000;
  text-align: center;
}
.oath-id-date {
  display: inline-block;
  width: 90px;
  border-bottom: 1px solid #000;
}
.oath-double-line {
  width: 100%;
  height: 6px;
  border-top: 1px solid #000;
  border-bottom: 1px solid #000;
  margin: 18px 0;
}
.oath-closing {
  margin: 0 0 14px;
  text-align: justify;
  text-indent: 2em;
  line-height: 1.7;
}
.oath-mayor-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 44px;
}
.oath-mayor-section {
  width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.oath-mayor-name {
  font-weight: 700;
  text-align: center;
  text-transform: uppercase;
}
.oath-mayor-line {
  width: 100%;
  border-bottom: 1px solid #000;
  margin: 2px 0 4px;
}
.oath-mayor-title {
  text-align: center;
  font-size: 12px;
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
