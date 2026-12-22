<template>
  <div class="request-detail-page">
    <div class="request-detail-shell">
      <div class="page-topbar row items-start justify-between q-col-gutter-md">
        <div class="col-12 col-md">
          <q-btn
            flat
            dense
            no-caps
            icon="arrow_back"
            label="Back to requests"
            color="primary"
            class="back-btn q-ml-none"
            @click="goBack"
          />
          <!-- <div class="page-title">Update Request Details</div>
          <div class="page-subtitle">
            Compare submitted PDS changes, inspect supporting documents, and decide each request.
          </div> -->
        </div>
      </div>

      <q-banner v-if="errorMessage" class="error-banner q-mb-md rounded-borders">
        <template #avatar>
          <q-icon name="error_outline" color="negative" />
        </template>
        {{ errorMessage }}
      </q-banner>

      <q-inner-loading :showing="loading">
        <q-spinner color="primary" size="40px" />
      </q-inner-loading>

      <template v-if="!loading">
        <q-card flat bordered class="detail-card q-mb-md">
          <q-card-section class="detail-head">
            <div class="row items-center q-col-gutter-md">
              <div class="col-auto">
                <q-avatar
                  size="64px"
                  color="blue-grey-1"
                  text-color="primary"
                  class="employee-avatar"
                >
                  <img
                    v-if="employeeInfo?.profile_picture"
                    :src="employeeInfo.profile_picture"
                    alt="profile"
                    @error="employeeInfo.profile_picture = ''"
                  />
                  <span v-else class="text-weight-bold text-h6">
                    {{ getInitials(employeeInfo?.fullname || employeeInfo?.name || '') }}
                  </span>
                </q-avatar>
              </div>

              <div class="col">
                <div class="employee-name">
                  {{ employeeInfo?.fullname || rowName || `#${employee}` }}
                </div>
                <div class="employee-meta row q-col-gutter-sm q-mt-xs">
                  <div class="col-12 col-sm-auto">
                    <q-icon name="badge" size="16px" />
                    <span>#{{ employeeInfo?.control_no || employee }}</span>
                  </div>
                  <div class="col-12 col-sm-auto">
                    <q-icon name="work_outline" size="16px" />
                    <span>{{ employeeInfo?.position || 'No designation' }}</span>
                  </div>
                  <div class="col-12 col-sm-auto">
                    <q-icon name="apartment" size="16px" />
                    <span>{{ employeeInfo?.office || 'No office' }}</span>
                  </div>
                </div>
              </div>

              <div class="col-12 col-sm-auto">
                <!-- <q-badge color="warning" text-color="dark" class="status-pill">
                  {{ totalPending }} {{ totalPending === 1 ? 'request' : 'requests' }} for review
                </q-badge> -->
                <div class="col-12 col-md-auto">
                  <div class="summary-strip row no-wrap">
                    <div class="summary-item">
                      <div class="summary-value">{{ totalPending }}</div>
                      <div class="summary-label">Pending</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <template v-if="fieldRows.length">
          <q-card flat bordered class="review-card">
            <div class="review-layout">
              <nav class="tabs-section" aria-label="Request sections">
                <div class="tabs-heading">
                  <div class="tabs-heading-title">Request sections</div>
                  <div class="tabs-heading-subtitle">Select a section to review</div>
                </div>
                <q-tabs
                  v-model="activeSection"
                  :vertical="$q.screen.gt.xs"
                  dense
                  align="left"
                  active-color="primary"
                  indicator-color="primary"
                  class="request-tabs"
                  narrow-indicator
                  outside-arrows
                  mobile-arrows
                >
                  <q-tab
                    v-for="group in sections"
                    :key="group.section"
                    :name="group.section"
                    class="section-tab"
                    no-caps
                  >
                    <div class="tab-label">
                      <span>{{ group.label }}</span>
                      <q-badge
                        rounded
                        :color="group.pendingCount ? 'primary' : 'grey-5'"
                        text-color="white"
                        class="tab-count"
                      >
                        {{ group.pendingCount }}
                      </q-badge>
                    </div>
                  </q-tab>
                </q-tabs>
              </nav>

              <q-tab-panels v-model="activeSection" animated keep-alive class="section-panels">
                <q-tab-panel
                  v-for="group in sections"
                  :key="`${group.section}-panel`"
                  :name="group.section"
                  class="section-panel"
                >
                  <div class="section-toolbar row items-center justify-between q-col-gutter-md">
                    <div class="col-12 col-md">
                      <div class="section-title">{{ group.label }}</div>
                      <div class="section-subtitle">
                        {{ group.rows.length }} change(s) submitted · {{ group.pendingCount }}
                        pending
                      </div>
                    </div>
                    <div
                      v-if="canReview && group.pendingCount > 0"
                      class="col-12 col-md-auto row items-center q-gutter-sm section-actions"
                    >
                      <q-btn
                        unelevated
                        dense
                        no-caps
                        label="Deny All"
                        class="review-btn review-btn--deny review-btn--bulk"
                        :loading="bulkBusy === group.section"
                        @click="openDenyAll(group.section)"
                      />
                      <q-btn
                        unelevated
                        dense
                        no-caps
                        label="Accept All"
                        class="review-btn review-btn--accept review-btn--bulk"
                        :loading="bulkBusy === group.section"
                        @click="acceptAll(group.section)"
                      />
                    </div>
                  </div>

                  <q-table
                    flat
                    class="changes-table"
                    :rows="group.rows"
                    :columns="group.columns"
                    row-key="rowKey"
                    :pagination="{ rowsPerPage: 5 }"
                    :rows-per-page-options="[5, 10, 20, 0]"
                    :no-data-label="`No pending ${group.label} requests.`"
                  >
                    <template #body-cell="props">
                      <q-td :props="props" :class="{ 'text-right': props.col.name === 'actions' }">
                        <span v-if="props.col.name === 'aging'" class="aging-text">
                          {{ agingLabel(props.row.agingDays) }}
                        </span>

                        <span v-else-if="props.col.name === 'field'" class="field-name">
                          {{ props.value }}
                        </span>

                        <div v-else-if="props.col.name === 'oldValue'" class="table-value">
                          {{ props.value }}
                        </div>

                        <div
                          v-else-if="props.col.name === 'newValue'"
                          class="table-value table-value--new"
                        >
                          {{ props.value }}
                        </div>

                        <span
                          v-else-if="props.col.name === 'status'"
                          :class="['status-text', `status-text--${statusClass(props.row)}`]"
                        >
                          {{ statusOf(props.row) }}
                        </span>

                        <div
                          v-else-if="props.col.name === 'actions'"
                          class="table-actions row items-center justify-end q-gutter-sm"
                        >
                          <template v-if="isProcessed(props.row)">
                            <q-icon
                              :name="rowState(props.row) === 'accepted' ? 'task_alt' : 'cancel'"
                              :color="rowState(props.row) === 'accepted' ? 'positive' : 'negative'"
                              size="18px"
                            />
                            <span class="text-caption text-grey-7">Reviewed</span>
                            <q-btn
                              v-if="props.row.remarks"
                              flat
                              dense
                              no-caps
                              color="grey-7"
                              label="Reason"
                              class="table-link-btn"
                            >
                              <q-popup-proxy class="q-pa-md" style="max-width: 320px">
                                <div class="reason-text">{{ props.row.remarks }}</div>
                              </q-popup-proxy>
                            </q-btn>
                          </template>
                          <template v-else>
                            <q-btn
                              v-if="props.row.hasImg"
                              flat
                              dense
                              no-caps
                              color="positive"
                              label="View Docu"
                              class="table-link-btn"
                              @click="openDocument(props.row)"
                            />
                            <q-btn
                              v-if="canReview"
                              flat
                              dense
                              no-caps
                              color="positive"
                              label="Accept"
                              class="table-link-btn"
                              :loading="busyKey === recordKey(props.row)"
                              @click="acceptRecord(props.row)"
                            />
                            <q-btn
                              v-if="canReview"
                              flat
                              dense
                              no-caps
                              color="negative"
                              label="Deny"
                              class="table-link-btn"
                              :loading="busyKey === recordKey(props.row)"
                              @click="openDenyDialog(props.row)"
                            />
                          </template>
                        </div>

                        <div v-else class="table-value">{{ props.value }}</div>
                      </q-td>
                    </template>
                  </q-table>
                </q-tab-panel>
              </q-tab-panels>
            </div>
          </q-card>
        </template>

        <q-card v-else flat bordered class="empty-card">
          <q-icon name="task_alt" size="46px" color="positive" />
          <div class="text-subtitle1 q-mt-sm text-weight-bold text-blue-grey-10">
            No pending PDS update requests
          </div>
          <div class="text-body2 text-grey-7 q-mt-xs">
            This employee has no changes waiting for review.
          </div>
        </q-card>
      </template>
    </div>

    <q-dialog v-model="denyDialogOpen" backdrop-filter="blur(4px)">
      <q-card style="width: 420px; max-width: 92vw">
        <q-card-section class="row items-center q-gutter-sm">
          <q-icon name="cancel" color="negative" size="22px" />
          <span class="text-subtitle1 text-weight-bold">Deny PDS Update</span>
        </q-card-section>
        <q-card-section class="q-pt-none">
          <div class="text-caption text-grey-7 q-mb-sm">
            Denying {{ denyCaption }} requires a reason.
          </div>
          <q-input
            v-model="denyRemarks"
            outlined
            dense
            type="textarea"
            label="Reason for denial"
            autofocus
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="grey-7" v-close-popup />
          <q-btn
            unelevated
            label="Confirm Deny"
            color="negative"
            :disable="!denyRemarks.trim()"
            :loading="denying || (bulkBusy !== null && !!denyAllSection)"
            @click="confirmDeny"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="documentDialogOpen" backdrop-filter="blur(4px)">
      <q-card style="max-width: 92vw; width: 560px">
        <q-card-section class="row items-center justify-between">
          <span class="text-subtitle1 text-weight-bold">Document</span>
          <q-btn flat round dense icon="close" v-close-popup />
        </q-card-section>
        <q-card-section class="q-pt-none">
          <q-img
            v-if="documentSrc"
            :src="documentSrc"
            spinner-color="primary"
            style="max-height: 60vh"
          />
          <div v-else class="text-grey-7 text-center q-py-lg">No document available.</div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useRequestCountsStore } from '@/stores/requestCountsStore'
import pdsService from '@/services/pdsService'
import employeeProfileService from '@/services/employeeProfileService'
import lookupService from '@/services/lookupService'
import { getInitials } from '@/utils/stringUtils'
import {
  extractCollectionRows,
  extractEmployeeSummary,
  flattenUpdateFields,
  matchesControlNo,
  mergeEmployeeSummary,
  normalizeControlNo,
  sectionDataColumns,
  sectionLabel,
} from '@/utils/pdsUpdateRequest'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const requestCountsStore = useRequestCountsStore()

const canReview = computed(() => authStore.can('employeesPDS', 'edit'))

const employee = computed(() => normalizeControlNo(route.params.employee))

let fetchGeneration = 0

const loading = ref(false)
const errorMessage = ref('')
const employeeInfo = ref(null)
const fieldRows = ref([])
const processedState = reactive(new Map())
const busyKey = ref('')
const bulkBusy = ref(null)

const denyDialogOpen = ref(false)
const denyTarget = ref(null)
const denyAllSection = ref(null)
const denyRemarks = ref('')
const denying = ref(false)

const documentDialogOpen = ref(false)
const documentSrc = ref('')
const activeSection = ref('')

const commonLeadingColumns = [{ name: 'aging', label: 'Aging', field: 'agingDays', align: 'left' }]

const commonTrailingColumns = [
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'right' },
]

function buildSectionColumns(section) {
  return [...commonLeadingColumns, ...sectionDataColumns(section), ...commonTrailingColumns]
}

const visibleSectionDefinitions = [
  {
    section: 'personal-info-family',
    label: 'Personal Information & Family',
    sourceSections: ['personal-info', 'personal-info-additional'],
  },
  { section: 'children', label: 'Children', sourceSections: ['children'] },
  {
    section: 'civil-service',
    label: 'Civil Service Eligibility',
    sourceSections: ['civil-service'],
  },
  { section: 'education', label: 'Educational Background', sourceSections: ['education'] },
  {
    section: 'non-academic',
    label: 'Non-Academic Distinctions',
    sourceSections: ['non-academic'],
  },
  { section: 'organization', label: 'Organization', sourceSections: ['organization'] },
  { section: 'pic', label: 'Profile Picture', sourceSections: ['pic'] },
  { section: 'reference', label: 'Reference', sourceSections: ['reference', 'references'] },
  {
    section: 'skills',
    label: 'Special Skills and Hobbies',
    sourceSections: ['skills'],
  },
  { section: 'training', label: 'Trainings', sourceSections: ['training'] },
  { section: 'voluntary', label: 'Voluntary Work', sourceSections: ['voluntary'] },
  {
    section: 'work-experience',
    label: 'Work Experience',
    sourceSections: ['work-experience'],
  },
]

const visibleSectionBySource = visibleSectionDefinitions.reduce((map, group) => {
  group.sourceSections.forEach((section) => {
    map.set(section, group)
  })
  return map
}, new Map())

const totalPending = computed(() => fieldRows.value.filter((row) => !isProcessed(row)).length)

const sections = computed(() => {
  const map = new Map(
    visibleSectionDefinitions.map((group) => [
      group.section,
      { section: group.section, label: group.label, rows: [] },
    ]),
  )

  for (const row of fieldRows.value) {
    const visibleSection = visibleSectionForRow(row)

    if (!map.has(visibleSection.section)) {
      map.set(visibleSection.section, {
        section: visibleSection.section,
        label: visibleSection.label,
        rows: [],
      })
    }
    map.get(visibleSection.section).rows.push(row)
  }

  return Array.from(map.values()).map((group) => ({
    ...group,
    columns: buildSectionColumns(group.section),
    pendingRows: group.rows.filter((row) => !isProcessed(row)),
    pendingCount: group.rows.filter((row) => !isProcessed(row)).length,
  }))
})

const rowName = computed(() => {
  const row = fieldRows.value[0]
  return row ? `#${row.controlNo}` : ''
})

const denyCaption = computed(() => {
  if (denyAllSection.value) return `all changes in ${displaySectionLabel(denyAllSection.value)}`
  return denyTarget.value?.sectionLabel || 'this change'
})

function recordKey(row) {
  return `${row.section}:${row.id}`
}

function rowState(row) {
  const localState = processedState.get(recordKey(row))
  if (localState) return localState

  const status = String(row.status || '').toLowerCase()
  if (['accepted', 'accept', 'approved', 'approve'].includes(status)) return 'accepted'
  if (['rejected', 'reject', 'denied', 'deny'].includes(status)) return 'denied'
  return 'pending'
}

function isProcessed(row) {
  return rowState(row) !== 'pending'
}

function statusOf(row) {
  const state = rowState(row)
  return state === 'pending' ? 'PENDING' : state.toUpperCase()
}

function statusClass(row) {
  return rowState(row)
}

function agingLabel(days) {
  if (days === null || days === undefined || Number.isNaN(days)) return '—'
  return `${days} day${days === 1 ? '' : 's'}`
}

function visibleSectionForRow(row) {
  return (
    visibleSectionBySource.get(row.section) || {
      section: row.section,
      label: sectionLabel(row.section),
    }
  )
}

function displaySectionLabel(section) {
  return sections.value.find((group) => group.section === section)?.label || sectionLabel(section)
}

function computeAging(requestDate) {
  if (!requestDate) return null
  const date = new Date(requestDate)
  if (Number.isNaN(date.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000))
}

const PROCESSED_CACHE_PREFIX = 'pds-processed-updates:'

function processedCacheKey() {
  return `${PROCESSED_CACHE_PREFIX}${employee.value}`
}

function readProcessedCache() {
  try {
    const raw = localStorage.getItem(processedCacheKey())
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeProcessedCache(rows) {
  try {
    localStorage.setItem(processedCacheKey(), JSON.stringify(rows))
  } catch {
    // storage unavailable or quota exceeded; ignore
  }
}

function toCachedRow(row, state, remarks) {
  const rest = { ...row }
  delete rest.img
  delete rest.rowKey
  return {
    ...rest,
    hasImg: false,
    status: state === 'accepted' ? 'ACCEPTED' : 'REJECTED',
    remarks: remarks ?? row.remarks ?? null,
  }
}

function rememberProcessedRow(row, state, remarks) {
  const key = recordKey(row)
  const cache = readProcessedCache().filter((item) => `${item.section}:${item.id}` !== key)
  cache.push(toCachedRow(row, state, remarks))
  writeProcessedCache(cache)
}

function buildRow(row, index, suffix = '') {
  return {
    ...row,
    sectionLabel: visibleSectionForRow(row).label,
    agingDays: computeAging(row.requestDate),
    rowKey: `${row.section}-${row.id}${suffix}-${index}`,
  }
}

function goBack() {
  router.push('/request-status/pds-requests')
}

function findMatchingEmployee(rows, controlNo) {
  return rows.find((item) => matchesControlNo(item, controlNo)) || null
}

function readNavigationEmployeeSummary(controlNo) {
  const candidate = typeof window !== 'undefined' ? window.history.state?.employeeInfo : null
  if (!candidate || !matchesControlNo(candidate, controlNo)) return null
  return extractEmployeeSummary(candidate)
}

async function fetchEmployeeFromPendingList(controlNo) {
  const seenCursors = new Set()
  let cursor = null
  let safetyLimit = 25

  do {
    const params = { per_page: 100 }
    if (cursor) params.cursor = cursor

    const response = await pdsService.listEmployeesWithPendingUpdates(params)
    const body = response?.data
    const rows = extractCollectionRows(body)
    const match = findMatchingEmployee(rows, controlNo)
    if (match) return extractEmployeeSummary(match)

    const nextCursor = Array.isArray(body) ? null : body?.next_cursor || null
    if (!nextCursor || seenCursors.has(nextCursor)) {
      cursor = null
    } else {
      seenCursors.add(nextCursor)
      cursor = nextCursor
    }
  } while (cursor && safetyLimit-- > 0)

  return null
}

async function resolveEmployeeSummary(controlNo, initialProfileRes, requestPayload, generation) {
  let summary = readNavigationEmployeeSummary(controlNo)
  let foundExactProfile = false

  const requestEmployee =
    requestPayload?.employee || requestPayload?.employee_profile || requestPayload?.profile || null
  if (requestEmployee) {
    summary = mergeEmployeeSummary(extractEmployeeSummary(requestEmployee), summary)
  }

  const exactListMatch = findMatchingEmployee(
    extractCollectionRows(initialProfileRes?.data),
    controlNo,
  )
  if (exactListMatch) {
    foundExactProfile = true
    summary = mergeEmployeeSummary(extractEmployeeSummary(exactListMatch), summary)
  }

  if (
    !foundExactProfile ||
    !summary?.fullname ||
    !summary?.position ||
    !summary?.office ||
    !summary?.profile_picture
  ) {
    const directRes = await employeeProfileService.get(controlNo).catch(() => null)
    if (generation !== fetchGeneration) return null

    const rawDirect = directRes?.data?.data || directRes?.data
    const directProfile = Array.isArray(rawDirect)
      ? findMatchingEmployee(rawDirect, controlNo)
      : rawDirect && typeof rawDirect === 'object'
        ? rawDirect
        : null

    if (directProfile) {
      foundExactProfile = true
      summary = mergeEmployeeSummary(summary, extractEmployeeSummary(directProfile))
    }
  }

  if (!foundExactProfile || !summary?.fullname || !summary?.position || !summary?.office) {
    const [searchRes, lookupRes] = await Promise.all([
      employeeProfileService.list({ search: controlNo, page: 1, per_page: 100 }).catch(() => null),
      lookupService.getEmployees({ search: controlNo, per_page: 50 }).catch(() => null),
    ])
    if (generation !== fetchGeneration) return null

    const searchMatch = findMatchingEmployee(extractCollectionRows(searchRes?.data), controlNo)
    if (searchMatch) {
      summary = mergeEmployeeSummary(summary, extractEmployeeSummary(searchMatch))
    }

    const lookupMatch = findMatchingEmployee(extractCollectionRows(lookupRes?.data), controlNo)
    if (lookupMatch) {
      summary = mergeEmployeeSummary(summary, extractEmployeeSummary(lookupMatch))
    }
  }

  if (!summary?.fullname || !summary?.position || !summary?.office) {
    const pendingListSummary = await fetchEmployeeFromPendingList(controlNo).catch(() => null)
    if (generation !== fetchGeneration) return null
    if (pendingListSummary) {
      summary = mergeEmployeeSummary(summary, pendingListSummary)
    }
  }

  return summary ? { ...summary, control_no: summary.control_no || controlNo } : null
}

async function fetchData() {
  const controlNo = employee.value
  if (!controlNo) {
    errorMessage.value = 'No employee was specified for this request.'
    return
  }

  const generation = ++fetchGeneration
  loading.value = true
  errorMessage.value = ''
  employeeInfo.value = readNavigationEmployeeSummary(controlNo)

  try {
    const [profileRes, requestsRes] = await Promise.all([
      employeeProfileService
        .list({ control_no: controlNo, page: 1, per_page: 100 })
        .catch(() => null),
      pdsService.listUpdateRequests(controlNo),
    ])
    if (generation !== fetchGeneration) return

    const rawPayload = requestsRes?.data
    const grouped =
      rawPayload?.data && typeof rawPayload.data === 'object' && !Array.isArray(rawPayload.data)
        ? rawPayload.data
        : rawPayload || {}

    const serverRows = flattenUpdateFields(grouped).map((row, index) => buildRow(row, index))

    const serverKeys = new Set(serverRows.map(recordKey))
    const cachedRows = readProcessedCache()
      .filter((row) => !serverKeys.has(`${row.section}:${row.id}`))
      .map((row, index) => buildRow(row, index, '-cached'))

    fieldRows.value = [...cachedRows, ...serverRows]

    const resolvedInfo = await resolveEmployeeSummary(controlNo, profileRes, rawPayload, generation)
    if (generation !== fetchGeneration) return
    employeeInfo.value = resolvedInfo
  } catch (error) {
    if (generation !== fetchGeneration) return
    errorMessage.value = error.response?.data?.message || 'Failed to load PDS update requests.'
  } finally {
    if (generation === fetchGeneration) {
      loading.value = false
    }
  }
}

async function acceptRecord(row) {
  if (!canReview.value) return
  const key = recordKey(row)
  busyKey.value = key
  try {
    await pdsService.acceptUpdateRequest(row.section, row.id)
    processedState.set(key, 'accepted')
    rememberProcessedRow(row, 'accepted')
    requestCountsStore.fetchCounts({ force: true })
    $q.notify({ type: 'positive', message: 'Update approved.' })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.message || 'Failed to approve update.',
    })
  } finally {
    busyKey.value = null
  }
}

async function acceptAll(section) {
  if (!canReview.value) return
  const group = sections.value.find((item) => item.section === section)
  if (!group || group.pendingCount === 0) return

  bulkBusy.value = section
  let ok = 0
  let fail = 0
  const seen = new Set()
  for (const row of group.pendingRows) {
    const key = recordKey(row)
    if (seen.has(key)) continue
    seen.add(key)
    try {
      await pdsService.acceptUpdateRequest(row.section, row.id)
      processedState.set(key, 'accepted')
      rememberProcessedRow(row, 'accepted')
      ok += 1
    } catch {
      fail += 1
    }
  }
  bulkBusy.value = null
  if (ok > 0) requestCountsStore.fetchCounts({ force: true })
  $q.notify({
    type: fail ? 'warning' : 'positive',
    message: `${ok} approved${fail ? `, ${fail} failed` : ''}.`,
  })
}

function openDenyDialog(row) {
  denyAllSection.value = null
  denyTarget.value = row
  denyRemarks.value = ''
  denyDialogOpen.value = true
}

function openDenyAll(section) {
  denyTarget.value = null
  denyAllSection.value = section
  denyRemarks.value = ''
  denyDialogOpen.value = true
}

async function confirmDeny() {
  if (!canReview.value) return
  const remarks = denyRemarks.value.trim()
  if (!remarks) return

  if (denyAllSection.value) {
    const section = denyAllSection.value
    const group = sections.value.find((item) => item.section === section)
    const rows = group?.pendingRows || []

    bulkBusy.value = section
    let ok = 0
    let fail = 0
    const seen = new Set()
    for (const row of rows) {
      const key = recordKey(row)
      if (seen.has(key)) continue
      seen.add(key)
      try {
        await pdsService.denyUpdateRequest(row.section, row.id, remarks)
        processedState.set(key, 'denied')
        rememberProcessedRow(row, 'denied', remarks)
        ok += 1
      } catch {
        fail += 1
      }
    }
    bulkBusy.value = null
    denyAllSection.value = null
    denyDialogOpen.value = false
    if (ok > 0) requestCountsStore.fetchCounts({ force: true })
    $q.notify({
      type: fail ? 'warning' : 'negative',
      message: `${ok} denied${fail ? `, ${fail} failed` : ''}.`,
    })
    return
  }

  const row = denyTarget.value
  if (!row) return

  const key = recordKey(row)
  busyKey.value = key
  denying.value = true
  try {
    await pdsService.denyUpdateRequest(row.section, row.id, remarks)
    processedState.set(key, 'denied')
    rememberProcessedRow(row, 'denied', remarks)
    requestCountsStore.fetchCounts({ force: true })
    denyDialogOpen.value = false
    denyTarget.value = null
    $q.notify({ type: 'negative', message: 'Update denied.' })
  } catch (error) {
    $q.notify({
      type: 'negative',
      message: error.response?.data?.message || 'Failed to deny update.',
    })
  } finally {
    busyKey.value = null
    denying.value = false
  }
}

function openDocument(row) {
  if (!row.img) return
  const raw = String(row.img).trim()
  documentSrc.value =
    raw.startsWith('data:') || raw.startsWith('http') || raw.startsWith('/')
      ? raw
      : `data:image/jpeg;base64,${raw}`
  documentDialogOpen.value = true
}

watch(
  sections,
  (groups) => {
    if (!groups.length) {
      activeSection.value = ''
      return
    }

    if (!groups.some((group) => group.section === activeSection.value)) {
      activeSection.value = groups[0].section
    }
  },
  { immediate: true },
)

watch(
  employee,
  () => {
    processedState.clear()
    fetchData()
  },
  { immediate: true },
)
</script>

<style scoped>
/* .request-detail-page {
  min-height: 100vh;
} */

.request-detail-shell {
  margin: 0 auto;
  padding: 24px;
  width: 100%;
}

.page-topbar {
  margin-bottom: 18px;
}

.back-btn {
  border-radius: 4px;
  background: rgba(25, 118, 210, 0.08);
}

.eyebrow {
  margin-bottom: 4px;
  color: #1565c0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
}

.page-title {
  color: #172033;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.15;
}

.page-subtitle {
  max-width: 640px;
  margin-top: 6px;
  color: #64748b;
  font-size: 14px;
  line-height: 1.5;
}

.summary-strip {
  overflow: hidden;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.86);
}

.summary-item {
  min-width: 118px;
}

.summary-item + .summary-item {
  border-left: 1px solid #e6edf5;
}

.summary-value {
  color: #0f3d6e;
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
}

.summary-label {
  margin-top: 6px;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

.error-banner {
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
}

.detail-card,
.review-card,
.empty-card {
  border-color: #dfe7f0;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
}

.detail-head {
  padding: 18px;
  background: linear-gradient(90deg, rgba(25, 118, 210, 0.1), rgba(255, 255, 255, 0) 52%), #ffffff;
}

.employee-avatar {
  border: 3px solid #ffffff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
}

.employee-name {
  color: #172033;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.25;
  text-transform: uppercase;
}

.employee-meta {
  color: #64748b;
  font-size: 13px;
}

.employee-meta > div {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.status-pill {
  border-radius: 999px;
  padding: 7px 11px;
  font-weight: 700;
}

.review-card {
  overflow: hidden;
}

.review-layout {
  display: flex;
  min-height: 420px;
}

.tabs-section {
  flex: 0 0 258px;
  width: 258px;
  padding: 20px 12px;
  border-right: 1px solid #e5eaf0;
  background: #f7f9fc;
}

.tabs-heading {
  padding: 0 10px 14px;
}

.tabs-heading-title {
  color: #26384b;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.tabs-heading-subtitle {
  margin-top: 4px;
  color: #788697;
  font-size: 11px;
}

.request-tabs {
  width: 100%;
  color: #435367;
}

.request-tabs :deep(.q-tabs__content) {
  gap: 4px;
}

.request-tabs :deep(.q-tab--active) {
  border-radius: 6px;
  background: #1976d2;
  color: #ffffff;
}

.request-tabs :deep(.q-tab--active .q-tab__indicator) {
  display: none;
}

.section-tab {
  min-height: 38px;
  border-radius: 6px;
  padding: 0 10px;
  transition:
    background-color 0.18s ease,
    color 0.18s ease;
}

.section-tab:not(.q-tab--active):hover {
  background: #e8eef6;
}

.tab-label {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  color: inherit;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  text-align: left;
}

.tab-label span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.request-tabs :deep(.q-tab--active .tab-label) {
  color: #ffffff;
}

.tab-count {
  min-width: 21px;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
}

.request-tabs :deep(.q-tab--active) .tab-count {
  background: #ffffff !important;
  color: #183b5b !important;
}

.section-panels {
  flex: 1 1 auto;
  min-width: 0;
  background: #ffffff;
}

.section-panel {
  padding: 18px;
}

.section-toolbar {
  margin-bottom: 14px;
}

.section-actions {
  justify-content: flex-end;
}

.section-title {
  color: #172033;
  font-size: 17px;
  font-weight: 800;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.section-subtitle {
  margin-top: 4px;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

.review-btn {
  min-height: 34px;
  border-radius: 6px;
  padding: 0 14px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0;
  box-shadow: none;
}

.review-btn--bulk {
  min-height: 36px;
  padding: 0 16px;
}

.review-btn--accept {
  border: 1px solid #1f9d55;
  background: #f9fffc;
  color: #1f9d55;
}

.review-btn--accept:hover {
  background: #187244;
}

.review-btn--deny {
  border: 1px solid #d9a0a0;
  background: #fff7f7;
  color: #b42318;
}

.review-btn--deny:hover {
  background: #fee8e7;
}

.empty-card {
  padding: 42px 20px;
  text-align: center;
}

.changes-table {
  background: #ffffff;
}

.changes-table :deep(.q-table__middle) {
  overflow-x: auto;
}

.changes-table :deep(table) {
  min-width: 900px;
}

.changes-table :deep(thead tr) {
  height: 38px;
}

.changes-table :deep(th) {
  border-bottom: 1px solid #dfe5ec;
  color: #000000;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

.changes-table :deep(td) {
  border-bottom: 1px solid #e3e8ef;
  color: #000000;
  font-size: 12px;
  vertical-align: top;
}

.changes-table :deep(tbody tr:last-child td) {
  border-bottom: 0;
}

.aging-text,
.field-name,
.status-text,
.table-link-btn {
  font-size: 11px;
  font-weight: 400;
  text-transform: uppercase;
}

.field-name {
  color: #000000;
}

.table-value {
  max-width: 360px;
  color: #000000;
  line-height: 1.45;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.table-value--new {
  font-weight: 600;
}

.status-text--accepted {
  color: #00b050;
}

.status-text--pending {
  color: #c47f00;
}

.status-text--denied {
  color: #f44336;
}

.table-link-btn {
  min-height: 22px;
  padding: 0 4px;
}

.reason-text {
  max-width: 300px;
  color: #334155;
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.table-actions {
  min-width: 170px;
}

@media (max-width: 599px) {
  .request-detail-shell {
    padding: 12px;
  }

  .page-title {
    font-size: 22px;
  }

  .page-subtitle {
    font-size: 13px;
  }

  .summary-strip {
    width: 100%;
  }

  .summary-item {
    flex: 1 1 0;
    min-width: 0;
  }

  .detail-head {
    padding: 12px;
  }

  .detail-head > .row {
    align-items: flex-start;
  }

  .employee-avatar {
    width: 52px !important;
    height: 52px !important;
    font-size: 18px;
  }

  .employee-name {
    font-size: 16px;
  }

  .status-pill {
    width: 100%;
    justify-content: center;
  }

  .section-panel {
    padding: 12px;
  }

  .review-layout {
    display: block;
  }

  .tabs-section {
    width: 100%;
    padding: 12px;
    border-right: 0;
    border-bottom: 1px solid #e1e7ef;
  }

  .tabs-heading {
    padding: 0 4px 8px;
  }

  .request-tabs :deep(.q-tabs__content) {
    flex-wrap: nowrap;
    gap: 4px;
  }

  .section-tab {
    min-height: 36px;
    padding: 0 10px;
  }

  .section-actions {
    flex: 0 0 100%;
    max-width: 100%;
  }

  .section-actions {
    justify-content: flex-start;
  }

  .changes-table :deep(table) {
    min-width: 760px;
  }

  .table-actions {
    min-width: 150px;
  }

  .table-value {
    max-width: 240px;
  }

  .section-panels {
    width: 100%;
  }

  .tab-label {
    width: auto;
    max-width: 180px;
  }
}
</style>
