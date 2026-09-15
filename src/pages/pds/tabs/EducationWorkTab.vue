<template>
  <div class="education-work-tab">
    <!-- Educational Background Section -->
    <div class="section-block q-mb-xl">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="school" size="18px" color="primary" />
          <div class="section-title">Educational Background</div>
        </div>
        <span class="text-caption text-grey-7">
          Total Records:
          <strong class="text-dark">{{ educationWorkInfo.education?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="educationWorkInfo.education || []"
        :columns="educationColumns"
        row-key="orders"
        hide-pagination
        no-data-label="No educational background recorded"
        class="clean-view-table"
      >
        <template #body-cell-education="props">
          <q-td :props="props" class="text-weight-bold text-dark">
            {{ props.row.education || '-' }}
          </q-td>
        </template>
        <template #body-cell-school="props">
          <q-td :props="props" class="text-weight-medium">
            {{ props.row.school || '-' }}
          </q-td>
        </template>
        <template #body-cell-degree="props">
          <q-td :props="props">
            {{ props.row.degree || '-' }}
          </q-td>
        </template>
        <template #body-cell-date_attended="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_attended || '-' }}
          </q-td>
        </template>
        <template #body-cell-num_units="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.num_units || props.row.year_level || '-' }}
          </q-td>
        </template>
        <template #body-cell-year_level="props">
          <q-td :props="props" class="font-mono text-grey-9">
            {{ props.row.year_level || '-' }}
          </q-td>
        </template>
        <template #body-cell-graduated="props">
          <q-td :props="props">
            <q-badge
              :color="props.row.graduated === 'YES' ? 'green-1' : 'grey-3'"
              :text-color="props.row.graduated === 'YES' ? 'primary' : 'grey-8'"
              class="text-weight-bold q-px-sm"
            >
              {{ props.row.graduated || '-' }}
            </q-badge>
          </q-td>
        </template>
      </q-table>
    </div>

    <q-separator class="q-my-lg divider-soft" />

    <!-- Civil Service Eligibility Section -->
    <div class="section-block q-mb-xl">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="verified" size="18px" color="primary" />
          <div class="section-title">Civil Service Eligibility</div>
        </div>
        <span class="text-caption text-grey-7">
          Total Eligibilities:
          <strong class="text-dark">{{ educationWorkInfo.civil_service?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="educationWorkInfo.civil_service || []"
        :columns="eligibilityColumns"
        row-key="license_no"
        hide-pagination
        no-data-label="No civil service eligibility recorded"
        class="clean-view-table"
      >
        <template #body-cell-service="props">
          <q-td :props="props" class="text-weight-bold text-dark">
            {{ props.row.service || '-' }}
          </q-td>
        </template>
        <template #body-cell-rates="props">
          <q-td :props="props" class="font-mono text-weight-bold text-primary">
            {{ props.row.rates ? `${props.row.rates}%` : '-' }}
          </q-td>
        </template>
        <template #body-cell-dates="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.dates ? date.formatDate(props.row.dates, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-place="props">
          <q-td :props="props">
            {{ props.row.place || '-' }}
          </q-td>
        </template>
        <template #body-cell-license_no="props">
          <q-td :props="props" class="font-mono">
            {{ props.row.license_no || '-' }}
          </q-td>
        </template>
        <template #body-cell-license_date="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.license_date ? date.formatDate(props.row.license_date, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
      </q-table>
    </div>

    <q-separator class="q-my-lg divider-soft" />

    <!-- Work Experience Section -->
    <div class="section-block">
      <div class="section-header row items-center justify-between q-mb-sm">
        <div class="row items-center q-gutter-xs">
          <q-icon name="work" size="18px" color="primary" />
          <div class="section-title">Work Experience</div>
        </div>
        <span class="text-caption text-grey-7">
          Total Experiences:
          <strong class="text-dark">{{ educationWorkInfo.experience?.length || 0 }}</strong>
        </span>
      </div>

      <q-table
        flat
        dense
        :rows="educationWorkInfo.experience || []"
        :columns="workColumns"
        row-key="company"
        hide-pagination
        no-data-label="No work experience recorded"
        class="clean-view-table"
      >
        <template #body-cell-date_from="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_from ? date.formatDate(props.row.date_from, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-date_to="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.date_to ? date.formatDate(props.row.date_to, 'MMM DD, YYYY') : '-' }}
          </q-td>
        </template>
        <template #body-cell-position="props">
          <q-td :props="props" class="text-weight-bold text-dark">
            {{ props.row.position || '-' }}
          </q-td>
        </template>
        <template #body-cell-company="props">
          <q-td :props="props" class="text-weight-medium">
            {{ props.row.company || '-' }}
          </q-td>
        </template>
        <template #body-cell-salary="props">
          <q-td :props="props" class="font-mono">
            {{ props.row.salary ? `₱${Number(props.row.salary).toLocaleString()}` : '-' }}
          </q-td>
        </template>
        <template #body-cell-grade="props">
          <q-td :props="props" class="text-grey-9">
            {{ props.row.grade || '-' }}
          </q-td>
        </template>
        <template #body-cell-status="props">
          <q-td :props="props">
            {{ props.row.status || '-' }}
          </q-td>
        </template>
        <template #body-cell-is_government="props">
          <q-td :props="props">
            <q-badge
              :color="props.row.is_government === 'YES' ? 'green-1' : 'grey-3'"
              :text-color="props.row.is_government === 'YES' ? 'primary' : 'grey-8'"
              class="text-weight-bold q-px-sm"
            >
              {{ props.row.is_government || '-' }}
            </q-badge>
          </q-td>
        </template>
      </q-table>
    </div>
  </div>
</template>

<script setup>
import { date } from 'quasar'

defineProps({
  educationWorkInfo: {
    type: Object,
    required: true,
  },
})

const educationColumns = [
  { name: 'education', label: 'LEVEL', align: 'left', field: 'education' },
  { name: 'school', label: 'NAME OF SCHOOL', align: 'left', field: 'school' },
  { name: 'degree', label: 'BASIC EDUCATION / DEGREE / COURSE', align: 'left', field: 'degree' },
  { name: 'date_attended', label: 'PERIOD OF ATTENDANCE', align: 'left', field: 'date_attended' },
  { name: 'num_units', label: 'HIGHEST LEVEL / UNITS EARNED', align: 'left', field: 'num_units' },
  { name: 'year_level', label: 'YEAR GRADUATED', align: 'right', field: 'year_level' },
  { name: 'graduated', label: 'GRADUATED', align: 'center', field: 'graduated' },
]

const eligibilityColumns = [
  {
    name: 'service',
    label: 'CAREER SERVICE / RA 1080 / BOARD / BAR',
    align: 'left',
    field: 'service',
  },
  { name: 'rates', label: 'RATING', align: 'right', field: 'rates' },
  { name: 'dates', label: 'DATE OF EXAM / CONFERMENT', align: 'left', field: 'dates' },
  { name: 'place', label: 'PLACE OF EXAMINATION / CONFERMENT', align: 'left', field: 'place' },
  { name: 'license_no', label: 'LICENSE NUMBER', align: 'left', field: 'license_no' },
  { name: 'license_date', label: 'DATE OF VALIDITY', align: 'left', field: 'license_date' },
]

const workColumns = [
  { name: 'date_from', label: 'FROM', align: 'left', field: 'date_from' },
  { name: 'date_to', label: 'TO', align: 'left', field: 'date_to' },
  { name: 'position', label: 'POSITION TITLE', align: 'left', field: 'position' },
  {
    name: 'company',
    label: 'DEPARTMENT / AGENCY / OFFICE / COMPANY',
    align: 'left',
    field: 'company',
  },
  { name: 'salary', label: 'MONTHLY SALARY', align: 'right', field: 'salary' },
  { name: 'grade', label: 'SALARY GRADE', align: 'left', field: 'grade' },
  { name: 'status', label: 'STATUS OF APPOINTMENT', align: 'left', field: 'status' },
  { name: 'is_government', label: "GOV'T SERVICE", align: 'center', field: 'is_government' },
]
</script>

<style scoped>
/* Section Headings */
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #176b2c;
}

.divider-soft {
  background-color: #e5e7eb;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

/* Tables */
.clean-view-table {
  background: transparent;
  border: 1px solid #edf2f7;
  border-radius: 4px;
}

:deep(.clean-view-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 10px 16px;
}

:deep(.clean-view-table tbody tr td) {
  padding: 10px 16px;
  font-size: 13.5px;
}
</style>
