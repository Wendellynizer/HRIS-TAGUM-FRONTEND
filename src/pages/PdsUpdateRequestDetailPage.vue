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
                      <div class="summary-label">Total changes</div>
                    </div>
                    <div class="summary-item">
                      <div class="summary-value">{{ sections.length }}</div>
                      <div class="summary-label">Sections</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>

        <template v-if="sections.length">
          <div class="section-masonry">
            <div
              v-for="(column, columnIndex) in sectionColumns"
              :key="`section-column-${columnIndex}`"
              class="section-column"
            >
              <q-card
                v-for="(group, groupIndex) in column"
                :key="`${group.label}-${groupIndex}`"
                flat
                bordered
                class="section-card"
              >
                <q-card-section class="section-heading">
                  <div
                    class="section-heading-content row items-start justify-between q-col-gutter-sm"
                  >
                    <div class="col section-heading-main">
                      <div class="section-title-row row items-center no-wrap q-gutter-sm">
                        <div class="section-icon">
                          <q-icon name="folder_open" size="18px" />
                        </div>
                        <div>
                          <div class="section-title">{{ group.label }}</div>
                          <div class="section-subtitle">
                            {{ group.rows.length }} change(s) · {{ group.pendingCount }} pending
                          </div>
                        </div>
                      </div>
                    </div>
                    <div
                      v-if="group.pendingCount > 0"
                      class="col-auto row items-center q-gutter-xs section-actions"
                    >
                      <q-btn
                        outline
                        dense
                        no-caps
                        color="negative"
                        size="sm"
                        label="Deny All"
                        class="section-action"
                        :loading="bulkBusy === group.section"
                        @click="openDenyAll(group.section)"
                      />
                      <q-btn
                        outline
                        dense
                        no-caps
                        color="positive"
                        size="sm"
                        label="Accept All"
                        class="section-action"
                        :loading="bulkBusy === group.section"
                        @click="acceptAll(group.section)"
                      />
                    </div>
                  </div>
                </q-card-section>

                <q-table
                  flat
                  class="changes-table"
                  :rows="group.rows"
                  :columns="fieldColumns"
                  row-key="rowKey"
                  :pagination="{ rowsPerPage: 0 }"
                  hide-pagination
                  :no-data-label="'No pending changes.'"
                >
                  <template #body-cell-aging="props">
                    <q-td :props="props">
                      <span class="aging-chip">{{ agingLabel(props.row.agingDays) }}</span>
                    </q-td>
                  </template>

                  <template #body-cell-field="props">
                    <q-td :props="props">
                      <span class="field-name">{{ props.value }}</span>
                    </q-td>
                  </template>

                  <template #body-cell-data_from="props">
                    <q-td :props="props">
                      <div class="ellipsis-2-lines">{{ props.value }}</div>
                    </q-td>
                  </template>

                  <template #body-cell-to="props">
                    <q-td :props="props">
                      <div class="ellipsis-2-lines">{{ props.value }}</div>
                    </q-td>
                  </template>

                  <template #body-cell-status="props">
                    <q-td :props="props">
                      {{ statusOf(props.row) }}
                    </q-td>
                  </template>

                  <template #body-cell-actions="props">
                    <q-td :props="props" class="text-right no-wrap">
                      <template v-if="isProcessed(props.row)">
                        <span class="text-caption text-grey-5">Reviewed</span>
                      </template>
                      <template v-else>
                        <q-btn
                          v-if="props.row.hasImg"
                          flat
                          round
                          dense
                          color="amber-8"
                          icon="description"
                          class="q-mr-xs"
                          @click="openDocument(props.row)"
                        >
                          <q-tooltip>View document</q-tooltip>
                        </q-btn>
                        <q-btn
                          flat
                          dense
                          no-caps
                          color="negative"
                          icon="cancel"
                          size="md"
                          class="q-mr-xs row-action"
                          :loading="busyKey === recordKey(props.row)"
                          @click="openDenyDialog(props.row)"
                        />
                        <q-btn
                          flat
                          dense
                          no-caps
                          color="positive"
                          icon="check_circle"
                          size="md"
                          class="row-action"
                          :loading="busyKey === recordKey(props.row)"
                          @click="acceptRecord(props.row)"
                        />
                      </template>
                    </q-td>
                  </template>
                </q-table>
              </q-card>
            </div>
          </div>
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
import { computed, onMounted, reactive, ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRoute, useRouter } from 'vue-router'
import pdsService from '@/services/pdsService'
import employeeProfileService from '@/services/employeeProfileService'
import { getInitials } from '@/utils/stringUtils'
import { flattenUpdateFields, sectionLabel } from '@/utils/pdsUpdateRequest'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const employee = ref(route.params.employee || '')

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

const fieldColumns = [
  { name: 'aging', label: 'Aging', field: 'agingDays', align: 'left' },
  { name: 'field', label: 'Field', field: 'field', align: 'left' },
  { name: 'data_from', label: 'Data From', field: 'oldValue', align: 'left' },
  { name: 'to', label: 'To', field: 'newValue', align: 'left' },
  { name: 'status', label: 'Status', field: 'status', align: 'center' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'right' },
]

const totalPending = computed(() => fieldRows.value.length)

const sections = computed(() => {
  const map = new Map()
  for (const row of fieldRows.value) {
    if (!map.has(row.section)) {
      map.set(row.section, { section: row.section, label: sectionLabel(row.section), rows: [] })
    }
    map.get(row.section).rows.push(row)
  }
  return Array.from(map.values()).map((group) => ({
    ...group,
    pendingRows: group.rows.filter((row) => !isProcessed(row)),
    pendingCount: group.rows.filter((row) => !isProcessed(row)).length,
  }))
})

const sectionColumns = computed(() => {
  if ($q.screen.lt.lg) return [sections.value]

  return sections.value.reduce(
    (columns, section, index) => {
      columns[index % 2].push(section)
      return columns
    },
    [[], []],
  )
})

const rowName = computed(() => {
  const row = fieldRows.value[0]
  return row ? `#${row.controlNo}` : ''
})

const denyCaption = computed(() => {
  if (denyAllSection.value) return `all changes in ${sectionLabel(denyAllSection.value)}`
  return denyTarget.value?.sectionLabel || 'this change'
})

function recordKey(row) {
  return `${row.section}:${row.id}`
}

function isProcessed(row) {
  return processedState.has(recordKey(row))
}

function statusOf(row) {
  const state = processedState.get(recordKey(row))
  return state ? state.toUpperCase() : 'PENDING'
}

function agingLabel(days) {
  if (days === null || days === undefined || Number.isNaN(days)) return '—'
  return `${days} day${days === 1 ? '' : 's'}`
}

function computeAging(requestDate) {
  if (!requestDate) return null
  const date = new Date(requestDate)
  if (Number.isNaN(date.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / 86400000))
}

function goBack() {
  router.push('/request-status/pds-requests')
}

async function fetchData() {
  if (!employee.value) {
    errorMessage.value = 'No employee was specified for this request.'
    return
  }

  loading.value = true
  errorMessage.value = ''
  try {
    const [profileRes, requestsRes] = await Promise.all([
      employeeProfileService.get(employee.value).catch(() => null),
      pdsService.listUpdateRequests(employee.value),
    ])
    const profile = profileRes?.data?.data || profileRes?.data || profileRes || {}
    const grouped = requestsRes.data || {}

    employeeInfo.value = profile
    fieldRows.value = flattenUpdateFields(grouped).map((row, index) => ({
      ...row,
      sectionLabel: sectionLabel(row.section),
      agingDays: computeAging(row.requestDate),
      rowKey: `${row.section}-${row.id}-${index}`,
    }))
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Failed to load PDS update requests.'
  } finally {
    loading.value = false
  }
}

async function acceptRecord(row) {
  const key = recordKey(row)
  busyKey.value = key
  try {
    await pdsService.acceptUpdateRequest(row.section, row.id)
    processedState.set(key, 'accepted')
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
  const group = sections.value.find((item) => item.section === section)
  if (!group || group.pendingCount === 0) return

  const keys = Array.from(new Set(group.pendingRows.map(recordKey)))
  bulkBusy.value = section
  let ok = 0
  let fail = 0
  for (const key of keys) {
    const [sec, id] = key.split(':')
    try {
      await pdsService.acceptUpdateRequest(sec, id)
      processedState.set(key, 'accepted')
      ok += 1
    } catch {
      fail += 1
    }
  }
  bulkBusy.value = null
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
  const remarks = denyRemarks.value.trim()
  if (!remarks) return

  if (denyAllSection.value) {
    const section = denyAllSection.value
    const group = sections.value.find((item) => item.section === section)
    const keys = Array.from(new Set((group?.pendingRows || []).map(recordKey)))

    bulkBusy.value = section
    let ok = 0
    let fail = 0
    for (const key of keys) {
      const [sec, id] = key.split(':')
      try {
        await pdsService.denyUpdateRequest(sec, id, remarks)
        processedState.set(key, 'denied')
        ok += 1
      } catch {
        fail += 1
      }
    }
    bulkBusy.value = null
    denyAllSection.value = null
    denyDialogOpen.value = false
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
  documentSrc.value = row.img
  documentDialogOpen.value = true
}

onMounted(fetchData)
</script>

<style scoped>
.request-detail-page {
  min-height: 100vh;
}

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
.section-card,
.empty-card {
  border-color: #dfe7f0;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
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

.section-masonry {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  align-items: start;
}

.section-column {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 16px;
}

.section-card {
  overflow: hidden;
}

.section-heading {
  border-bottom: 1px solid #e6edf5;
  background: #fbfdff;
  padding: 14px 16px;
}

.section-heading-content,
.section-heading-main,
.section-title-row {
  min-width: 0;
}

.section-title-row > div:last-child {
  min-width: 0;
}

.section-actions {
  justify-content: flex-end;
}

.section-icon {
  flex: 0 0 auto;
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border: 1px solid #cfe0f4;
  border-radius: 8px;
  background: #eef6ff;
  color: #1565c0;
}

.section-title {
  color: #172033;
  font-size: 15px;
  font-weight: 800;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.section-subtitle {
  margin-top: 2px;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

.section-action,
.row-action {
  min-height: 30px;
  padding: 0 12px;
}

.field-name {
  color: #1f2937;
  font-weight: 800;
}

.aging-chip {
  display: inline-flex;
  min-width: 64px;
  justify-content: center;
  border: 1px solid #dbe7f3;
  border-radius: 999px;
  background: #f8fafc;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  line-height: 24px;
}

.value-box {
  min-width: 150px;
  max-width: 260px;
  border: 1px solid #e6edf5;
  border-radius: 6px;
  padding: 7px 9px;
  color: #334155;
  font-size: 12px;
  line-height: 1.35;
}

.value-box--old {
  background: #f8fafc;
}

.value-box--new {
  border-color: #cde9d3;
  background: #f3fbf5;
  color: #1f4d2a;
  font-weight: 700;
}

.empty-card {
  padding: 42px 20px;
  text-align: center;
}

.section-card .q-table__card {
  box-shadow: none;
}

.changes-table {
  background: #ffffff;
}

.changes-table :deep(.q-table__middle) {
  overflow-x: auto;
}

.changes-table :deep(table) {
  min-width: 720px;
}

.changes-table :deep(thead tr) {
  height: 42px;
}

.changes-table :deep(th) {
  border-bottom: 1px solid #e6edf5;
  background: #ffffff;
  color: #64748b;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0;
  text-transform: uppercase;
}

.changes-table :deep(td) {
  border-bottom: 1px solid #eef2f7;
  padding-top: 10px;
  padding-bottom: 10px;
  vertical-align: top;
}

.changes-table :deep(tbody tr:hover) {
  background: #f8fbff;
}

.changes-table :deep(tbody tr:last-child td) {
  border-bottom: 0;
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

  .detail-head,
  .section-heading {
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

  .section-heading-content {
    gap: 10px;
  }

  .section-heading-main,
  .section-actions {
    flex: 0 0 100%;
    max-width: 100%;
  }

  .section-actions {
    justify-content: flex-start;
  }

  .section-action {
    flex: 1 1 0;
  }

  .section-action :deep(.q-btn__content) {
    justify-content: center;
  }

  .changes-table :deep(table) {
    min-width: 680px;
  }
}

@media (max-width: 1439px) {
  .section-masonry {
    grid-template-columns: 1fr;
  }
}
</style>
