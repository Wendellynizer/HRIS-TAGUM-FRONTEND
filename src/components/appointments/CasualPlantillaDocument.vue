<template>
  <section v-for="(group, pageIndex) in pages" :key="pageIndex" class="plantilla">
    <header class="letterhead">
      <div class="green-bar"></div>
      <img :src="tagumLogo" alt="City of Tagum seal" />
      <div class="government">
        <div>REPUBLIC OF THE PHILIPPINES</div>
        <div>PROVINCE OF DAVAO DEL NORTE</div>
        <strong>CITY OF TAGUM</strong>
      </div>
    </header>
    <div class="form-title">
      <div>
        <em>CS Form No. {{ formNumber }}</em
        ><br />Revised 2025
      </div>
      <h1>PLANTILLA OF CASUAL APPOINTMENT</h1>
    </div>
    <div class="form-body">
      <div class="office-details">
        <span>Department/Office:</span><strong>{{ group[0]?.office || '—' }}</strong>
        <span>Source of Funds:</span><strong>{{ group[0]?.charges || 'GENERAL FUND' }}</strong>
      </div>
      <div class="instructions">
        <div>INSTRUCTIONS:</div>
        <div>
          (1)&nbsp; Only a maximum of ten (10) appointees must be listed on each page of the
          Plantilla of Casual Appointments.
        </div>
        <div>
          (2)&nbsp; Indicate ‘NOTHING FOLLOWS’ on the row following the name of the last appointee
          on the last page of the Plantilla.
        </div>
        <div>(3)&nbsp; Provide proper pagination (Page n of n).</div>
        <div>
          (4)&nbsp; For LGUs, (a) Certification issued by the Provincial/City/Municipal Accountant
          that funds are available for the subject appointment/s; and (b) Certification issued by
          the appointing officer/authority that the appointments issued are in accordance with the
          limitations provided under Sec. 325 of Republic Act No. 7160 (CS Form No. 13, s. 2025)
          shall be attached to this form.
        </div>
      </div>
      <table class="appointment-table">
        <colgroup>
          <col
            v-for="(width, index) in columnWidths"
            :key="index"
            :style="{ width: `${width}%` }"
          />
        </colgroup>
        <thead>
          <tr>
            <th colspan="5">NAME OF APPOINTEE/S</th>
            <th rowspan="2">POSITION TITLE<br /><span>(Do not abbreviate)</span></th>
            <th rowspan="2">EQUIVALENT<br />SALARY/JOB/<br />PAY GRADE</th>
            <th rowspan="2">DAILY WAGE</th>
            <th colspan="2">PERIOD OF EMPLOYMENT</th>
            <th v-if="showNature" rowspan="2">NATURE OF APPOINTMENT</th>
            <th colspan="2">ACKNOWLEDGEMENT OF APPOINTEE</th>
          </tr>
          <tr>
            <th></th>
            <th>Last Name</th>
            <th>First Name</th>
            <th>Name<br />Extension<br />(Jr/III)</th>
            <th>Middle Name</th>
            <th class="period-heading">From<br />(day/month/year)</th>
            <th class="period-heading">To<br />(day/month/year)</th>
            <th>Signature</th>
            <th>Date Received</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in group" :key="row.id || index" class="employee-row">
            <td>{{ pageIndex * 10 + index + 1 }}.</td>
            <td class="surname" :style="surnameStyle(row.surname)">{{ row.surname }}</td>
            <td>{{ row.firstname }}</td>
            <td>{{ row.name_extension || '' }}</td>
            <td>{{ row.middlename }}</td>
            <td>{{ formatPositionTitle(row.designation) }}</td>
            <td class="center">{{ row.grade || row.salary_grade }}</td>
            <td class="amount">{{ money(row.rate_day) }}</td>
            <td class="period">{{ formDate(row.from_date) }}</td>
            <td class="period">{{ formDate(row.to_date) }}</td>
            <td v-if="showNature" class="nature">{{ row.nature_of_appointment || '' }}</td>
            <td></td>
            <td></td>
          </tr>
          <tr class="remaining-space">
            <td v-for="column in columnWidths.length" :key="column">
              <em v-if="column === 3 && pageIndex === pages.length - 1">***Nothing follows***</em>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td :colspan="columnWidths.length">
              The above named personnel are hereby hired/appointed as casuals at the rate of
              compensation stated opposite their names for the period indicated. It is understood
              that such employment will cease automatically at the end of the period stated unless
              renewed. Any or all of them may be laid-off any time before the expiration of the
              employment period when their services are no longer needed or funds are no longer
              available or the project has already been completed/finished or their performance are
              below par.
            </td>
          </tr>
        </tfoot>
      </table>
      <div class="certifications">
        <div class="certification">
          <strong>CERTIFICATION</strong>
          <p>
            This is to certify that all the requirements and supporting documents pursuant to the
            2025 Omnibus Rules on Appointments and Other Human Resource Actions have been complied
            with, reviewed, and found in order.
          </p>
          <div class="signature">
            <strong>{{ hrmoName }}</strong
            ><span>{{ hrmoPosition }}</span>
          </div>
          <div class="signature-date">
            Date:<span>{{ formDate(issuedDate) }}</span>
          </div>
        </div>
        <div class="appointing">
          <div>APPOINTING OFFICER/AUTHORITY</div>
          <div class="signature">
            <strong>{{ mayorName }}</strong
            ><span>{{ mayorPosition }}</span>
          </div>
          <div class="signature-date">
            Date:<span>{{ formDate(issuedDate) }}</span>
          </div>
        </div>
        <div class="accreditation">
          <strong>ACCREDITED PURSUANT TO:</strong>
          <div>
            CSC Resolution No.: <span>{{ resolutionNo }}</span>
          </div>
          <div>
            Date: <span>{{ formDate(accreditationDate) }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="page-number">Page {{ pageIndex + 1 }} of {{ pages.length }}</div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import tagumLogo from '@/assets/tagumlogo.png'
const props = defineProps({
  formNumber: { type: String, default: '34-B' },
  employees: { type: Array, default: () => [] },
  hrmoName: String,
  hrmoPosition: String,
  mayorName: String,
  mayorPosition: String,
  issuedDate: String,
  resolutionNo: String,
  accreditationDate: String,
})
const showNature = computed(() => props.formNumber === '34-D')
const columnWidths = computed(() =>
  showNature.value
    ? [1.8, 10.0, 9.5, 5, 7.2, 14.0, 6.8, 6.6, 7.4, 7.4, 8.8, 8, 7.5]
    : [1.8, 11.0, 11.2, 5.6, 8.3, 16.5, 6.8, 6.8, 7.4, 7.4, 9.2, 8],
)
const pages = computed(() =>
  Array.from({ length: Math.max(1, Math.ceil(props.employees.length / 10)) }, (_, index) =>
    props.employees.slice(index * 10, (index + 1) * 10),
  ),
)
function formatPositionTitle(value) {
  if (!value) return ''
  let title = String(value)
  while (/\([^()]*\)/.test(title)) {
    title = title.replace(/\s*\([^()]*\)/g, '')
  }
  return title.replace(/\s{2,}/g, ' ').trim()
}
function surnameStyle(value) {
  const text = String(value || '').trim()
  if (!text) return undefined
  const usableWidth = showNature.value ? 112 : 124
  const estimatedWidth = text.length * 9.5
  if (estimatedWidth <= usableWidth) return undefined
  const fontSize = Math.max(7, Number(((usableWidth / estimatedWidth) * 12).toFixed(1)))
  return { fontSize: `${fontSize}px` }
}
function formDate(value) {
  if (!value) return ''
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
}
function money(value) {
  return value == null || value === ''
    ? ''
    : Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
}
</script>

<style scoped>
.plantilla * {
  box-sizing: border-box;
}
.plantilla {
  box-sizing: border-box;
  width: 1344px;
  min-height: 816px;
  padding: 28px 28px 22px;
  background: white;
  color: black;
  font-family: Arial, sans-serif;
  font-size: 12px;
  line-height: 1.15;
  position: relative;
  box-shadow: 0 8px 28px #0f172a29;
}
.letterhead {
  height: 88px;
  position: relative;
}
.green-bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 24px;
  background: #008000;
}
.letterhead img {
  position: absolute;
  left: 26px;
  top: 0;
  width: 91px;
  height: 91px;
  object-fit: contain;
  z-index: 1;
  background: white;
}
.government {
  position: absolute;
  left: 130px;
  top: 17px;
  color: #008000;
  font-size: 12px;
}
.government strong {
  display: block;
  font-size: 18px;
  font-weight: 800;
  top: 3px;
}
.form-title {
  position: relative;
  min-height: 54px;
  padding-top: 4px;
}
.form-title h1 {
  position: absolute;
  top: 22px;
  left: 0;
  right: 0;
  margin: 0;
  text-align: center;
  font-size: 16px;
  line-height: 20px;
  font-weight: 700;
}
.form-body {
  width: 94%;
}
.office-details {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr) 112px 330px;
  gap: 10px;
  align-items: start;
  margin: 4px 0 10px;
}
.office-details strong {
  text-transform: uppercase;
}
.instructions {
  font-size: 10.5px;
  line-height: 12.5px;
  margin-bottom: 3px;
}
.appointment-table {
  height: 320px;
  /* Draw each grid edge once. Collapsed cell borders are painted twice by
     html2canvas, making the downloaded PDF heavier than the preview. */
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
  width: 100%;
  border: 0;
  border-top: 1px solid #555;
  border-left: 1px solid #555;
  font-size: 12px;
}
.appointment-table th,
.appointment-table td {
  border: 0;
  border-right: 1px solid #555;
  border-bottom: 1px solid #555;
  padding: 1px 3px;
  overflow-wrap: anywhere;
}
.appointment-table thead tr:first-child {
  height: 40px;
}
.appointment-table thead tr:nth-child(2) {
  height: 43px;
}
.appointment-table th {
  text-align: center;
  font-size: 11px;
  line-height: 12px;
  font-weight: 700;
}
.appointment-table th span,
.appointment-table thead tr:nth-child(2) th {
  font-weight: 400;
}
.appointment-table .period-heading {
  font-size: 9px;
}
.employee-row {
  height: 18px;
  font-weight: 700;
}
.employee-row td {
  text-transform: uppercase;
}
.employee-row td:first-child {
  white-space: nowrap;
  padding: 1px;
  font-size: 10px;
}
.employee-row .surname {
  white-space: nowrap;
}
.employee-row .period {
  text-transform: none;
  font-size: 9px;
  white-space: nowrap;
  padding-left: 2px;
  padding-right: 2px;
}
.center {
  text-align: center;
}
.nature {
  font-size: 10px;
}
.amount {
  text-align: right;
  white-space: nowrap;
  font-size: 11px;
}
.remaining-space td {
  vertical-align: top;
}
.remaining-space {
  height: auto;
}
.remaining-space em {
  font-weight: 400;
  font-size: 11px;
  white-space: nowrap;
}
.appointment-table tfoot td {
  padding: 4px 2px;
  font-size: 10.5px;
  line-height: 12.5px;
}
.certifications {
  display: grid;
  grid-template-columns: 270px 245px 1fr;
  column-gap: 110px;
  margin-top: 10px;
  font-size: 11px;
}
.certification p {
  margin: 10px 0 20px;
  text-align: justify;
  line-height: 14px;
  min-height: 70px;
}
.signature {
  font-size: 13px;
  text-align: center;
}
.signature strong {
  display: block;
  border-bottom: 1px solid black;
  min-height: 18px;
  text-transform: uppercase;
}
.signature span {
  display: block;
}
.appointing .signature {
  margin-top: 100px;
}
.signature-date {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 20px;
  margin-top: 12px;
  font-size: 11px;
}
.signature-date span {
  min-width: 158px;
  text-align: center;
  border-bottom: 1px solid black;
  padding-bottom: 3px;
}
.accreditation > div {
  margin-top: 24px;
  text-align: center;
  font-size: 10px;
}
.accreditation > div + div {
  margin-top: 14px;
}
.accreditation span {
  display: inline-block;
  min-width: 90px;
  border-bottom: 1px solid black;
}
.page-number {
  position: absolute;
  bottom: 12px;
  right: 28px;
  text-align: right;
  font-size: 10px;
  margin-top: 18px;
}
</style>
