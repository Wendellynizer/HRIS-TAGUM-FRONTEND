<template>
  <div class="q-pa-md dashboard-page">
    <div class="dashboard-header-row">
      <div class="dashboard-hero">
        <div class="hero-copy">
          <h1>Hello, {{ firstname || 'Guest User' }}</h1>
          <p>Here's your workforce overview for today.</p>
        </div>

        <div class="hero-meta">
          <div class="hero-date">
            <q-icon name="calendar_today" size="18px" />
            {{ formattedToday }}
          </div>
        </div>
      </div>

      <q-card class="card request-summary-card">
        <q-card-section class="request-summary-section">
          <div class="request-summary-heading">
            <q-avatar size="30px" class="request-summary-avatar">
              <q-icon name="pending_actions" size="17px" />
            </q-avatar>
            <div class="request-summary-heading-copy">
              <div class="text-subtitle2 text-weight-bold">Pending Requests</div>
              <div class="text-caption request-summary-review">Needs your review</div>
            </div>
          </div>

          <div class="request-summary-items">
            <button
              v-for="item in requestCards"
              :key="item.label"
              type="button"
              class="request-summary-item"
              @click="handleKpiSelect(item)"
            >
              <q-icon :name="item.icon" size="20px" class="request-count-icon" />
              <span class="request-summary-copy">
                <span class="request-summary-label">{{ item.label }}</span>
                <span class="request-summary-value">{{ item.value }}</span>
              </span>
              <q-icon name="chevron_right" size="18px" class="request-summary-arrow" />
            </button>
          </div>
        </q-card-section>
      </q-card>
    </div>

    <div class="kpi-grid">
      <KPICard v-for="item in kpiCards" :key="item.label" :item="item" @select="handleKpiSelect" />
    </div>

    <div class="dashboard-overview-grid">
      <div class="demographics-stack">
        <q-card class="card workforce-card shadow-2">
          <q-card-section class="demographics-header">
            <div class="row items-center justify-between q-col-gutter-md">
              <div class="row items-center justify-between q-mb-none q-col-gutter-sm">
                <div class="row items-center q-gutter-sm">
                  <q-avatar size="38px" class="section-icon info">
                    <q-icon name="people" size="20px" />
                  </q-avatar>

                  <div class="col q-gutter-none">
                    <div class="text-h6 text-weight-bold">Workforce Demographics</div>
                    <div class="text-caption text-grey-6">Age and gender distribution</div>
                  </div>
                </div>
              </div>

              <q-input
                v-model="selectedDate"
                outlined
                dense
                label="As of date"
                readonly
                style="min-width: 180px"
              >
                <template #append>
                  <q-icon name="event" class="cursor-pointer">
                    <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                      <q-date v-model="selectedDate" mask="YYYY-MM-DD" today-btn>
                        <div class="row items-center justify-end">
                          <q-btn v-close-popup label="Close" color="primary" flat />
                        </div>
                      </q-date>
                    </q-popup-proxy>
                  </q-icon>
                </template>
              </q-input>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="relative-position demographics-body">
            <q-inner-loading :showing="loading" color="primary" />

            <div class="demographics-grid">
              <section class="age-distribution-panel">
                <div class="section-kicker q-mb-sm">Age Distribution</div>

                <div v-for="item in ageBrackets" :key="item.label" class="age-row">
                  <div class="row justify-between">
                    <span>{{ item.label }}</span>
                    <span class="text-weight-bold">{{ item.value }}</span>
                  </div>

                  <q-linear-progress
                    :value="progressValue(item.value)"
                    rounded
                    size="7p  x"
                    class="q-mt-xs"
                  />
                </div>
              </section>

              <section class="gender-distribution-panel">
                <div class="row items-center justify-between q-mb-md">
                  <div class="section-kicker">Gender Distribution</div>
                  <div class="text-caption text-grey-6">{{ totalEmployees }} total employees</div>
                </div>

                <div class="gender-summary compact">
                  <div v-for="item in genderSummary" :key="item.label" class="gender-summary-row">
                    <div class="row items-center justify-between">
                      <div class="row items-center q-gutter-sm">
                        <span :class="['gender-marker', item.tone]" />
                        <span class="text-body2 text-weight-medium">{{ item.label }}</span>
                      </div>
                      <div class="text-body2 text-weight-bold">
                        {{ item.value }}
                        <span class="text-caption text-grey-6">({{ item.percent }}%)</span>
                      </div>
                    </div>
                    <q-linear-progress
                      :value="item.percent / 100"
                      rounded
                      size="7px"
                      :color="item.color"
                      track-color="grey-3"
                      class="q-mt-sm"
                    />
                  </div>
                </div>
              </section>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="monitoring-stack">
        <q-card class="card monitoring-card shadow-1">
          <q-card-section class="monitoring-section">
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon warning">
                <q-icon name="hourglass_bottom" size="20px" />
              </q-avatar>
              <div class="col">
                <div class="row items-center justify-between">
                  <div class="text-h6 text-weight-bold">Approaching Retirement</div>
                  <q-chip dense color="warning" text-color="white" size="sm">
                    {{ retirementSoon.length }}
                  </q-chip>
                </div>
                <div class="text-caption text-grey-6">
                  {{ retirementSoon.length }} turning 65 within 6 months
                </div>
              </div>
            </div>
          </q-card-section>

          <q-table
            dense
            flat
            :rows="retirementSoon.slice(0, 5)"
            :columns="retirementColumns"
            row-key="id"
            :rows-per-page-options="[0]"
            hide-bottom
            class="monitoring-table employee-monitoring-table"
            no-data-label="No employees approaching retirement"
          />
        </q-card>

        <q-card class="card monitoring-card">
          <q-card-section class="monitoring-section">
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon danger">
                <q-icon name="elderly" size="20px" />
              </q-avatar>
              <div class="col">
                <div class="row items-center justify-between">
                  <div class="text-h6 text-weight-bold">Employees 65+</div>
                  <q-chip dense color="red" text-color="white" size="sm">
                    {{ seniorEmployees.length }}
                  </q-chip>
                </div>
                <div class="text-caption text-grey-6">
                  {{ seniorEmployees.length }} currently aged 65 and above
                </div>
              </div>
            </div>
          </q-card-section>

          <q-table
            dense
            flat
            :rows="seniorEmployees.slice(0, 5)"
            :columns="seniorColumns"
            row-key="id"
            :rows-per-page-options="[0]"
            hide-bottom
            class="monitoring-table employee-monitoring-table"
            no-data-label="No employees aged 65 and above"
          />
        </q-card>
      </div>

      <q-card class="card contracts-ending-card">
        <q-card-section class="contracts-section">
          <div class="contracts-heading">
            <q-avatar size="36px" class="section-icon accent">
              <q-icon name="timer" size="20px" />
            </q-avatar>
            <div class="col">
              <div class="text-h6 text-weight-bold">Contracts Ending Soon</div>
              <div class="text-caption text-grey-6">
                Casual & Job Order ending within 2 months from {{ displaySelectedDate }}
              </div>
            </div>
            <div class="contract-counts">
              <div v-for="item in contractSummary" :key="item.label" class="contract-count-card">
                <!-- <q-avatar size="32px" :class="['contract-icon', item.tone]">
                  <q-icon :name="item.icon" size="17px" />
                </q-avatar> -->
                <div>
                  <div class="count-label">{{ item.label }}</div>
                  <div class="count-value">{{ item.value }}</div>
                </div>
              </div>
              <!-- <q-chip dense color="primary" text-color="white" size="sm">
                {{ contractsEndingSoon.length }} total
              </q-chip> -->
            </div>
          </div>
        </q-card-section>

        <q-table
          flat
          :rows="contractsEndingSoon"
          :columns="contractColumns"
          row-key="id"
          :rows-per-page-options="[5]"
          class="monitoring-table"
          no-data-label="No contracts ending soon"
        />
      </q-card>

      <q-card class="card announcement-card shadow-1">
        <q-card-section class="announcement-section">
          <div class="row items-center q-gutter-sm q-mb-sm">
            <q-avatar size="34px" class="section-icon info">
              <q-icon name="campaign" size="18px" />
            </q-avatar>
            <div class="text-subtitle1 text-weight-bold">Announcements</div>
          </div>

          <q-separator class="q-mb-md" />

          <div v-if="announcements.length" class="announcement-display">
            <div class="announcement-media">
              <div
                v-if="currentAnnouncement?.image || currentAnnouncement?.documentUrl"
                class="announcement-asset"
              >
                <img
                  v-if="currentAnnouncement.image"
                  :src="currentAnnouncement.image"
                  alt="Announcement media"
                />
                <div v-else class="announcement-document-card">
                  <q-icon name="description" size="32px" />
                  <span>{{ currentAnnouncement.documentLabel || 'Announcement document' }}</span>
                  <q-btn
                    v-if="currentAnnouncement.documentUrl"
                    dense
                    flat
                    color="primary"
                    icon="open_in_new"
                    label="Open file"
                    :href="currentAnnouncement.documentUrl"
                    target="_blank"
                  />
                </div>
              </div>

              <div v-else class="announcement-default-illustration">
                <q-icon name="campaign" size="38px" />
                <div class="text-caption text-grey-6">Latest announcement</div>
              </div>
            </div>

            <div class="announcement-copy">
              <div class="row items-start justify-between q-gutter-sm">
                <div class="text-subtitle2 text-weight-bold text-uppercase">
                  {{ currentAnnouncement.title }}
                </div>
                <div class="text-caption text-grey-6">{{ currentAnnouncement.date }}</div>
              </div>
              <div
                v-if="currentAnnouncement.content"
                class="text-body2 text-grey-7 q-mt-sm text-capitalize"
              >
                {{ currentAnnouncement.content }}
              </div>
            </div>

            <div
              v-if="announcements.length > 1"
              class="announcement-controls row items-center justify-center q-mt-none"
            >
              <div class="row items-center q-gutter-xs">
                <q-btn
                  flat
                  round
                  dense
                  icon="chevron_left"
                  color="grey-7"
                  @click="showPreviousAnnouncement"
                />
                <div class="row items-center q-gutter-xs">
                  <q-btn
                    v-for="(announcement, index) in announcements"
                    :key="`${announcement.id}-dot`"
                    round
                    dense
                    :size="currentAnnouncementIndex === index ? 'sm' : 'xs'"
                    :color="currentAnnouncementIndex === index ? 'primary' : 'grey-5'"
                    class="announcement-dot"
                    @click="goToAnnouncement(index)"
                  />
                </div>
                <q-btn
                  flat
                  round
                  dense
                  icon="chevron_right"
                  color="grey-7"
                  @click="showNextAnnouncement"
                />
              </div>
            </div>
          </div>

          <div v-else class="announcement-display">
            <div class="announcement-media">
              <div class="announcement-default-illustration">
                <q-icon name="campaign" size="38px" />
                <div class="text-caption text-grey-6">No announcements available</div>
              </div>
            </div>

            <div class="announcement-copy">
              <div class="row items-start justify-between q-gutter-sm">
                <div class="text-subtitle2 text-weight-bold">No announcements available</div>
              </div>
            </div>
          </div>
        </q-card-section>
      </q-card>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import KPICard from '@/components/dashboard/KPICard.vue'
import announcementService from '@/services/announcementService'
import employeeProfileService from '@/services/employeeProfileService'
import { useUserStore } from '@/stores/userStore.js'
import { useRequestCountsStore } from '@/stores/requestCountsStore'

const router = useRouter()
const userStore = useUserStore()
const requestCountsStore = useRequestCountsStore()
const { firstname } = storeToRefs(userStore)

const employees = ref([])
const loading = ref(false)
const selectedDate = ref(new Date().toISOString().slice(0, 10))
const currentAnnouncementIndex = ref(0)
let announcementRotationTimer = null
const announcements = ref([])

const currentAnnouncement = computed(
  () => announcements.value[currentAnnouncementIndex.value] || announcements.value[0] || null,
)

function formattedTodayDisplay() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function buildAttachmentUrl(path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path

  const baseUrl = import.meta.env.APP_BASE_URL || ''
  const normalizedPath = String(path).replace(/^\/+/, '')
  if (!baseUrl) return `/${normalizedPath}`

  return `${baseUrl.replace(/\/+$/, '')}/storage/${normalizedPath}`
}

function isImageAttachment(path) {
  return /\.(apng|avif|gif|jpe?g|png|svg|webp)$/i.test(String(path || '').split('?')[0])
}

function normalizeAnnouncement(item) {
  const text = item.Announcement ?? item.announcement ?? ''
  const attachment = item.img || item.attachment || item.document || ''
  const attachmentUrl = buildAttachmentUrl(attachment)
  const firstLine = String(text)
    .split('\n')
    .find((line) => line.trim())
    ?.trim()

  return {
    id: item.ID ?? item.id ?? text,
    title: firstLine || 'Announcement',
    date: item.created_at ? formatDate(parseDate(item.created_at)) : formattedTodayDisplay(),
    content: text,
    image: isImageAttachment(attachment) ? attachmentUrl : '',
    documentUrl: !isImageAttachment(attachment) ? attachmentUrl : '',
    documentLabel: attachment ? String(attachment).split('/').pop() : '',
  }
}

async function fetchAnnouncements() {
  try {
    const response = await announcementService.list()
    const payload = response?.data
    const rows = Array.isArray(payload) ? payload : (payload?.data ?? [])
    announcements.value = rows.map(normalizeAnnouncement)
  } catch (error) {
    console.error('Failed to load announcements:', error)
    announcements.value = []
  }
}

function showNextAnnouncement() {
  if (!announcements.value.length) return
  currentAnnouncementIndex.value = (currentAnnouncementIndex.value + 1) % announcements.value.length
}

function showPreviousAnnouncement() {
  if (!announcements.value.length) return
  currentAnnouncementIndex.value =
    (currentAnnouncementIndex.value - 1 + announcements.value.length) % announcements.value.length
}

function goToAnnouncement(index) {
  if (index < 0 || index >= announcements.value.length) return
  currentAnnouncementIndex.value = index
}

function startAnnouncementRotation() {
  if (announcements.value.length <= 1) {
    if (announcementRotationTimer) {
      clearInterval(announcementRotationTimer)
      announcementRotationTimer = null
    }
    return
  }

  if (announcementRotationTimer) clearInterval(announcementRotationTimer)

  announcementRotationTimer = setInterval(() => {
    showNextAnnouncement()
  }, 5000)
}

watch(
  () => announcements.value.length,
  (length) => {
    if (length <= 0) {
      currentAnnouncementIndex.value = 0
      return
    }

    if (currentAnnouncementIndex.value >= length) {
      currentAnnouncementIndex.value = 0
    }

    startAnnouncementRotation()
  },
  { immediate: true },
)

onMounted(() => {
  startAnnouncementRotation()
  fetchAnnouncements()
  requestCountsStore.fetchCounts()
})

onBeforeUnmount(() => {
  if (announcementRotationTimer) {
    clearInterval(announcementRotationTimer)
    announcementRotationTimer = null
  }
})

const statusOrder = [
  'PERMANENT',
  'REGULAR',
  'CASUAL',
  'CONTRACTUAL',
  'JOB ORDER',
  'HONORARIUM',
  'CO-TERMINOUS',
  'ELECTIVE',
  'APPOINTED',
]

const statusIcons = {
  PERMANENT: 'badge',
  REGULAR: 'verified_user',
  CASUAL: 'schedule',
  CONTRACTUAL: 'description',
  'JOB ORDER': 'assignment_ind',
  HONORARIUM: 'payments',
  'CO-TERMINOUS': 'handshake',
  ELECTIVE: 'how_to_reg',
  APPOINTED: 'person_add',
}

const formattedToday = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

const asOfDate = computed(() => parseDate(selectedDate.value) || new Date())
const displaySelectedDate = computed(() => formatDate(asOfDate.value))

const normalizedEmployees = computed(() =>
  employees.value.map((employee, index) => normalizeEmployee(employee, index)),
)

const totalEmployees = computed(() => normalizedEmployees.value.length)

const genderSummary = computed(() => {
  const counts = normalizedEmployees.value.reduce(
    (result, employee) => {
      if (employee.sex === 'MALE') result.male += 1
      else if (employee.sex === 'FEMALE') result.female += 1
      else result.unspecified += 1
      return result
    },
    { male: 0, female: 0, unspecified: 0 },
  )

  return [
    { label: 'Male', value: counts.male, tone: 'male', color: 'blue-6' },
    { label: 'Female', value: counts.female, tone: 'female', color: 'pink-6' },
    { label: 'Unspecified', value: counts.unspecified, tone: 'unspecified', color: 'blue-grey-5' },
  ].map((item) => ({
    ...item,
    percent: totalEmployees.value ? Math.round((item.value / totalEmployees.value) * 1000) / 10 : 0,
  }))
})

const statusCounts = computed(() => {
  const counts = new Map()

  normalizedEmployees.value.forEach((employee) => {
    const status = employee.status || 'UNSPECIFIED'
    counts.set(status, (counts.get(status) || 0) + 1)
  })

  return counts
})

const kpiCards = computed(() => {
  const statusCards = [...statusCounts.value.entries()]
    .sort(([left], [right]) => statusRank(left) - statusRank(right) || left.localeCompare(right))
    .map(([status, value]) => ({
      label: titleCase(status),
      value,
      icon: statusIcons[status] || 'groups',
      // caption: 'Filter employee profiles',
      status,
    }))

  return [
    {
      label: 'Total Active',
      value: totalEmployees.value,
      icon: 'groups',
      caption: 'View all profiles',
      status: null,
    },
    ...statusCards,
  ]
})

const requestCards = computed(() => [
  {
    label: 'Service Record Requests',
    value: requestCountsStore.servicePending,
    icon: 'pending_actions',
    route: '/request-status',
  },
  {
    label: 'PDS Update Requests',
    value: requestCountsStore.pdsPending,
    icon: 'edit_note',
    route: '/request-status/pds-requests',
  },
])

const ageBrackets = computed(() => {
  const brackets = [
    { label: '18 - Below', min: 0, max: 17, value: 0 },
    { label: '18 - 30', min: 18, max: 30, value: 0 },
    { label: '31 - 40', min: 31, max: 40, value: 0 },
    { label: '41 - 50', min: 41, max: 50, value: 0 },
    { label: '51 - 60', min: 51, max: 60, value: 0 },
    { label: '61 - 64', min: 61, max: 64, value: 0 },
    { label: '65 - 68', min: 65, max: 68, value: 0 },
    { label: '69+', min: 69, max: Infinity, value: 0 },
  ]

  normalizedEmployees.value.forEach((employee) => {
    if (employee.age === null) return
    const bracket = brackets.find((item) => employee.age >= item.min && employee.age <= item.max)
    if (bracket) bracket.value += 1
  })

  return brackets
})

const retirementSoon = computed(() => {
  const sixMonthsFromNow = addMonths(asOfDate.value, 6)

  return normalizedEmployees.value
    .filter((employee) => {
      if (!employee.birthdate || employee.age === null || employee.age >= 65) return false
      const retirementDate = addYears(employee.birthdate, 65)
      return retirementDate >= asOfDate.value && retirementDate <= sixMonthsFromNow
    })
    .map((employee) => ({
      ...employee,
      birthdateDisplay: formatDate(employee.birthdate),
      retirementDateDisplay: formatDate(addYears(employee.birthdate, 65)),
    }))
    .sort((left, right) => addYears(left.birthdate, 65) - addYears(right.birthdate, 65))
})

const seniorEmployees = computed(() =>
  normalizedEmployees.value
    .filter((employee) => employee.age !== null && employee.age >= 65)
    .sort((left, right) => right.age - left.age || left.name.localeCompare(right.name)),
)

const contractsEndingSoon = computed(() => {
  const twoMonthsFromNow = addMonths(asOfDate.value, 2)

  return normalizedEmployees.value
    .filter((employee) => {
      if (!employee.contractEnd) return false
      return employee.contractEnd >= asOfDate.value && employee.contractEnd <= twoMonthsFromNow
    })
    .map((employee) => ({
      ...employee,
      contractEndDisplay: formatDate(employee.contractEnd),
    }))
    .sort((left, right) => left.contractEnd - right.contractEnd)
})

const contractSummary = computed(() => {
  const counts = {
    casual: contractsEndingSoon.value.filter((e) => e.status.includes('CASUAL')).length,
    jobOrder: contractsEndingSoon.value.filter((e) => e.status.includes('JOB ORDER')).length,
  }
  return [
    {
      label: 'Casual',
      value: counts.casual,
      icon: 'schedule',
      tone: 'casual',
    },
    {
      label: 'Job Order',
      value: counts.jobOrder,
      icon: 'assignment_ind',
      tone: 'job-order',
    },
  ]
})

const retirementColumns = [
  { name: 'name', label: 'Employee Name', field: 'name', align: 'left', sortable: true },
  // {
  //   name: 'birthdate',
  //   label: 'Birthdate',
  //   field: 'birthdateDisplay',
  //   align: 'left',
  //   sortable: true,
  // },
  {
    name: 'retirement',
    label: 'Turns 65',
    field: 'retirementDateDisplay',
    align: 'left',
    sortable: true,
  },
  { name: 'status', label: 'Status', field: 'displayStatus', align: 'left', sortable: true },
]

const seniorColumns = [
  { name: 'name', label: 'Employee', field: 'name', align: 'left', sortable: true },
  { name: 'age', label: 'Age', field: 'age', align: 'right', sortable: true },
  {
    name: 'birthdate',
    label: 'Birthdate',
    field: 'birthdateDisplay',
    align: 'left',
    sortable: true,
  },
  { name: 'status', label: 'Status', field: 'displayStatus', align: 'left', sortable: true },
]

const contractColumns = [
  { name: 'name', label: 'Employee', field: 'name', align: 'left', sortable: true },
  { name: 'status', label: 'Status', field: 'displayStatus', align: 'left', sortable: true },
  { name: 'end', label: 'End Date', field: 'contractEndDisplay', align: 'left', sortable: true },
]

function normalizeEmployee(employee, index) {
  const service = primaryService(employee)
  const birthdate = parseDate(
    valueFor(employee, ['birthdate', 'birth_date', 'BirthDate']) ||
      valueFor(employee?.personal_info, ['birthdate', 'birth_date', 'BirthDate']),
  )
  const rawStatus =
    displayValue(
      valueFor(service, ['status', 'employment_status', 'appointment_status', 'Status']),
    ) || displayValue(valueFor(employee, ['appointment_status', 'employment_status', 'status']))
  const status = normalizeText(rawStatus)

  return {
    id: employee.id ?? employee.pmid ?? employee.control_no ?? index,
    name: employee.fullname || formatName(employee),
    status: status || 'UNSPECIFIED',
    displayStatus: titleCase(status || 'UNSPECIFIED'),
    sex: normalizeText(
      valueFor(employee, ['sex', 'gender', 'Sex']) || valueFor(employee?.personal_addt, ['gender']),
    ),
    birthdate,
    age: birthdate ? calculateAge(birthdate, asOfDate.value) : null,
    contractEnd: parseDate(valueFor(service, ['to_date', 'ToDate', 'end_date', 'contract_end'])),
  }
}

function primaryService(employee) {
  const service =
    employee?.services ??
    employee?.service ??
    employee?.current_service ??
    employee?.latest_service ??
    employee?.Services

  if (!Array.isArray(service)) return service || {}

  return [...service].sort((left, right) => {
    const leftCurrent = !valueFor(left, ['to_date', 'ToDate'])
    const rightCurrent = !valueFor(right, ['to_date', 'ToDate'])
    if (leftCurrent !== rightCurrent) return leftCurrent ? -1 : 1

    const leftDate = parseDate(valueFor(left, ['to_date', 'ToDate', 'from_date', 'FromDate']))
    const rightDate = parseDate(valueFor(right, ['to_date', 'ToDate', 'from_date', 'FromDate']))
    return (rightDate?.getTime() || 0) - (leftDate?.getTime() || 0)
  })[0]
}

function valueFor(source, keys) {
  if (!source) return null

  for (const key of keys) {
    const value = source[key]
    if (value !== null && value !== undefined && value !== '') return value
  }

  return null
}

function displayValue(value) {
  if (!value || typeof value !== 'object') return value
  return value.description ?? value.name ?? value.status_name ?? value.code ?? null
}

function formatName(employee) {
  const firstMiddle = [employee.firstname, employee.middlename].filter(Boolean).join(' ')
  return [employee.surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
}

function normalizeText(value) {
  return String(displayValue(value) || '')
    .trim()
    .toUpperCase()
}

function titleCase(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function statusRank(status) {
  const index = statusOrder.indexOf(status)
  return index === -1 ? statusOrder.length : index
}

function parseDate(value) {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatDate(value) {
  if (!value) return '-'
  return value.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function calculateAge(birthdate, referenceDate) {
  let age = referenceDate.getFullYear() - birthdate.getFullYear()
  const monthDiff = referenceDate.getMonth() - birthdate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < birthdate.getDate())) age -= 1
  return age
}

function addYears(dateValue, years) {
  const date = new Date(dateValue)
  date.setFullYear(date.getFullYear() + years)
  return date
}

function addMonths(dateValue, months) {
  const date = new Date(dateValue)
  date.setMonth(date.getMonth() + months)
  return date
}

// function percent(value, total) {
//   if (!total) return 0
//   return Math.round((value / total) * 1000) / 10
// }

function progressValue(value) {
  if (!totalEmployees.value) return 0
  return value / totalEmployees.value
}

function handleKpiSelect(item = {}) {
  if (item.route) {
    router.push(item.route)
    return
  }

  router.push({
    path: '/employee-profiles',
    query: item.status ? { status: item.status } : {},
  })
}

async function fetchEmployees() {
  loading.value = true
  try {
    const perPage = 100
    let page = 1
    let lastPage = 1
    const rows = []

    do {
      const response = await employeeProfileService.list({
        page,
        perPage,
        per_page: perPage,
        sortBy: 'name',
        sortByDirection: 'asc',
      })
      const data = response?.data || {}
      rows.push(...(Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : []))
      lastPage = Number(data.last_page || data.meta?.last_page || 1)
      page += 1
    } while (page <= lastPage && page <= 50)

    employees.value = rows
  } catch (error) {
    console.error('Failed to load dashboard employees:', error)
    employees.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchEmployees)
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 100px);
  gap: 16px;
}

.dashboard-hero {
  display: grid;
  min-height: 80px;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  overflow: hidden;
  border: 1px solid rgba(101, 184, 125, 0.34);
  border-radius: 8px;
  padding: 14px 24px;
  background: linear-gradient(135deg, #e6f3eb 0%, #c2e0cc 45%, #8fc7a2 100%);
  box-shadow: 0 20px 46px rgba(0, 100, 48, 0.13);
}

.dashboard-header-row {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(320px, 3fr);
  gap: 12px;
}

.request-summary-card {
  overflow: hidden;
  border: 1px solid rgba(101, 184, 125, 0.34);
  /* background: linear-gradient(135deg, #82bdff 100%, #cbe5ff 45%, #eaf6ff 0%); */
  box-shadow: 0 20px 46px rgba(0, 100, 48, 0.13);
}

.request-summary-section {
  padding: 6px;
}

.request-summary-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 4px;
}

.request-summary-heading-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.request-summary-avatar {
  background: rgba(255, 255, 255, 0.58);
  color: #00572a;
}

.request-summary-items {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.request-summary-item {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(127, 127, 142, 0.72);
  border-radius: 7px;
  padding: 10px;
  background: rgba(255, 255, 255, 0.56);
  color: inherit;
  cursor: pointer;
  font: inherit;
  text-align: left;
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s ease;
}

.request-summary-item:hover,
.request-summary-item:focus-visible {
  border-color: rgba(255, 255, 255, 0.95);
  background: rgba(255, 255, 255, 0.76);
  outline: none;
  transform: translateY(-1px);
}

.request-summary-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.request-summary-label {
  overflow: hidden;
  color: #356c49;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.15;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.request-summary-value {
  margin-top: 2px;
  color: #143d26;
  font-size: 21px;
  font-weight: 850;
  line-height: 1;
}

.request-summary-review {
  color: #9a7100;
  font-weight: 600;
}

.request-summary-arrow {
  flex: 0 0 auto;
  color: #478360;
}

.request-count-icon {
  color: #006430;
}

.hero-copy h1 {
  margin: 0;
  color: #143d26;
  font-size: clamp(20px, 3vw, 30px);
  font-weight: 850;
  line-height: 1.05;
}

.hero-copy p {
  margin: 8px 0 0;
  color: #547060;
  font-size: 13px;
}

.hero-date {
  color: #00572a;
  font-size: 13px;
  font-weight: 700;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
}

.dashboard-overview-grid {
  display: grid;
  /* Size rows from their content instead of stretching empty tables to the
     viewport, while keeping every row fully visible. */
  flex: 0 0 auto;
  grid-template-columns: minmax(245px, 0.95fr) minmax(360px, 1.45fr) minmax(210px, 0.65fr);
  grid-template-areas:
    'demographics monitoring announcements'
    'demographics monitoring announcements'
    'demographics contracts .';
  grid-template-rows: auto auto auto;
  gap: 12px;
  min-height: 0;
}

.age-row {
  margin-bottom: 13px;
  font-size: 14px;
}

.age-row:last-child {
  margin-bottom: 0;
}

.demographics-stack {
  grid-area: demographics;
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto;
  align-content: start;
  gap: 12px;
  min-height: 0;
  min-width: 0;
}

.workforce-card {
  align-self: start;
}

.monitoring-stack {
  grid-area: monitoring;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 12px;
  min-height: 0;
  min-width: 0;
}

.monitoring-card,
.workforce-card,
.announcement-card,
.contracts-ending-card {
  min-height: 0;
}

.monitoring-card {
  display: flex;
  flex-direction: column;
}

.monitoring-card .monitoring-table {
  min-height: 0;
  overflow: auto;
}

.gender-card-section {
  padding: 12px 14px;
}

.gender-card .gender-distribution-panel {
  border: 0;
  padding: 0;
}

/* .monitoring-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 16px;
  max-height: 280px;
} */

.demographics-header,
.demographics-body,
.announcement-section,
.contracts-section,
.monitoring-section {
  padding: 14px;
}

.demographics-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}

.age-distribution-panel,
.gender-distribution-panel {
  min-width: 0;
  border: 1px solid #eef2f7;
  border-radius: 8px;
  background: #ffffff;
  padding: 12px;
}

.age-distribution-panel {
  background: linear-gradient(180deg, #ffffff 0%, #f8fcf9 100%);
}

.gender-distribution-panel {
  background: linear-gradient(180deg, #ffffff 0%, #f4faf6 100%);
}

.section-kicker {
  color: #334155;
  font-size: 13px;
  font-weight: 800;
  line-height: 1.2;
}

.gender-panel {
  border-left: 1px solid #eef0f2;
}

.gender-summary {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.gender-summary.compact {
  gap: 14px;
}

.gender-summary-row {
  min-width: 0;
}

.gender-marker {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.gender-marker.male {
  background: #1976d2;
}

.gender-marker.female {
  background: #d81b60;
}

.gender-marker.unspecified {
  background: #607d8b;
}

.gender-card {
  width: 100%;
  border: 0;
  border-radius: 8px;
  padding: 14px;
  color: white;
  text-align: left;
  cursor: pointer;
}

.gender-card.male {
  background: #2478a5;
}

.gender-card.female {
  background: #c84a3a;
}

.ratio-bar {
  display: flex;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background: #e5e7eb;
}

.ratio-segment {
  height: 100%;
  transition: width 0.6s ease;
}

.male-segment {
  background: #5ab8f5;
}

.female-segment {
  background: #f5a0a0;
}

.demographic-total {
  border-radius: 8px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  padding: 14px;
}

.contract-row {
  display: grid;
  gap: 16px;
}

.first-row {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  align-items: start;
  gap: 16px;
}

.contract-row {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.contracts-ending-card {
  grid-area: contracts;
}

.summary-card {
  display: flex;
  align-items: stretch;
  min-width: 0;
  overflow: hidden;
}

.summary-panel {
  flex: 1 1 0;
  min-width: 0;
}

.summary-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 88px;
}

.summary-heading .col {
  min-width: 0;
}

.summary-total {
  flex-shrink: 0;
  padding: 6px 10px;
  font-weight: 700;
}

.summary-content {
  padding-top: 4px;
}

.contract-summary-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.monitoring-table {
  border-top: 1px solid rgba(0, 0, 0, 0.06);
}

.employee-monitoring-table :deep(.q-table__middle) {
  max-height: 152px;
  overflow-y: auto;
}

.employee-monitoring-table :deep(thead tr th) {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 32px;
  padding: 5px 8px;
  background: #f8fafc;
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

.employee-monitoring-table :deep(tbody td) {
  height: 30px;
  padding: 5px 8px;
  font-size: 12px;
}

.employee-monitoring-table :deep(tbody td:first-child),
.contracts-ending-card :deep(tbody td:first-child) {
  font-size: 11px;
}

.contracts-ending-card :deep(tbody td) {
  height: 28px;
  padding-top: 3px;
  padding-bottom: 3px;
  font-size: 11px;
}

.section-icon.warning {
  background: #fff7d6;
  color: #a87900;
}

.section-icon.danger {
  background: #fce4ec;
  color: #c62828;
}

.section-icon.primary {
  background: #e6f3eb;
  color: #00572a;
}

.section-icon.accent {
  background: #e6f3eb;
  color: #006430;
}

.section-icon.info {
  background: #e6f3eb;
  color: #006430;
}

.announcement-card {
  grid-area: announcements;
  overflow: hidden;
}

.announcement-card .announcement-section {
  display: flex;
  height: 100%;
  flex-direction: column;
}

.announcement-card .announcement-display {
  flex: 1;
  grid-template-columns: 1fr;
  grid-template-rows: minmax(110px, 1fr) auto auto;
  min-height: 0;
}

.announcement-card .announcement-media,
.announcement-card .announcement-asset,
.announcement-card .announcement-asset img,
.announcement-card .announcement-document-card {
  min-height: 110px;
  height: 100%;
}

.announcement-card .announcement-copy {
  min-height: 0;
  max-height: 88px;
  overflow: auto;
}

.announcement-display {
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: minmax(110px, 1fr) auto auto;
  align-items: stretch;
  gap: 12px;
}

.announcement-media {
  min-height: 208px;
  border: 1px solid #edf1f7;
  border-radius: 8px;
  background: linear-gradient(135deg, #f4faf6 0%, #edf7ef 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.announcement-asset {
  width: 100%;
  height: 100%;
  min-height: 208px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.announcement-asset img {
  width: 100%;
  height: 208px;
  object-fit: cover;
  display: block;
}

.announcement-document-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 208px;
  width: 100%;
  color: #4b5563;
  background: linear-gradient(135deg, #edf7ef 0%, #f4faf6 100%);
  text-align: center;
  padding: 16px;
}

.announcement-default-illustration {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 168px;
  color: #006430;
  background: linear-gradient(135deg, #edf7ef 0%, #e6f3eb 100%);
  border-radius: 8px;
}

.announcement-copy {
  min-height: 168px;
  background: #f9fafb;
  border: 1px solid #eef2f7;
  border-radius: 8px;
  padding: 14px 16px;
}

.announcement-controls {
  grid-column: 1 / -1;
  min-height: 20px;
  align-items: center;
  margin-top: -2px;
  opacity: 0.38;
  transition: opacity 180ms ease;
}

.announcement-controls:hover,
.announcement-controls:focus-within {
  opacity: 1;
}

.announcement-controls :deep(.q-btn) {
  color: #64748b !important;
  transition:
    color 180ms ease,
    background-color 180ms ease,
    opacity 180ms ease;
}

.announcement-controls :deep(.q-btn:hover) {
  color: var(--q-primary) !important;
}

.announcement-dot {
  min-width: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  padding: 0;
  opacity: 0.65;
}

.announcement-dot:deep(.q-btn__content) {
  min-width: 0;
}

.announcement-dot:deep(.q-focus-helper) {
  display: none;
}

.contract-summary {
  min-height: 92px;
  border-radius: 8px;
  padding: 16px;
  background: #f8f9fb;
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid #eef0f2;
}

.contracts-ending-card {
  overflow: hidden;
}

.contracts-heading {
  display: flex;
  align-items: center;
  gap: 12px;
}

.contracts-heading .col {
  min-width: 0;
}

.contract-counts {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
  margin-left: auto;
}

.contract-count-card {
  min-width: 116px;
  border: 1px solid #e8edf4;
  border-radius: 8px;
  background: #f8fafc;
  padding: 8px 10px;
  display: flex;
  align-items: center;
  gap: 9px;
}

.count-label {
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.1;
}

.count-value {
  color: #172033;
  font-size: 20px;
  font-weight: 850;
  line-height: 1;
}

.contract-icon.incoming {
  background: #fff3e0;
  color: #e65100;
}

.contract-icon.casual {
  background: #e3f2fd;
  color: #1565c0;
}

.contract-icon.job-order {
  background: #ede7f6;
  color: #512da8;
}

/* Total Card */
.total-card {
  background: linear-gradient(145deg, #006430, #003d1e);
  color: white;
  border: none;
  overflow: hidden;
  position: relative;
}

.total-card::before {
  content: '';
  position: absolute;
  top: -50px;
  right: -50px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
}

.total-card::after {
  content: '';
  position: absolute;
  bottom: -30px;
  left: -30px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
}

@media (max-width: 960px) {
  .dashboard-header-row {
    grid-template-columns: 1fr;
  }

  .dashboard-hero,
  .contract-row,
  .demographics-grid,
  .announcement-display {
    grid-template-columns: 1fr;
  }

  .dashboard-overview-grid {
    grid-template-columns: 1fr;
    grid-template-areas:
      'demographics'
      'monitoring'
      'contracts'
      'announcements';
    grid-template-rows: auto;
  }

  .contracts-heading {
    flex-wrap: wrap;
  }

  .contract-counts {
    width: 100%;
    justify-content: flex-start;
    margin-left: 48px;
  }

  .summary-card {
    flex-direction: column;
  }

  .summary-separator {
    display: none;
  }

  .gender-panel {
    border-top: 1px solid #eef0f2;
    border-left: 0;
  }
}

@media (min-width: 961px) and (max-width: 1100px) {
  .dashboard-overview-grid {
    grid-template-columns: minmax(0, 1fr) minmax(280px, 0.9fr);
    grid-template-areas:
      'demographics monitoring'
      'contracts announcements';
    grid-template-rows: auto auto;
  }
}

@media (max-width: 560px) {
  .request-summary-items {
    grid-template-columns: 1fr;
  }

  .demographics-grid {
    padding: 0;
  }

  .age-distribution-panel,
  .gender-distribution-panel {
    padding: 14px;
  }

  .contract-counts {
    margin-left: 0;
  }

  .contract-count-card {
    min-width: 0;
    flex: 1 1 140px;
  }

  .summary-heading {
    flex-wrap: wrap;
  }

  .summary-heading .col {
    flex-basis: calc(100% - 56px);
  }

  .summary-total {
    margin-left: 52px;
  }

  .contract-summary-grid {
    grid-template-columns: 1fr;
  }
}
</style>
