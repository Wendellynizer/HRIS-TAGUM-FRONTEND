<template>
  <section v-for="(group, pageIndex) in pages" :key="pageIndex" class="service-contract">
    <div class="document-body">
      <header>
        <div>Republic of the Philippines</div>
        <div>Province of Davao del Norte</div>
        <strong>CITY OF TAGUM</strong>
        <div v-if="isJobOrder" class="job-title">
          <h1>JOB ORDER</h1>
          <strong>(CONTRACT OF SERVICE)</strong>
        </div>
        <h1 v-else class="contract-title">CONTRACT OF SERVICE</h1>
      </header>
      <div class="assignment">
        <div>OFFICE ASSIGNMENT: {{ group[0]?.office || '—' }}</div>
        <div>FUNDING / CHARGES: {{ group[0]?.charges || '—' }}</div>
      </div>
      <table>
        <colgroup>
          <col style="width: 37.2%" />
          <col style="width: 26.2%" />
          <col style="width: 6%" />
          <col style="width: 9.2%" />
          <col style="width: 9.2%" />
          <col style="width: 12.2%" />
        </colgroup>
        <thead>
          <tr>
            <th rowspan="2">Name of<br />Appointee's</th>
            <th rowspan="2">Designation</th>
            <th rowspan="2">Rate Per<br />{{ isJobOrder ? 'Day' : 'Month' }}</th>
            <th colspan="2">Period of Employment</th>
            <th rowspan="2">Acknowledgment</th>
          </tr>
          <tr>
            <th>From</th>
            <th>To</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(employee, index) in group" :key="employee.id || index" class="employee-row">
            <td>{{ pageIndex * 11 + index + 1 }}. {{ employeeName(employee) }}</td>
            <td class="designation">{{ employee.designation }}</td>
            <td class="rate">{{ money(isJobOrder ? employee.rate_day : employee.rate_month) }}</td>
            <td class="period">{{ periodDate(employee.from_date) }}</td>
            <td class="period">{{ periodDate(employee.to_date) }}</td>
            <td>
              <span class="acknowledgment">{{ pageIndex * 11 + index + 1 }}.<span></span></span>
            </td>
          </tr>
          <tr class="remaining-space">
            <td>
              <span v-if="pageIndex === pages.length - 1" class="nothing-follows"
                >***** Nothing follows *****</span
              >
            </td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        </tbody>
      </table>
      <div class="terms">
        The said {{ isJobOrder ? 'Job Order' : 'Contract of Service' }} shall automatically cease
        upon its expiration as stipulated above, unless renewed. However, services of any or all of
        the above-named can be terminated prior to the expiration of this
        {{ isJobOrder ? 'Job Order' : 'Contract of Service' }} for lack of funds or when their
        services are no longer needed. The above-named hereby attests that he/she is not related
        within the third degree (fourth degree in case of LGUs) of consanguinity or affinity to the
        1) hiring authority and/or 2) representatives of the hiring agency; that he/she has not been
        previously dismissed from government service by reason of an administrative offense. That
        he/she is not a holder of fake eligibility. Furthermore, the services rendered hereunder is
        not considered or will never be accredited as government services.
      </div>
      <div class="signatories">
        <div v-for="(signatory, index) in signatories" :key="index">
          <div class="signature-label">{{ signatureLabels[index] }}</div>
          <div class="signature-name">{{ signatory.name }}</div>
          <div class="signature-position">{{ signatory.position }}</div>
        </div>
      </div>
      <footer>
        Page {{ pageIndex + 1 }} of {{ pages.length }}<small>{{ issuedDateLabel }}</small>
      </footer>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({
  employees: { type: Array, default: () => [] },
  status: String,
  signatories: { type: Array, default: () => [] },
  issuedDate: String,
})
const isJobOrder = computed(() => props.status === 'CONTRACTUAL')
const pages = computed(() =>
  Array.from({ length: Math.max(1, Math.ceil(props.employees.length / 11)) }, (_, index) =>
    props.employees.slice(index * 11, (index + 1) * 11),
  ),
)
const signatureLabels = [
  'Prepared by:',
  'Certified as to Appropriation/Obligation:',
  'Recommending Approval:',
  'APPROVED BY:',
]
function employeeName(employee) {
  if (employee.fullname2) return employee.fullname2.toUpperCase()
  const middleInitials = String(employee.middlename || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `${word[0]}.`)
    .join(' ')
  const givenNames = [employee.firstname, middleInitials, employee.name_extension]
    .filter(Boolean)
    .join(' ')
  return (
    [employee.surname || employee.lastname, givenNames].filter(Boolean).join(', ') ||
    employee.displayName ||
    employee.fullname1 ||
    employee.fullname ||
    employee.name ||
    ''
  ).toUpperCase()
}
function periodDate(value) {
  if (!value) return ''
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  if (Number.isNaN(date.getTime())) return String(value)
  return `${date.toLocaleDateString('en-US', { month: 'short' })}. ${date.getDate()}, ${date.getFullYear()}`
}
function money(value) {
  return value == null || value === ''
    ? ''
    : Number(value).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
const issuedDateLabel = computed(() => {
  if (!props.issuedDate) return ''
  const date = new Date(`${props.issuedDate.slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' })
})
</script>

<style scoped>
.service-contract,
.service-contract * {
  box-sizing: border-box;
}
.service-contract {
  width: 1344px;
  min-height: 816px;
  padding: 44px 48px 36px;
  background: white;
  color: black;
  font:
    14px Arial,
    sans-serif;
  line-height: 1.15;
  box-shadow: 0 8px 28px #0f172a29;
}
.document-body {
  width: 100%;
}
header {
  text-align: center;
}
header > div:not(.job-title) {
  line-height: 24px;
}
header > strong {
  display: block;
  font-size: 16px;
  line-height: 18px;
}
h1 {
  font-size: 16px;
  line-height: 19px;
  margin: 0;
  font-weight: 700;
}
.contract-title {
  margin-top: 28px;
}
.job-title {
  margin-top: 8px;
}
.job-title h1 {
  font-size: 22px;
  line-height: 24px;
}
.job-title strong {
  font-size: 16px;
  line-height: 18px;
}
.assignment {
  font-weight: 700;
  text-transform: uppercase;
  margin: 6px 0 8px;
  line-height: 16px;
  overflow-wrap: anywhere;
}
table {
  font-size: 13px;
  width: 100%;
  height: 376px;
  table-layout: fixed;
  border-collapse: separate;
  border-spacing: 0;
  border-top: 1px solid #555;
  border-left: 1px solid #555;
  border-bottom: 1px solid #555;
}
th,
td {
  border: 0;
  border-right: 1px solid #555;
  padding: 0 8px;
}
th {
  font-size: 14px;
  padding-left: 3px;
  padding-right: 3px;
  font-weight: 400;
  text-align: center;
  border-bottom: 1px solid #555;
  line-height: 16px;
}
thead tr:first-child {
  height: 24px;
}
thead tr:nth-child(2) {
  height: 17px;
}
.employee-row {
  height: 29px;
}
.employee-row td {
  vertical-align: middle;
  overflow-wrap: anywhere;
}
.designation {
  text-transform: uppercase;
}
.rate {
  text-align: right;
  white-space: nowrap;
  padding-left: 3px;
  padding-right: 3px;
  font-size: 13px;
}
.period {
  text-align: center;
  white-space: nowrap;
  font-size: 13px;
  padding-left: 3px;
  padding-right: 3px;
}
.acknowledgment {
  display: flex;
  align-items: baseline;
  font-size: 13px;
  white-space: nowrap;
}
.acknowledgment span {
  border-bottom: 1px solid #555;
  width: 96px;
}
.remaining-space td {
  vertical-align: top;
}
.nothing-follows {
  display: block;
  text-align: center;
  padding-top: 2px;
  font-size: 13px;
  white-space: nowrap;
}
.terms {
  font-size: 11px;
  line-height: 12.5px;
  text-align: justify;
  margin-top: 2px;
  padding-bottom: 3px;
  border-bottom: 1px solid #555;
}
.signatories {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding-top: 14px;
}
.signature-label {
  text-align: center;
  font-size: 13px;
  min-height: 18px;
}
.signature-name {
  font-size: 14px;
  text-transform: uppercase;
  font-weight: 700;
  text-align: center;
  margin-top: 23px;
  min-height: 16px;
}
.signature-position {
  text-align: center;
  font-size: 14px;
}
footer {
  text-align: right;
  margin: 16px 0 0;
  font-size: 13px;
}
footer small {
  display: block;
  font-size: 9px;
  font-style: italic;
}
</style>
