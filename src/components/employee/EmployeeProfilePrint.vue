<template>
  <div class="employee-profile-print-portal">
    <!-- PAGE 1: Personnel Record -->
    <div class="employee-print-page page-1">
      <div class="page-body">
        <!-- Top Identity Header -->
        <div class="print-header">
          <div class="header-photo-box">
            <img
              v-if="resolvedPhoto && !photoFailed"
              :src="resolvedPhoto"
              :alt="resolvedName"
              @error="photoFailed = true"
            />
            <div v-else class="photo-placeholder">
              <span class="photo-placeholder-text">PHOTO</span>
            </div>
          </div>

          <div class="header-details">
            <h1 class="emp-name">{{ resolvedName }}</h1>
            <div class="emp-position">{{ resolvedDesignation }}</div>
            <div class="emp-office">{{ resolvedOffice }}</div>
          </div>
        </div>

        <!-- Section 1: Personal Information -->
        <div class="section-bar">PERSONAL INFORMATION</div>
        <table class="data-table">
          <tbody>
            <tr>
              <td class="label-cell" style="width: 17%">GENDER</td>
              <td class="val-cell" style="width: 33%">{{ resolvedGender }}</td>
              <td class="label-cell" style="width: 17%">CIVIL STATUS</td>
              <td class="val-cell" style="width: 33%">{{ resolvedCivilStatus }}</td>
            </tr>
            <tr>
              <td class="label-cell">BIRTH DATE</td>
              <td class="val-cell">{{ resolvedBirthDate }}</td>
              <td class="label-cell">BLOOD TYPE</td>
              <td class="val-cell">{{ resolvedBloodType }}</td>
            </tr>
            <tr>
              <td class="label-cell">BIRTH PLACE</td>
              <td class="val-cell">{{ resolvedBirthPlace }}</td>
              <td class="label-cell">HOME ADDRESS</td>
              <td class="val-cell">{{ resolvedAddress }}</td>
            </tr>
            <tr>
              <td class="label-cell">FATHER</td>
              <td class="val-cell">{{ resolvedFather }}</td>
              <td class="label-cell">MOTHER</td>
              <td class="val-cell">{{ resolvedMother }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 2: Employment Information -->
        <div class="section-bar">EMPLOYMENT INFORMATION</div>
        <table class="data-table">
          <tbody>
            <tr>
              <td class="label-cell" style="width: 17%">DESIGNATION</td>
              <td class="val-cell" style="width: 33%">{{ resolvedDesignation }}</td>
              <td class="label-cell" style="width: 17%">EMPLOYMENT STATUS</td>
              <td class="val-cell" style="width: 33%">{{ resolvedStatus }}</td>
            </tr>
            <tr>
              <td class="label-cell">OFFICE</td>
              <td class="val-cell">{{ resolvedOffice }}</td>
              <td class="label-cell">MONTHLY RATE</td>
              <td class="val-cell font-mono">{{ resolvedMonthlyRate }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 3: Service Record -->
        <div class="section-bar">SERVICE RECORD</div>
        <table class="data-table">
          <thead>
            <tr class="teal-row">
              <th style="width: 30%">SERVICE TYPE</th>
              <th style="width: 30%">DATE OF ASSUMPTION</th>
              <th style="width: 40%">LENGTH OF SERVICE</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="val-cell">Service Record</td>
              <td class="val-cell">{{ resolvedServiceAssumption }}</td>
              <td class="val-cell">{{ resolvedServiceLength }}</td>
            </tr>
            <tr>
              <td class="val-cell">Government Service Record</td>
              <td class="val-cell">{{ resolvedGovAssumption }}</td>
              <td class="val-cell">{{ resolvedGovLength }}</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 4: Eligibility -->
        <div class="section-bar">ELIGIBILITY</div>
        <table class="data-table">
          <tbody>
            <tr v-for="(item, idx) in resolvedEligibilities" :key="idx">
              <td class="val-cell">{{ item }}</td>
            </tr>
            <tr v-if="!resolvedEligibilities.length">
              <td class="val-cell text-muted">None recorded</td>
            </tr>
          </tbody>
        </table>

        <!-- Section 5: Education Attainment -->
        <div class="section-bar">EDUCATION ATTAINMENT</div>
        <table class="data-table">
          <thead>
            <tr class="teal-row">
              <th style="width: 18%">LEVEL</th>
              <th style="width: 34%">SCHOOL</th>
              <th style="width: 36%">DEGREE / COURSE</th>
              <th style="width: 12%">STATUS</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(edu, idx) in resolvedEducations" :key="idx">
              <td class="val-cell">{{ edu.level }}</td>
              <td class="val-cell">{{ edu.school }}</td>
              <td class="val-cell">{{ edu.degree }}</td>
              <td class="val-cell">{{ edu.status }}</td>
            </tr>
            <tr v-if="!resolvedEducations.length">
              <td colspan="4" class="val-cell text-muted">No education records</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer Page 1 -->
      <div class="print-footer">
        <span class="footer-left">EMPLOYEE PERSONNEL INFORMATION</span>
        <span class="footer-right">Page 1 of {{ totalPages }}</span>
      </div>
    </div>

    <!-- Dynamic Training Pages -->
    <div
      v-for="(chunk, chunkIdx) in trainingChunks"
      :key="chunkIdx"
      :class="['employee-print-page', `page-${chunkIdx + 2}`]"
    >
      <div class="page-body">
        <!-- Top Identity Header -->
        <div class="print-header no-photo">
          <div class="header-details">
            <h1 class="emp-name">{{ resolvedName }}</h1>
            <div class="emp-position">{{ resolvedDesignation }}</div>
            <div class="emp-office">{{ resolvedOffice }}</div>
          </div>
        </div>

        <!-- Section: Trainings & Seminars -->
        <div class="section-bar">
          {{ chunkIdx === 0 ? 'TRAININGS & SEMINARS' : 'TRAININGS & SEMINARS (CONTINUED)' }}
        </div>
        <table class="data-table training-table">
          <thead>
            <tr class="teal-row">
              <th style="width: 6%; text-align: center">NO.</th>
              <th style="width: 68%">TRAINING / SEMINAR TITLE</th>
              <th style="width: 26%">INCLUSIVE DATES</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(t, idx) in chunk" :key="idx">
              <td class="val-cell" style="text-align: center">
                {{ chunkIdx * TRAININGS_PER_PAGE + idx + 1 }}
              </td>
              <td class="val-cell text-uppercase">{{ t.title }}</td>
              <td class="val-cell">{{ t.dates }}</td>
            </tr>
            <tr v-if="!chunk.length">
              <td colspan="3" class="val-cell text-center text-muted">
                No trainings or seminars recorded
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer for Training Page -->
      <div class="print-footer">
        <span class="footer-left">EMPLOYEE PERSONNEL INFORMATION</span>
        <span class="footer-right">Page {{ chunkIdx + 2 }} of {{ totalPages }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { date } from 'quasar'

const props = defineProps({
  profile: {
    type: Object,
    default: null,
  },
})

const photoFailed = ref(false)

function formatDateLong(val) {
  if (!val) return ''
  const parsed = date.extractDate(val, 'YYYY-MM-DD')
  if (date.isValid(parsed)) {
    return date.formatDate(parsed, 'MMMM D, YYYY')
  }
  const d = new Date(val)
  if (!isNaN(d.getTime())) {
    return date.formatDate(d, 'MMMM D, YYYY')
  }
  return val
}

function formatDateSlash(val) {
  if (!val) return ''
  const parsed = date.extractDate(val, 'YYYY-MM-DD')
  if (date.isValid(parsed)) {
    return date.formatDate(parsed, 'MM/DD/YYYY')
  }
  const d = new Date(val)
  if (!isNaN(d.getTime())) {
    return date.formatDate(d, 'MM/DD/YYYY')
  }
  return val
}

function formatCurrency(val) {
  if (val === null || val === undefined || val === '') return '₱0.00'
  const num = Number(val)
  if (isNaN(num)) return `₱${val}`
  return '₱' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatTrainingDates(training) {
  if (!training) return '—'
  const from = formatDateSlash(training.date_from)
  const to = formatDateSlash(training.date_to)
  if (from && to) return `${from} - ${to}`
  if (from) return from
  if (training.dates) return training.dates
  return '—'
}

const p = computed(() => props.profile || {})

const resolvedName = computed(() => {
  return p.value.fullname ? String(p.value.fullname).toUpperCase() : '—'
})

const resolvedDesignation = computed(() => {
  return p.value.position || '—'
})

const resolvedStatus = computed(() => {
  return p.value.appointment_status || '—'
})

const resolvedOffice = computed(() => {
  return p.value.office || '—'
})

const resolvedMonthlyRate = computed(() => {
  const rate = p.value.service_record_summary?.rate_monthly
  if (rate !== null && rate !== undefined && rate !== '') return formatCurrency(rate)
  return '—'
})

const resolvedPhoto = computed(() => {
  return p.value.profile_picture || null
})

const resolvedGender = computed(() => {
  return p.value.sex || '—'
})

const resolvedCivilStatus = computed(() => {
  return p.value.civil_status || '—'
})

const resolvedBirthDate = computed(() => {
  return formatDateLong(p.value.birth_date) || '—'
})

const resolvedBloodType = computed(() => {
  return p.value.blood_type || '—'
})

const resolvedBirthPlace = computed(() => {
  return p.value.birth_place || '—'
})

const resolvedAddress = computed(() => {
  return p.value.address || '—'
})

const resolvedFather = computed(() => {
  return p.value.father_fullname || '—'
})

const resolvedMother = computed(() => {
  return p.value.mother_fullname || '—'
})

const resolvedServiceAssumption = computed(() => {
  return formatDateLong(p.value.service_record_summary?.assumption_date) || '—'
})

const resolvedServiceLength = computed(() => {
  return p.value.service_record_summary?.length_of_service || '—'
})

const resolvedGovAssumption = computed(() => {
  return formatDateLong(p.value.government_record_summary?.assumption_date) || '—'
})

const resolvedGovLength = computed(() => {
  return p.value.government_record_summary?.length_of_service || '—'
})

const resolvedEligibilities = computed(() => {
  const list = p.value.civil_services
  if (Array.isArray(list) && list.length > 0) {
    return list.map((item) => item.civil_serve).filter(Boolean)
  }
  return []
})

const resolvedEducations = computed(() => {
  const list = p.value.educations
  if (Array.isArray(list) && list.length > 0) {
    return list.map((edu) => ({
      level: edu.education || '—',
      school: edu.school || '—',
      degree: edu.degree || '—',
      status:
        edu.graduated && String(edu.graduated).trim().toUpperCase() === 'YES'
          ? 'Graduated'
          : edu.graduated || '—',
    }))
  }
  return []
})

const resolvedTrainings = computed(() => {
  const list = p.value.trainings
  if (Array.isArray(list) && list.length > 0) {
    return list.map((t) => ({
      title: t.training || '—',
      dates: formatTrainingDates(t),
    }))
  }
  return []
})

const TRAININGS_PER_PAGE = 15

const trainingChunks = computed(() => {
  if (!resolvedTrainings.value.length) {
    return [[]]
  }
  const chunks = []
  for (let i = 0; i < resolvedTrainings.value.length; i += TRAININGS_PER_PAGE) {
    chunks.push(resolvedTrainings.value.slice(i, i + TRAININGS_PER_PAGE))
  }
  return chunks
})

const totalPages = computed(() => 1 + trainingChunks.value.length)
</script>

<style>
/* Global print layout styles */
@media screen {
  .employee-profile-print-portal {
    display: none !important;
  }
}

@media print {
  @page {
    size: A4 portrait;
    margin: 0;
  }

  html,
  body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  body.q-body--prevent-scroll {
    overflow: visible !important;
    position: static !important;
  }

  /* Hide entire application and screen modals */
  body > *:not(.employee-profile-print-portal) {
    display: none !important;
  }

  .employee-profile-print-portal {
    display: block !important;
    position: static !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}

/* Page container styling */
.employee-print-page {
  width: 210mm;
  min-height: 297mm;
  height: 297mm;
  max-height: 297mm;
  padding: 12mm 15mm 10mm 15mm;
  box-sizing: border-box;
  margin: 0 auto;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  page-break-after: always;
  break-after: page;
  page-break-inside: avoid;
  break-inside: avoid;
  font-family: Arial, Helvetica, sans-serif;
  color: #0f172a;
}

.employee-print-page:last-child {
  page-break-after: auto;
  break-after: auto;
}

.page-body {
  width: 100%;
}

/* Identity Header */
.print-header {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16px;
  margin-bottom: 14px;
}

.print-header.no-photo {
  margin-bottom: 14px;
  display: block;
}

.header-photo-box {
  width: 92px;
  height: 92px;
  aspect-ratio: 1 / 1;
  border: 1px solid #94a3b8;
  background: #f8fafc;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.header-photo-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.photo-placeholder-text {
  font-size: 12px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 1px;
}

.header-details {
  flex: 1;
  min-width: 0;
}

.header-left {
  flex: 1;
  padding-right: 16px;
}

.emp-name {
  font-size: 26px;
  font-weight: 800;
  color: #1e293b;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  line-height: 1.15;
  margin: 0 0 4px 0;
}

.emp-position {
  font-size: 16px;
  color: #334155;
  font-weight: 600;
  line-height: 1.3;
  margin-bottom: 3px;
}

.emp-office {
  font-size: 14px;
  color: #64748b;
  font-weight: 500;
  line-height: 1.3;
}

.emp-subtitle {
  font-size: 15px;
  color: #475569;
  font-weight: 500;
  margin-bottom: 3px;
}

.emp-document-title {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

/* Section Header Bars (Quasar green-10) */
.section-bar {
  background-color: #1b5e20 !important;
  color: #ffffff !important;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  padding: 7px 10px;
  border: 1px solid #1b5e20;
  margin-top: 10px;
  box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

/* General Data Tables */
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
  table-layout: fixed;
  box-sizing: border-box;
  margin-bottom: 2px;
}

.data-table th,
.data-table td {
  border: 1px solid #cbd5e1;
  padding: 5.5px 8px;
  vertical-align: middle;
  box-sizing: border-box;
  word-break: break-word;
  line-height: 1.35;
}

.data-table .label-cell {
  background-color: #f8fafc !important;
  color: #334155;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 0.2px;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

.data-table .val-cell {
  background-color: #ffffff !important;
  color: #0f172a;
  font-size: 12.5px;
  font-weight: 500;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

/* Subheader Rows (Quasar green-8) */
.data-table thead tr.teal-row th,
.data-table tr.teal-row th {
  background-color: #2e7d32 !important;
  color: #ffffff !important;
  font-weight: 700;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 6px 8px;
  text-align: left;
  border: 1px solid #2e7d32;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

/* Training Table */
.training-table thead {
  display: table-header-group;
}

.training-table tr {
  page-break-inside: avoid;
  break-inside: avoid;
}

.training-table td {
  padding: 5px 8px;
  font-size: 11.5px;
}

.text-uppercase {
  text-transform: uppercase;
}

.text-muted {
  color: #94a3b8;
  font-style: italic;
}

.font-mono {
  font-family: monospace;
}

/* Footer Section */
.print-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11px;
  color: #94a3b8;
  font-weight: 500;
  letter-spacing: 0.4px;
  border-top: 1px solid #f1f5f9;
  padding-top: 6px;
  margin-top: auto;
}
</style>
