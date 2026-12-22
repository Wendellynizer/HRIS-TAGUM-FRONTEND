<template>
  <div class="q-pa-md dashboard-page">
    <div
      class="dashboard-header-row"
      :class="{ 'dashboard-header-row--single': !requestCards.length }"
    >
      <div class="dashboard-hero">
        <div class="hero-copy">
          <h1>Hello, {{ firstname || 'Guest User' }}</h1>
          <p>Here's your workforce overview for today.</p>
        </div>

        <div class="hero-meta">
          <div class="hero-date">
            <!-- <q-icon name="calendar_today" size="18px" />
            {{ formattedToday }} -->
            <q-input
              v-model="selectedDate"
              outlined
              dense
              label="As of date"
              readonly
              style="max-width: 180px"
            >
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date
                      v-model="selectedDate"
                      mask="YYYY-MM-DD"
                      today-btn
                      :options="isNonFutureDate"
                      :navigation-max-year-month="maxAsOfYearMonth"
                    >
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Close" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
          </div>
        </div>
      </div>

      <q-card v-if="requestCards.length" class="card request-summary-card">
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

          <div
            class="request-summary-items"
            :class="{ 'request-summary-items--single': requestCards.length === 1 }"
          >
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

    <q-banner v-if="loadError" class="bg-red-1 text-negative" rounded>
      {{ loadError }}
      <template #action>
        <q-btn flat label="Retry" @click="fetchDashboard" />
      </template>
    </q-banner>
    <q-linear-progress v-if="loading" indeterminate color="primary" />

    <div v-if="kpiCards.length" class="kpi-grid">
      <KPICard
        v-for="item in kpiCards"
        :key="item.label"
        :item="item"
        :clickable="canViewEmployeeProfiles"
        @select="handleKpiSelect"
      />
    </div>

    <div class="dashboard-overview-grid" :class="overviewGridClass">
      <div class="demographics-stack">
        <DailyManpowerCard :date="selectedDate" :data="dashboard.dtr_today" :loading="loading" />

        <q-card v-if="showWorkforceCard" class="card workforce-card shadow-2">
          <q-card-section class="demographics-header">
            <div class="row items-center justify-between q-col-gutter-md">
              <div class="row items-center justify-between q-mb-none q-col-gutter-sm">
                <div class="row items-center q-gutter-sm">
                  <q-avatar size="32px" class="section-icon info">
                    <q-icon name="people" size="18px" />
                  </q-avatar>

                  <div class="col q-gutter-none">
                    <div class="text-subtitle1 text-weight-bold">Workforce Demographics</div>
                    <div class="text-caption text-grey-6">{{ workforceSubtitle }}</div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section class="relative-position demographics-body">
            <q-inner-loading :showing="loading" color="primary" />

            <div class="demographics-grid">
              <section v-if="canViewDemographics" class="age-distribution-panel">
                <div class="section-kicker q-mb-sm">Age Distribution</div>

                <div class="age-rows-grid">
                  <div v-for="item in ageBrackets" :key="item.label" class="age-row">
                    <div class="row justify-between">
                      <span>{{ item.label }}</span>
                      <span class="text-weight-bold">{{ item.value }}</span>
                    </div>

                    <q-linear-progress
                      :value="progressValue(item.value)"
                      rounded
                      size="4px"
                      class="age-progress"
                    />
                  </div>
                </div>
              </section>

              <section v-if="canViewGender" class="gender-distribution-panel">
                <div class="row items-center justify-between q-mb-sm">
                  <div class="section-kicker">Gender Distribution</div>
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
                      size="4px"
                      :color="item.color"
                      track-color="grey-3"
                      class="q-mt-xs"
                    />
                  </div>
                </div>
              </section>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div v-if="showMonitoringStack" class="monitoring-stack">
        <q-card v-if="canViewRetiring" class="card monitoring-card shadow-1">
          <q-card-section class="monitoring-section monitoring-section--retirement">
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon warning">
                <q-icon name="hourglass_bottom" size="20px" />
              </q-avatar>
              <div class="col">
                <div class="row items-center justify-between">
                  <div class="text-subtitle1 text-weight-bold">Approaching Retirement</div>
                  <span class="monitoring-count monitoring-count--retirement">
                    {{ dashboard.approaching_retirement?.total ?? 0 }}
                  </span>
                </div>
                <div class="text-caption text-grey-6">
                  {{ dashboard.approaching_retirement?.total ?? 0 }} turning 65 within 6 months
                </div>
              </div>
            </div>
          </q-card-section>

          <q-table
            dense
            flat
            :rows="retirementSoon"
            :loading="loading || loadingPage === 'approaching_retirement'"
            :columns="retirementColumns"
            row-key="id"
            :rows-per-page-options="[0]"
            hide-bottom
            class="monitoring-table employee-monitoring-table"
            no-data-label="No employees approaching retirement"
          />
          <q-card-actions align="right">
            <q-btn
              flat
              round
              dense
              icon="chevron_left"
              color="primary"
              aria-label="Previous page of approaching retirement"
              :disable="loading || !!loadingPage || !dashboard.approaching_retirement?.prev_cursor"
              @click="changePage('approaching_retirement', 'retirement_cursor', 'prev')"
            />
            <q-btn
              flat
              round
              dense
              icon="chevron_right"
              color="primary"
              aria-label="Next page of approaching retirement"
              :disable="loading || !!loadingPage || !dashboard.approaching_retirement?.next_cursor"
              @click="changePage('approaching_retirement', 'retirement_cursor', 'next')"
            />
          </q-card-actions>
        </q-card>

        <q-card v-if="canViewSenior" class="card monitoring-card">
          <q-card-section class="monitoring-section monitoring-section--senior">
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon danger">
                <q-icon name="elderly" size="20px" />
              </q-avatar>
              <div class="col">
                <div class="row items-center justify-between">
                  <div class="text-subtitle1 text-weight-bold">Employees 65+</div>
                  <span class="monitoring-count monitoring-count--senior">
                    {{ dashboard.senior_employees?.total ?? 0 }}
                  </span>
                </div>
                <div class="text-caption text-grey-6">
                  {{ dashboard.senior_employees?.total ?? 0 }} currently aged 65 and above
                </div>
              </div>
            </div>
          </q-card-section>

          <q-table
            dense
            flat
            :rows="seniorEmployees"
            :loading="loading || loadingPage === 'senior_employees'"
            :columns="seniorColumns"
            row-key="id"
            :rows-per-page-options="[0]"
            hide-bottom
            class="monitoring-table employee-monitoring-table"
            no-data-label="No employees aged 65 and above"
          />
          <q-card-actions align="right">
            <q-btn
              flat
              round
              dense
              icon="chevron_left"
              color="primary"
              aria-label="Previous page of employees aged 65 and above"
              :disable="loading || !!loadingPage || !dashboard.senior_employees?.prev_cursor"
              @click="changePage('senior_employees', 'seniors_cursor', 'prev')"
            />
            <q-btn
              flat
              round
              dense
              icon="chevron_right"
              color="primary"
              aria-label="Next page of employees aged 65 and above"
              :disable="loading || !!loadingPage || !dashboard.senior_employees?.next_cursor"
              @click="changePage('senior_employees', 'seniors_cursor', 'next')"
              />
            <q-btn
              flat
              round
              dense
              icon="chevron_right"
              color="primary"
              aria-label="Next page of employees aged 65 and above"
              :disable="loading || !!loadingPage || !dashboard.senior_employees?.next_cursor"
              @click="changePage('senior_employees', 'seniors_cursor', 'next')"
            />
          </q-card-actions>
        </q-card>
      </div>

      <div v-if="showSideStack" class="dashboard-side-stack">
        <q-card v-if="canViewContracts" class="card contracts-ending-card">
          <q-card-section class="contracts-section">
            <div class="contracts-heading">
              <q-avatar size="36px" class="section-icon accent">
                <q-icon name="timer" size="20px" />
              </q-avatar>
              <div class="col">
                <div class="text-subtitle1 text-weight-bold">Contracts Ending Soon</div>
                <!-- <div class="text-caption text-grey-6">
                    Contracts expiring within the next 2 months (as of
                  {{ displaySelectedDate }} )
                </div> -->
                <div class="text-caption text-grey-6">
                  Contracts expiring within the next 2 months
                </div>
              </div>
            </div>
            <div class="contract-counts">
              <component
                :is="canViewServiceRecords ? 'router-link' : 'div'"
                v-for="item in contractSummary"
                :key="item.label"
                class="contract-count-card"
                :class="{ 'contract-count-card--static': !canViewServiceRecords }"
                v-bind="
                  canViewServiceRecords
                    ? {
                        to: '/renewals',
                        'aria-label': `${item.label}: ${item.value} contracts ending soon. View renewals.`,
                      }
                    : {}
                "
              >
                <div class="count-label">{{ item.label }}</div>
                <div class="count-value">{{ item.value.toLocaleString('en-US') }}</div>
              </component>
            </div>
          </q-card-section>
        </q-card>

        <q-card v-if="canViewAnnouncements" class="card announcement-card shadow-1">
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
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import KPICard from '@/components/dashboard/KPICard.vue'
import DailyManpowerCard from '@/components/dashboard/DailyManpowerCard.vue'
import dashboardService from '@/services/dashboardService'
import {
  countDashboardRows,
  dashboardKpis,
  dashboardAges,
  dashboardGenders,
  dashboardEmployee,
} from '@/utils/dashboardData'
import { useUserStore } from '@/stores/userStore.js'
import { useRequestCountsStore } from '@/stores/requestCountsStore'
import { usePermissions } from '@/composables/usePermissions'

const router = useRouter()
const userStore = useUserStore()
const requestCountsStore = useRequestCountsStore()
const { can, canAny } = usePermissions()
const { firstname } = storeToRefs(userStore)

const KPI_STATUS_PERMISSIONS = {
  TOTAL: ['dashTotalActive'],
  ELECTIVE: ['dashElectiveActive'],
  APPOINTED: ['dashAppointedActive'],
  'CO-TERMINOUS': ['dashCoterminousActive'],
  REGULAR: ['dashPermanentActive'],
  PERMANENT: ['dashPermanentActive'],
  CASUAL: ['dashCasualActive'],
  CONTRACTUAL: ['dashContractualActive', 'dashJobOrderActive'],
  'JOB ORDER': ['dashContractualActive', 'dashJobOrderActive'],
  HONORARIUM: ['dashHonorariumActive'],
}

const canViewEmployeeProfiles = computed(() => can('employeesprofile', 'view'))
const canViewServiceRecords = computed(() => can('servicerecords', 'view'))
const canViewPds = computed(() => can('employeesPDS', 'view'))

const canViewDemographics = computed(() => can('dashDemographic', 'view'))
const canViewGender = computed(() => can('dashGender', 'view'))
const canViewRetiring = computed(() => can('dashRetiring', 'view'))
const canViewSenior = computed(() => can('dashSenior', 'view'))
const canViewContracts = computed(() => canAny(['dashContractMonitoring', 'dashContractExpiring']))
const canViewAnnouncements = computed(() => can('dashAnnouncement', 'view'))

const showWorkforceCard = computed(() => canViewDemographics.value || canViewGender.value)
const workforceSubtitle = computed(() => {
  if (canViewDemographics.value && canViewGender.value) return 'Age and gender distribution'
  if (canViewDemographics.value) return 'Age distribution'
  return 'Gender distribution'
})

const showMonitoringStack = computed(() => canViewRetiring.value || canViewSenior.value)
const showSideStack = computed(() => canViewContracts.value || canViewAnnouncements.value)

const overviewGridClass = computed(() => {
  if (!showMonitoringStack.value && !showSideStack.value) {
    return 'dashboard-overview-grid--only-demographics'
  }
  if (!showSideStack.value) return 'dashboard-overview-grid--no-sidebar'
  if (!showMonitoringStack.value) return 'dashboard-overview-grid--no-monitoring'
  return ''
})

function canViewKpi(item) {
  const statusKey = item.status ? String(item.status).trim().toUpperCase() : 'TOTAL'
  const mkeys = KPI_STATUS_PERMISSIONS[statusKey]
  if (!mkeys) return true
  return canAny(mkeys)
}

const dashboard = ref({})
const loadError = ref('')
const loadingPage = ref('')
let requestVersion = 0
const loading = ref(false)
function getTodayManilaDate() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })
}

const selectedDate = ref(getTodayManilaDate())
const maxAsOfYearMonth = computed(() => getTodayManilaDate().slice(0, 7).replace('-', '/'))

function isNonFutureDate(date) {
  return date <= getTodayManilaDate().replaceAll('-', '/')
}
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
  requestCountsStore.fetchCounts()
})

onBeforeUnmount(() => {
  if (announcementRotationTimer) {
    clearInterval(announcementRotationTimer)
    announcementRotationTimer = null
  }
})

// const formattedToday = computed(() => {
//   const now = new Date()
//   return now.toLocaleDateString('en-US', {
//     weekday: 'long',
//     year: 'numeric',
//     month: 'long',
//     day: 'numeric',
//   })
// })

// const asOfDate = computed(() => parseDate(selectedDate.value) || new Date())
// const displaySelectedDate = computed(() => formatDate(asOfDate.value))

const totalEmployees = computed(() => dashboard.value.total_active_employees ?? 0)
const genderSummary = computed(() => dashboardGenders(dashboard.value))
const kpiCards = computed(() => dashboardKpis(dashboard.value).filter(canViewKpi))

const requestCards = computed(() =>
  [
    {
      label: 'Service Record Requests',
      value: requestCountsStore.servicePending,
      icon: 'pending_actions',
      route: '/request-status',
      visible: canViewServiceRecords.value,
    },
    {
      label: 'PDS Update Requests',
      value: requestCountsStore.pdsPending,
      icon: 'edit_note',
      route: '/request-status/pds-requests',
      visible: canViewPds.value,
    },
  ].filter((item) => item.visible),
)

const ageBrackets = computed(() => dashboardAges(dashboard.value))
const retirementSoon = computed(() =>
  (dashboard.value.approaching_retirement?.data ?? []).map(dashboardEmployee),
)
const seniorEmployees = computed(() =>
  (dashboard.value.senior_employees?.data ?? []).map(dashboardEmployee),
)
const contractSummary = computed(() => [
  { label: 'Casual', status: 'CASUAL', value: dashboard.value.contract_monitoring?.casual ?? 0 },
  {
    label: 'JO / Contractual (Program)',
    status: 'CONTRACTUAL',
    value: dashboard.value.contract_monitoring?.contractual ?? 0,
  },
])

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

function progressValue(value) {
  if (!totalEmployees.value) return 0
  return value / totalEmployees.value
}

function handleKpiSelect(item = {}) {
  if (item.route) {
    router.push(item.route)
    return
  }

  if (!canViewEmployeeProfiles.value) return

  router.push({
    path: '/employee-profiles',
    query: {
      is_active: '1',
      ...(item.status ? { status: item.status } : {}),
    },
  })
}

async function fetchDashboard() {
  const version = ++requestVersion
  loading.value = true
  loadingPage.value = ''
  loadError.value = ''
  dashboard.value = {}
  announcements.value = []
  try {
    const response = await dashboardService.get({ as_of_date: selectedDate.value, per_page: 6 })
    if (version !== requestVersion) return
    const data = response.data.data
    const countSections = [
      ...(canViewRetiring.value ? [['approaching_retirement', 'retirement_cursor']] : []),
      ...(canViewSenior.value ? [['senior_employees', 'seniors_cursor']] : []),
    ]
    const totals = await Promise.all(
      countSections.map(async ([section, cursorParameter]) => {
        const total = await countDashboardRows(
          data[section],
          async (cursor) => {
            const next = await dashboardService.get({
              as_of_date: data.as_of_date,
              per_page: 100,
              [cursorParameter]: cursor,
            })
            return next.data.data[section]
          },
          () => version === requestVersion,
        )
        return [section, total]
      }),
    )
    if (version !== requestVersion) return
    for (const [section, total] of totals) data[section].total = total
    dashboard.value = data
    announcements.value = (dashboard.value.announcements ?? []).map(normalizeAnnouncement)
  } catch (error) {
    if (version !== requestVersion) return
    console.error('Failed to load dashboard:', error)
    loadError.value = 'Unable to load dashboard data. Please try again.'
  } finally {
    if (version === requestVersion) loading.value = false
  }
}

async function changePage(section, cursorParameter, direction) {
  const cursor = dashboard.value[section]?.[`${direction}_cursor`]
  if (!cursor || loadingPage.value || loading.value) return
  const version = requestVersion
  loadingPage.value = section
  loadError.value = ''
  try {
    const response = await dashboardService.get({
      as_of_date: selectedDate.value,
      per_page: 6,
      [cursorParameter]: cursor,
    })
    if (version !== requestVersion) return
    const page = response.data.data[section]
    dashboard.value[section] = { ...page, total: dashboard.value[section].total }
  } catch (error) {
    if (version !== requestVersion) return
    console.error('Failed to load dashboard page:', error)
    loadError.value = 'Unable to load the employee page. Please try again.'
  } finally {
    if (version === requestVersion) loadingPage.value = ''
  }
}

watch(
  selectedDate,
  (newDate) => {
    const today = getTodayManilaDate()
    if (newDate && newDate > today) {
      selectedDate.value = today
      return
    }
    fetchDashboard()
  },
  { immediate: true },
)
</script>

<style scoped>
.monitoring-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: 44px;
  min-height: 32px;
  margin-left: 10px;
  padding: 4px 12px;
  border: 1px solid;
  border-radius: 10px;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}

.monitoring-count--retirement {
  color: #946200;
  background: #fff6dc;
  border-color: #f3dda0;
}

.monitoring-count--senior {
  color: #bd354c;
  background: #fff0f3;
  border-color: #f5cbd3;
}

.dashboard-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 100px);
  gap: 8px;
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
  /* background: linear-gradient(135deg, #e6f3eb 0%, #c2e0cc 45%, #8fc7a2 100%); */
  background: linear-gradient(135deg, #8fc7a2 0%, #c2e0cc 45%, #e6f3eb 100%);
  box-shadow: 0 20px 46px rgba(0, 100, 48, 0.13);
}

.dashboard-header-row {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(320px, 3fr);
  gap: 12px;
}

.dashboard-header-row--single {
  grid-template-columns: minmax(0, 1fr);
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

.request-summary-items--single {
  grid-template-columns: minmax(0, 1fr);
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
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  min-width: 0;
  overflow-x: auto;
  padding: 0 4px;
}

.kpi-grid > * {
  flex: 1 0 140px;
  min-width: 140px;
}

.dashboard-overview-grid {
  display: grid;
  /* Size rows from their content instead of stretching empty tables to the
     viewport, while keeping every row fully visible. */
  flex: 0 0 auto;
  grid-template-columns: minmax(300px, 1.2fr) minmax(320px, 1.2fr) minmax(210px, 0.65fr);
  grid-template-areas: 'demographics monitoring sidebar';
  align-items: start;
  gap: 12px;
  min-height: 0;
}

.dashboard-overview-grid--no-sidebar {
  grid-template-columns: minmax(300px, 1fr) minmax(320px, 1fr);
  grid-template-areas: 'demographics monitoring';
}

.dashboard-overview-grid--no-monitoring {
  grid-template-columns: minmax(300px, 1.35fr) minmax(240px, 0.85fr);
  grid-template-areas: 'demographics sidebar';
}

.dashboard-overview-grid--only-demographics {
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: 'demographics';
}

.age-rows-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 16px;
  row-gap: 8px;
}

.age-rows-grid .age-row {
  margin-bottom: 8px;
}

.age-row {
  margin-bottom: 6px;
  font-size: 12px;
  line-height: 1.3;
}

.age-progress {
  margin-top: 2px;
}

.workforce-card .demographics-header {
  padding: 14px 12px;
}

.workforce-card .demographics-body {
  padding: 10px 12px;
}

.workforce-card .demographics-grid {
  gap: 8px;
}

.workforce-card .age-distribution-panel,
.workforce-card .gender-distribution-panel {
  padding: 8px 10px;
}

.workforce-card .gender-summary.compact {
  gap: 6px;
}

.workforce-card .gender-summary-row .text-body2 {
  font-size: 12px;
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
  grid-template-rows: repeat(2, auto);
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
  min-height: 339px;
  max-height: 360px;
  overflow: hidden;
}

.monitoring-card .monitoring-section {
  flex-shrink: 0;
}

.monitoring-section--retirement {
  background: linear-gradient(110deg, #fff8e5 0%, #fffcf4 55%, #ffffff 100%);
}

.monitoring-section--senior {
  background: linear-gradient(110deg, #fff0f4 0%, #fff8fa 55%, #ffffff 100%);
}

.monitoring-card .monitoring-table {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
}

.gender-card-section {
  padding: 12px 14px;
}

.gender-card .gender-distribution-panel {
  border: 0;
  padding: 0;
}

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
  font-weight: 700;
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

/* .gender-marker.unspecified {
  background: #607d8b;
} */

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

.dashboard-side-stack {
  grid-area: sidebar;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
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
  flex: 1 1 auto;
  min-height: 0;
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
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  margin-top: 14px;
}

.contract-count-card {
  min-width: 0;
  min-height: 58px;
  border: 1px solid #e2ebe6;
  border-radius: 10px;
  background: #f7faf8;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 16px;
  justify-content: space-between;
  color: inherit;
  text-decoration: none;
}

.contract-count-card:hover,
.contract-count-card:focus-visible {
  background: #e6f3eb;
  outline: 2px solid #006430;
  outline-offset: 2px;
}

.contract-count-card--static:hover,
.contract-count-card--static:focus-visible {
  background: #f7faf8;
  outline: none;
}

.count-label {
  min-width: 0;
  color: #52665a;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
}

.count-value {
  flex-shrink: 0;
  margin-left: auto;
  color: #006430;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.2;
  text-align: right;
  font-variant-numeric: tabular-nums;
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
    grid-template-areas: none;
    grid-template-rows: auto;
  }

  .demographics-stack,
  .monitoring-stack,
  .dashboard-side-stack {
    grid-area: auto;
  }

  .contracts-heading {
    flex-wrap: wrap;
  }

  .contract-counts {
    width: 100%;
    justify-content: flex-start;
    margin-left: 0;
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
  .dashboard-overview-grid:not(.dashboard-overview-grid--no-sidebar):not(
      .dashboard-overview-grid--no-monitoring
    ):not(.dashboard-overview-grid--only-demographics) {
    grid-template-columns: minmax(0, 1fr) minmax(280px, 0.9fr);
    grid-template-areas:
      'demographics monitoring'
      'demographics sidebar';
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
