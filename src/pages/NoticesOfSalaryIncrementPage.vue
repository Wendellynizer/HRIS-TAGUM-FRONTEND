<template>
  <div class="q-pa-md">
    <div class="row justify-between items-start">
      <PageTitle
        title="Notices of Step Increment"
        subtitle="Prepare NOSI notices for regular employees"
      />
      <div class="row q-gutter-sm items-center">
        <q-input v-model="period" outlined dense type="month" label="With increment for month" />
        <!-- <q-input v-model="asOfDate" outlined dense type="date" label="Date as of" /> -->
        <!-- <q-toggle v-model="autoUpdate" dense label="Auto update" @update:model-value="prepareAll" /> -->
        <q-btn
          color="primary"
          icon="update"
          label="Update all notices"
          :loading="loading"
          @click="prepareAll"
        />
        <q-btn
          color="primary"
          unelevated
          icon="print"
          label="Preview selected notices"
          :disable="!selected.length"
          :loading="loadingPrintDetails"
          @click="openExportPreview"
        />
      </div>
    </div>
    <q-card flat bordered class="nosi-card">
      <q-card-section class="row q-col-gutter-sm items-center">
        <div class="col-12 col-md-6">
          <q-input
            v-model="search"
            outlined
            dense
            clearable
            debounce="300"
            label="Search regular employee"
            class="search-field"
          />
        </div>
        <div class="col-12 col-md-5">
          <q-select
            v-model="office"
            :options="officeOptions"
            outlined
            dense
            clearable
            use-input
            label="Office"
            class="filter-field"
            @filter="filterOffices"
          />
        </div>
      </q-card-section>
      <q-table
        v-model:selected="selected"
        :rows="rows"
        :columns="columns"
        row-key="id"
        selection="multiple"
        :loading="loading"
        flat
        class="nosi-table"
      >
        <template #body-cell-name="p"
          ><q-td :props="p" class="text-uppercase text-weight-medium">{{
            p.row.name
          }}</q-td></template
        >
        <template #body-cell-total_deferred_days="p"
          ><q-td :props="p"
            ><span class="deferred-days-pill">{{ p.row.total_deferred_days }}</span></q-td
          ></template
        >
        <template #body-cell-action="p"
          ><q-td :props="p"
            ><q-btn round dense color="primary" icon="edit_note" @click="open(p.row)" /></q-td
        ></template>
      </q-table>
    </q-card>
    <q-dialog v-model="dialog" persistent>
      <q-card class="editor">
        <q-card-section class="editor-header">
          <div class="row items-center no-wrap">
            <q-avatar size="46px" class="editor-icon"
              ><q-icon name="description" size="24px"
            /></q-avatar>
            <div class="q-ml-md col text-h7 text-weight-bold">Notice of Salary Increment</div>
            <q-btn flat round dense icon="close" color="grey-7" @click="dialog = false" />
          </div>
        </q-card-section>
        <q-separator />
        <q-card-section class="editor-body">
          <div class="employee-summary q-mb-sm">
            <q-avatar color="blue-1" text-color="primary" size="42px">
              {{ form.name.slice(0, 1) || 'E' }}
            </q-avatar>
            <div class="q-ml-md">
              <div class="text-weight-bold text-grey-9">{{ form.name || 'Employee' }}</div>
              <div class="text-caption text-grey-7">
                {{ form.position || 'Position not specified' }}
                <span v-if="form.pmisNo">· PMIS {{ form.pmisNo }}</span>
                <span v-if="form.heading"> · {{ form.heading }}</span>
              </div>
            </div>
          </div>
          <!-- <div class="section-title">Employee information</div>
          <div class="row q-col-gutter-sm q-mb-md">
            <div class="col-12 col-sm-3">
              <q-input v-model="form.pmisNo" outlined dense readonly label="PMIS No." />
            </div>
            <div class="col-12 col-sm-6">
              <q-input v-model="form.heading" outlined dense label="Heading" />
            </div>
            <div class="col-12 col-sm-9">
              <q-input v-model="form.heading" outlined dense readonly label="Employee Heading" />
            </div>
            <div class="col-12">
              <q-input v-model="form.position" outlined dense readonly label="Position" />
            </div>
          </div> -->
          <div class="section-title">Salary increment</div>
          <div class="q-col-gutter-xs">
            <div class="row q-col-gutter-sm">
              <div class="col">
                <q-input v-model="form.grade" outlined dense label="Salary grade" />
              </div>
              <div class="col">
                <q-input v-model="form.itemNo" outlined dense label="Item no." />
              </div>
            </div>
            <div class="row q-col-gutter-sm">
              <div class="col">
                <q-input v-model="form.fromStep" outlined dense label="From step" />
              </div>
              <div class="col">
                <q-input v-model="form.toStep" outlined dense label="To step" />
              </div>
            </div>
            <div class="row q-col-gutter-sm">
              <div class="col">
                <q-input
                  v-model="form.previousSalary"
                  outlined
                  dense
                  type="number"
                  label="Previous salary"
                />
              </div>
              <div class="col">
                <q-input
                  v-model="form.adjustedSalary"
                  outlined
                  dense
                  type="number"
                  label="Adjusted salary"
                />
              </div>
            </div>
          </div>
          <div class="row q-col-gutter-sm">
            <div class="col">
              <q-input
                class="q-mt-sm"
                v-model="form.previousDate"
                outlined
                dense
                type="date"
                label="Previous date"
              />
            </div>
            <div class="col">
              <q-input
                class="q-mt-sm"
                v-model="form.effectivityDate"
                outlined
                dense
                type="date"
                label="Effectivity date"
              />
            </div>
          </div>
        </q-card-section>
        <q-separator />
        <q-card-actions align="right" class="editor-actions"
          ><q-btn flat no-caps color="grey-7" label="Cancel" @click="dialog = false" /><q-btn
            color="primary"
            unelevated
            no-caps
            icon="save"
            label="Apply step increment"
            @click="save"
        /></q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="exportPreviewOpen">
      <q-card class="nosi-export column no-wrap">
        <q-card-section class="row items-center justify-between bg-white">
          <div>
            <div class="text-subtitle1 text-weight-bold">Preview NOSI export</div>
            <div class="text-caption text-grey-7">
              {{ exportNotices.length }} notice{{ exportNotices.length === 1 ? '' : 's' }} ready to
              print
            </div>
          </div>
          <div class="row q-gutter-sm">
            <q-btn flat round dense icon="remove" aria-label="Zoom out" @click="zoomOut" />
            <div class="nosi-zoom-readout">{{ Math.round(previewScale * 100) }}%</div>
            <q-btn flat round dense icon="add" aria-label="Zoom in" @click="zoomIn" />
            <q-btn
              flat
              round
              dense
              icon="restart_alt"
              aria-label="Reset zoom"
              @click="previewScale = 0.72"
            />
            <q-btn
              color="primary"
              unelevated
              icon="download"
              label="Download PDF"
              :loading="exportingPdf"
              @click="downloadNoticesPdf"
            />
            <q-btn flat label="Close" @click="exportPreviewOpen = false" />
          </div>
        </q-card-section>

        <q-card-section class="nosi-export-body q-pa-none">
          <main class="nosi-preview-wrap" @wheel="handleWheelZoom">
            <div class="nosi-pages-stack" :style="{ zoom: previewScale }">
              <section
                v-for="notice in exportNotices"
                :key="notice.controlNo"
                class="nosi-preview-page official-page"
              >
                <div class="preview-header">
                  <img :src="tagumLogo" class="preview-seal" />
                  <div class="preview-heading">
                    <div class="small-green">REPUBLIC OF THE PHILIPPINES</div>
                    <div class="small-green">PROVINCE OF DAVAO DEL NORTE</div>
                    <div class="city-title">CITY OF TAGUM</div>
                  </div>
                </div>
                <div class="nosa-office-bar">CITY HUMAN RESOURCE MANAGEMENT OFFICE</div>

                <div class="nosi-body-content">
                  <div class="nosi-budget-box">
                    <div>TAGUM CITY BUDGET OFFICE</div>
                    <div>PASSED &amp; REVIEWED</div>
                    <div class="nosi-budget-signatory">
                      <div class="text-weight-bold text-uppercase">
                        {{ budgetOfficer || 'CITY BUDGET OFFICER' }}
                      </div>
                      <div>City Budget Officer</div>
                    </div>
                  </div>

                  <div class="nosi-document-title">
                    NOTICE OF STEP INCREMENT DUE TO LENGTH OF SERVICE
                  </div>

                  <div class="nosi-date">{{ formatDate(today) }}</div>

                  <div class="nosi-addressee">
                    <div class="text-weight-bold text-uppercase">{{ notice.fullname }}</div>
                    <div>{{ notice.designation }}</div>
                    <div>Tagum City</div>
                  </div>

                  <div class="nosi-salutation">Dear {{ notice.salutation }}:</div>

                  <p class="nosi-paragraph">
                    Pursuant to the Civil Service Commission and Department of Budget and Management
                    Joint Circular No. <span class="nosi-inline-underline">1, S. 2012</span> dated
                    <span class="nosi-inline-underline">September 3, 2012</span>, implementing item
                    (4)(d) of the Senate and House of Representatives Joint Resolution No. 4, s.
                    2009, approved on June 17, 2009, your salary as
                    <span class="nosi-inline-underline">{{ notice.designation || '____' }}</span>
                    is hereby adjusted effective
                    <span class="nosi-inline-underline">{{
                      formatDate(notice.effectivityDate)
                    }}</span
                    >, as follows:
                  </p>

                  <ol class="nosi-increments">
                    <li>
                      <div class="nosi-increment-row">
                        <div class="nosi-increment-text">
                          <div>
                            Actual monthly basic salary as of
                            <span class="nosi-inline-underline">{{
                              formatDate(notice.prevDate)
                            }}</span>
                          </div>
                          <div>
                            (SG-<span class="nosi-inline-underline">{{ notice.grade || '__' }}</span
                            >, Step
                            <span class="nosi-inline-underline">{{ notice.prevStep || '_' }}</span
                            >)
                          </div>
                        </div>
                        <div class="nosi-amount-wrap">
                          <span>P</span>
                          <span class="nosi-amount-line">{{
                            formatMoney(notice.previousSalary)
                          }}</span>
                        </div>
                      </div>
                    </li>
                    <li>
                      <div class="nosi-increment-row">
                        <div class="nosi-increment-text">
                          <div>Add: one (1) Step Increment</div>
                          <div>Due to Length of Service</div>
                        </div>
                        <div class="nosi-amount-wrap">
                          <span>P</span>
                          <span class="nosi-amount-line">{{
                            formatMoney(notice.salaryDifference)
                          }}</span>
                        </div>
                      </div>
                    </li>
                    <li>
                      <div class="nosi-increment-row">
                        <div class="nosi-increment-text">
                          <div>
                            Adjusted monthly basic salary effective
                            <span class="nosi-inline-underline">{{
                              formatDate(notice.effectivityDate)
                            }}</span>
                          </div>
                          <div>
                            (SG-<span class="nosi-inline-underline">{{ notice.grade || '__' }}</span
                            >, Step
                            <span class="nosi-inline-underline">{{ notice.newStep || '_' }}</span
                            >)
                          </div>
                        </div>
                        <div class="nosi-amount-wrap">
                          <span>P</span>
                          <span class="nosi-amount-line">{{
                            formatMoney(notice.adjustedSalary)
                          }}</span>
                        </div>
                      </div>
                    </li>
                  </ol>

                  <p class="nosi-paragraph">
                    This salary adjustment is subject to review and post-audit, and to appropriate
                    re-adjustment and refund if found not in order.
                  </p>

                  <div class="nosi-signature">
                    <div>Very truly yours,</div>
                    <div class="nosi-signatory-block">
                      <div class="text-weight-bold text-uppercase">
                        {{ mayor || 'CITY MAYOR' }}
                      </div>
                      <div>City Mayor</div>
                    </div>
                  </div>

                  <div class="nosi-footer-details">
                    <div>Item No. /Unique Item No.</div>
                    <div>
                      FY
                      <span class="nosi-inline-underline">{{
                        effectivityYear(notice.effectivityDate)
                      }}</span>
                      Personal Services Itemization and/or
                    </div>
                    <div>
                      Plantilla of Personnel<span v-if="notice.itemNo">: {{ notice.itemNo }}</span>
                    </div>
                    <div class="nosi-cf">CF: GSIS</div>
                  </div>
                </div>
              </section>
            </div>
          </main>
        </q-card-section>
      </q-card>
    </q-dialog>

    <q-dialog v-model="exportPreviewOpen">
      <q-card class="nosi-export column no-wrap">
        <q-card-section class="row items-center justify-between bg-white">
          <div>
            <div class="text-subtitle1 text-weight-bold">Preview NOSI export</div>
            <div class="text-caption text-grey-7">
              {{ exportNotices.length }} notice{{ exportNotices.length === 1 ? '' : 's' }} ready to
              print
            </div>
          </div>
          <div class="row q-gutter-sm">
            <q-btn flat round dense icon="remove" aria-label="Zoom out" @click="zoomOut" />
            <div class="nosi-zoom-readout">{{ Math.round(previewScale * 100) }}%</div>
            <q-btn flat round dense icon="add" aria-label="Zoom in" @click="zoomIn" />
            <q-btn
              flat
              round
              dense
              icon="restart_alt"
              aria-label="Reset zoom"
              @click="previewScale = 0.72"
            />
            <q-btn
              color="primary"
              unelevated
              icon="download"
              label="Download PDF"
              :loading="exportingPdf"
              @click="downloadNoticesPdf"
            />
            <q-btn flat label="Close" @click="exportPreviewOpen = false" />
          </div>
        </q-card-section>

        <q-card-section class="nosi-export-body q-pa-none">
          <main class="nosi-preview-wrap" @wheel="handleWheelZoom">
            <div class="nosi-pages-stack" :style="{ zoom: previewScale }">
              <section
                v-for="notice in exportNotices"
                :key="notice.controlNo"
                class="nosi-preview-page official-page"
              >
                <div class="preview-header">
                  <img :src="tagumLogo" class="preview-seal" />
                  <div class="preview-heading">
                    <div class="small-green">REPUBLIC OF THE PHILIPPINES</div>
                    <div class="small-green">PROVINCE OF DAVAO DEL NORTE</div>
                    <div class="city-title">CITY OF TAGUM</div>
                  </div>
                </div>
                <div class="nosa-office-bar">CITY HUMAN RESOURCE MANAGEMENT OFFICE</div>

                <div class="nosi-body-content">
                  <div class="nosi-budget-box">
                    <div>TAGUM CITY BUDGET OFFICE</div>
                    <div>PASSED &amp; REVIEWED</div>
                    <div class="nosi-budget-signatory">
                      <div class="text-weight-bold text-uppercase">
                        {{ budgetOfficer || 'CITY BUDGET OFFICER' }}
                      </div>
                      <div>City Budget Officer</div>
                    </div>
                  </div>

                  <div class="nosi-document-title">
                    NOTICE OF STEP INCREMENT DUE TO LENGTH OF SERVICE
                  </div>

                  <div class="nosi-date">{{ formatDate(today) }}</div>

                  <div class="nosi-addressee">
                    <div class="text-weight-bold text-uppercase">{{ notice.fullname }}</div>
                    <div>{{ notice.designation }}</div>
                    <div>Tagum City</div>
                  </div>

                  <div class="nosi-salutation">Dear {{ notice.salutation }}:</div>

                  <p class="nosi-paragraph">
                    Pursuant to the Civil Service Commission and Department of Budget and Management
                    Joint Circular No. <span class="nosi-inline-underline">1, S. 2012</span> dated
                    <span class="nosi-inline-underline">September 3, 2012</span>, implementing item
                    (4)(d) of the Senate and House of Representatives Joint Resolution No. 4, s.
                    2009, approved on June 17, 2009, your salary as
                    <span class="nosi-inline-underline">{{ notice.designation || '____' }}</span>
                    is hereby adjusted effective
                    <span class="nosi-inline-underline">{{
                      formatDate(notice.effectivityDate)
                    }}</span
                    >, as follows:
                  </p>

                  <ol class="nosi-increments">
                    <li>
                      <div class="nosi-increment-row">
                        <div class="nosi-increment-text">
                          <div>
                            Actual monthly basic salary as of
                            <span class="nosi-inline-underline">{{
                              formatDate(notice.prevDate)
                            }}</span>
                          </div>
                          <div>
                            (SG-<span class="nosi-inline-underline">{{ notice.grade || '__' }}</span
                            >, Step
                            <span class="nosi-inline-underline">{{ notice.prevStep || '_' }}</span
                            >)
                          </div>
                        </div>
                        <div class="nosi-amount-wrap">
                          <span>P</span>
                          <span class="nosi-amount-line">{{
                            formatMoney(notice.previousSalary)
                          }}</span>
                        </div>
                      </div>
                    </li>
                    <li>
                      <div class="nosi-increment-row">
                        <div class="nosi-increment-text">
                          <div>Add: one (1) Step Increment</div>
                          <div>Due to Length of Service</div>
                        </div>
                        <div class="nosi-amount-wrap">
                          <span>P</span>
                          <span class="nosi-amount-line">{{
                            formatMoney(notice.salaryDifference)
                          }}</span>
                        </div>
                      </div>
                    </li>
                    <li>
                      <div class="nosi-increment-row">
                        <div class="nosi-increment-text">
                          <div>
                            Adjusted monthly basic salary effective
                            <span class="nosi-inline-underline">{{
                              formatDate(notice.effectivityDate)
                            }}</span>
                          </div>
                          <div>
                            (SG-<span class="nosi-inline-underline">{{ notice.grade || '__' }}</span
                            >, Step
                            <span class="nosi-inline-underline">{{ notice.newStep || '_' }}</span
                            >)
                          </div>
                        </div>
                        <div class="nosi-amount-wrap">
                          <span>P</span>
                          <span class="nosi-amount-line">{{
                            formatMoney(notice.adjustedSalary)
                          }}</span>
                        </div>
                      </div>
                    </li>
                  </ol>

                  <p class="nosi-paragraph">
                    This salary adjustment is subject to review and post-audit, and to appropriate
                    re-adjustment and refund if found not in order.
                  </p>

                  <div class="nosi-signature">
                    <div>Very truly yours,</div>
                    <div class="nosi-signatory-block">
                      <div class="text-weight-bold text-uppercase">
                        {{ mayor || 'CITY MAYOR' }}
                      </div>
                      <div>City Mayor</div>
                    </div>
                  </div>

                  <div class="nosi-footer-details">
                    <div>Item No. /Unique Item No.</div>
                    <div>
                      FY
                      <span class="nosi-inline-underline">{{
                        effectivityYear(notice.effectivityDate)
                      }}</span>
                      Personal Services Itemization and/or
                    </div>
                    <div>
                      Plantilla of Personnel<span v-if="notice.itemNo">: {{ notice.itemNo }}</span>
                    </div>
                    <div class="nosi-cf">CF: GSIS</div>
                  </div>
                </div>
              </section>
            </div>
          </main>
        </q-card-section>
      </q-card>
    </q-dialog>
  </div>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import PageTitle from '@/components/common/PageTitle.vue'
import noticeService from '@/services/noticeService'
import tagumLogo from '@/assets/tagumlogo.png'
const $q = useQuasar()
const today = new Date().toISOString().slice(0, 10)
const period = ref(today.slice(0, 7))
const asOfDate = ref(today)
// const autoUpdate = ref(false)
const search = ref('')
const office = ref(null)
const allOffices = ref([])
const officeOptions = ref([])
const loading = ref(false)
const loadedRows = ref([])
const rows = computed(() =>
  loadedRows.value.filter((row) => {
    const matchesSearch =
      !search.value || row.name.toLowerCase().includes(search.value.toLowerCase())
    return matchesSearch && (!office.value || row.office === office.value)
  }),
)
const selected = ref([])
const dialog = ref(false)
const active = ref(null)
const drafts = ref(new Map())
const form = ref(blank())
const exportPreviewOpen = ref(false)
const loadingPrintDetails = ref(false)
const previewScale = ref(0.72)
const exportingPdf = ref(false)
const mayor = ref('')
const budgetOfficer = ref('')
const exportNotices = ref([])
const month = computed(() => period.value.slice(5, 7))
const year = computed(() => period.value.slice(0, 4))
const columns = [
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left' },
  { name: 'name', label: 'Full name', field: 'name', align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
  { name: 'office', label: 'Office', field: 'office', align: 'left' },
  {
    name: 'total_deferred_days',
    label: '',
    field: 'total_deferred_days',
    align: 'left',
  },
  { name: 'action', label: '', field: 'action' },
]
function blank() {
  return {
    pmisNo: '',
    name: '',
    heading: '',
    position: '',
    grade: '',
    itemNo: '',
    fromStep: '',
    toStep: '',
    previousSalary: '',
    adjustedSalary: '',
    previousDate: '',
    effectivityDate: today,
  }
}
function normalize(row) {
  return {
    ...row,
    id: row.control_no,
    name: [[row.surname], [row.firstname, row.middlename].filter(Boolean).join(' ')]
      .flat()
      .filter(Boolean)
      .join(', '),
    designation: row.designation || '—',
    office: row.office || '—',
    total_deferred_days: row.total_deferred_days || '0 days',
    status: row.status || 'REGULAR',
  }
}
async function load() {
  loading.value = true
  try {
    const { data } = await noticeService.listNosi({
      filter_date: `${month.value}-${year.value}`,
    })
    const employees = Array.isArray(data) ? data : data.data || []
    let officeLookupFailed = false
    const enriched = []
    for (const employee of employees) {
      let employeeOffice = employee.office?.trim()
      if (!employeeOffice) {
        try {
          const serviceEmployee = await noticeService.getNosiServiceEmployee(employee.control_no)
          employeeOffice = serviceEmployee?.office?.trim()
        } catch (error) {
          console.error('Unable to load employee office:', error)
          officeLookupFailed = true
        }
      }
      enriched.push(normalize({ ...employee, office: employeeOffice }))
    }
    loadedRows.value = enriched
    allOffices.value = [
      ...new Set(enriched.map((row) => row.office).filter((value) => value && value !== '—')),
    ].sort()
    officeOptions.value = allOffices.value
    if (officeLookupFailed) {
      $q.notify({
        type: 'warning',
        message: 'Some offices could not be loaded. Check your service-record viewing access.',
      })
    }
  } catch (e) {
    console.error(e)
    loadedRows.value = []
    allOffices.value = []
    officeOptions.value = []
    $q.notify({ type: 'negative', message: 'Unable to load NOSI employees. Please try again.' })
  } finally {
    loading.value = false
  }
}
function filterOffices(value, update) {
  update(() => {
    officeOptions.value = allOffices.value.filter((item) =>
      item.toLowerCase().includes(value.toLowerCase()),
    )
  })
}
async function open(row) {
  active.value = row
  const draft = drafts.value.get(row.id)
  if (draft) {
    form.value = { ...draft }
    dialog.value = true
    return
  }

  loading.value = true
  try {
    const { data } = await noticeService.getNosiDetails(row.control_no)
    let previousSalary = ''
    try {
      const service = await noticeService.getNosiCurrentService(row.control_no)
      if (
        service &&
        Number(service.grade) === Number(data.salary_grade) &&
        Number(service.step) === Number(data.step)
      ) {
        previousSalary = service.rate_month ?? ''
      }
      if (previousSalary === '') {
        $q.notify({ type: 'warning', message: 'No matching current service salary was found.' })
      }
    } catch (error) {
      console.error('Unable to load current service salary:', error)
      $q.notify({
        type: 'warning',
        message: 'Unable to load previous salary. Check your service-record viewing access.',
      })
    }
    form.value = {
      ...blank(),
      pmisNo: data.control_no || row.control_no,
      name: data.fullname || row.name,
      heading: data.heading || '',
      position: data.position || row.designation,
      grade: data.salary_grade || row.salary_grade || '',
      fromStep: data.step || row.step || '',
      toStep: data.next_step || '',
      previousSalary,
      adjustedSalary: data.next_step_salary ?? '',
      previousDate: row.from_date || '',
      effectivityDate: asOfDate.value,
    }
    dialog.value = true
  } catch (error) {
    console.error('Unable to load NOSI employee details:', error)
    $q.notify({ type: 'negative', message: 'Unable to load employee notice details.' })
  } finally {
    loading.value = false
  }
}
async function save() {
  const controlNo = active.value?.control_no
  const newStep = Number(form.value.toStep)
  if (!controlNo || !Number.isInteger(newStep) || newStep < 1 || newStep > 8) {
    $q.notify({ type: 'warning', message: 'Enter a valid new salary step (1–8).' })
    return
  }
  if (!form.value.previousDate || !form.value.effectivityDate) {
    $q.notify({ type: 'warning', message: 'Previous and effectivity dates are required.' })
    return
  }

  loading.value = true
  try {
    await noticeService.increaseNosiStep(controlNo, {
      new_step: newStep,
      item_no: form.value.itemNo || undefined,
      previous_date: form.value.previousDate,
      effectivity_date: form.value.effectivityDate,
    })
    const next = new Map(drafts.value)
    next.set(active.value.id, { ...form.value })
    drafts.value = next
    if (!selected.value.some((row) => row.id === active.value.id))
      selected.value = [...selected.value, active.value]
    dialog.value = false
    $q.notify({ type: 'positive', message: 'Step increment processed successfully.' })
    await load()
  } catch (error) {
    console.error('Unable to save NOSI step increment:', error)
    $q.notify({
      type: 'negative',
      message: error.response?.data?.message || 'Unable to process the step increment.',
    })
  } finally {
    loading.value = false
  }
}
function prepareAll(enabled = true) {
  if (enabled === false) return
  selected.value = [...rows.value]
  $q.notify({
    type: 'positive',
    message: `${rows.value.length} regular employees prepared for NOSI.`,
  })
}

function parseDateValue(value) {
  const str = String(value ?? '').trim()
  if (!str) return null
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return new Date(`${str.slice(0, 10)}T00:00:00`)
  }
  const slashMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (slashMatch) {
    const [, monthStr, dayStr, yearStr] = slashMatch
    return new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
  }
  const parsed = new Date(str)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatDate(value) {
  const parsed = parseDateValue(value)
  if (!parsed || Number.isNaN(parsed.getTime())) return '______________'
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed)
}

function formatMoney(value) {
  if (value === '' || value === null || value === undefined) return '____________'
  const amount = Number(value)
  return Number.isFinite(amount)
    ? amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '____________'
}

function effectivityYear(value) {
  const parsed = parseDateValue(value)
  return parsed && !Number.isNaN(parsed.getTime()) ? String(parsed.getFullYear()) : '____'
}

function toTitleCase(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

function buildSalutation(employee, draft) {
  if (draft?.heading) return draft.heading
  const sex = String(employee.sex ?? '')
    .trim()
    .toUpperCase()
  const prefix = sex.startsWith('M') ? 'Mr.' : 'Ms.'
  const lastname = toTitleCase(employee.lastname || '')
  return lastname ? `${prefix} ${lastname}` : 'Employee'
}

function mapExportNotice(employee, selectedRow, draft) {
  const controlNo = String(employee.ControlNo || selectedRow?.control_no || '').trim()
  const previousSalary = draft?.previousSalary ?? employee.previous_monthly_salary ?? ''
  const adjustedSalary = draft?.adjustedSalary ?? employee.current_monthly_salary ?? ''
  const hasBoth =
    previousSalary !== '' &&
    previousSalary !== null &&
    previousSalary !== undefined &&
    adjustedSalary !== '' &&
    adjustedSalary !== null &&
    adjustedSalary !== undefined
  const computedDiff = hasBoth ? Number(adjustedSalary) - Number(previousSalary) : ''

  return {
    controlNo,
    fullname: employee.fullname || draft?.name || selectedRow?.name || '',
    designation: employee.designation || draft?.position || selectedRow?.designation || '',
    salutation: buildSalutation(employee, draft),
    grade: employee.grade || draft?.grade || selectedRow?.salary_grade || '',
    prevStep: draft?.fromStep || employee.prev_step || '',
    newStep: draft?.toStep || employee.step || '',
    previousSalary,
    adjustedSalary,
    salaryDifference:
      draft && hasBoth
        ? computedDiff
        : (employee.salary_difference ?? (Number.isFinite(computedDiff) ? computedDiff : '')),
    prevDate: draft?.previousDate || employee.prev_date || '',
    effectivityDate: draft?.effectivityDate || employee.effectivity_date || '',
    itemNo: draft?.itemNo || '',
  }
}

function zoomIn() {
  previewScale.value = Math.min(1.25, Number((previewScale.value + 0.1).toFixed(2)))
}

function zoomOut() {
  previewScale.value = Math.max(0.4, Number((previewScale.value - 0.1).toFixed(2)))
}

function handleWheelZoom(event) {
  if (!event.ctrlKey) return
  event.preventDefault()
  previewScale.value = Math.min(
    1.25,
    Math.max(0.4, Number((previewScale.value - event.deltaY * 0.01).toFixed(2))),
  )
}

async function openExportPreview() {
  if (!selected.value.length) return
  loadingPrintDetails.value = true
  try {
    const controlNos = selected.value.map((row) => row.control_no).filter(Boolean)
    const { data } = await noticeService.getNosiPrintDetails(controlNos)
    mayor.value = data?.mayor || ''
    budgetOfficer.value = data?.budget_officer || ''

    const byControlNo = new Map(
      (data?.employees || []).map((emp) => [String(emp.ControlNo ?? '').trim(), emp]),
    )
    exportNotices.value = selected.value.map((row) => {
      const controlNo = String(row.control_no ?? '').trim()
      const employee = byControlNo.get(controlNo) || {
        ControlNo: controlNo,
        fullname: row.name,
        designation: row.designation,
        sex: row.sex,
        grade: row.salary_grade,
        step: row.new_step || row.step,
      }
      const draft = drafts.value.get(row.id)
      return mapExportNotice(employee, row, draft)
    })
    exportPreviewOpen.value = true
  } catch (error) {
    console.error('Failed to load NOSI print details:', error)
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Unable to load NOSI print details.',
    })
  } finally {
    loadingPrintDetails.value = false
  }
}

async function downloadNoticesPdf() {
  const pages = document.querySelectorAll('.nosi-pages-stack .nosi-preview-page')
  if (!pages.length) return

  exportingPdf.value = true
  try {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

    for (let index = 0; index < pages.length; index += 1) {
      const clone = pages[index].cloneNode(true)
      clone.style.cssText = [
        'width:794px',
        'height:1123px',
        'min-height:1123px',
        'margin:0',
        'padding:35px 40px 22px',
        'zoom:1',
        'box-shadow:none',
        'position:absolute',
        'left:-100000px',
        'top:0',
        'overflow:hidden',
      ].join(';')
      document.body.appendChild(clone)

      try {
        await Promise.all(
          Array.from(clone.querySelectorAll('img')).map((image) =>
            image.complete
              ? Promise.resolve()
              : new Promise((resolve) => {
                  image.onload = resolve
                  image.onerror = resolve
                }),
          ),
        )
        const canvas = await html2canvas(clone, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: 794,
          height: 1123,
          windowWidth: 794,
          windowHeight: 1123,
          logging: false,
        })
        if (index) pdf.addPage('a4', 'portrait')
        pdf.addImage(canvas.toDataURL('image/png', 1), 'PNG', 0, 0, 210, 297, undefined, 'FAST')
      } finally {
        clone.remove()
      }
    }

    pdf.save(`NOSI_Notices_${new Date().toISOString().slice(0, 10)}.pdf`)
  } catch (error) {
    console.error('NOSI PDF export failed:', error)
    $q.notify({ type: 'negative', message: 'Unable to generate the NOSI PDF. Please try again.' })
  } finally {
    exportingPdf.value = false
  }
}
watch(period, load)
load()
</script>

<style scoped>
.nosi-card {
  border-color: rgba(0, 0, 0, 0.1);
}
:deep(.nosi-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
  font-weight: 500;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}
:deep(.nosi-table th.q-table--col-auto-width),
:deep(.nosi-table td.q-table--col-auto-width) {
  width: 40px;
  min-width: 40px;
  padding-right: 8px;
  padding-left: 8px;
}
:deep(.nosi-table .q-table--col-auto-width .q-checkbox) {
  transform: scale(0.8);
}
:deep(.nosi-table .q-checkbox__bg) {
  border: 1px solid #cbd5e1;
  background: #fff;
}
:deep(.nosi-table .q-checkbox__inner--truthy .q-checkbox__bg),
:deep(.nosi-table .q-checkbox__inner--indet .q-checkbox__bg) {
  background: var(--q-primary);
  border-color: var(--q-primary);
}
:deep(.nosi-table tbody tr:hover) {
  background: #f8fafc;
}
.search-field,
.filter-field {
  width: 100%;
}
.search-field :deep(.q-field__control),
.filter-field :deep(.q-field__control) {
  min-height: 40px;
}
.deferred-days-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  color: #946200;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}
</style>
<style scoped>
.editor {
  width: 760px;
  max-width: 94vw;
  border-radius: 18px;
  overflow: hidden;
}
.editor-header {
  padding: 10px 14px;
  background: linear-gradient(135deg, #f3f8ff, #fff 78%);
}
.editor-icon {
  color: #1976d2;
  background: #e3f0ff;
}
.editor-body {
  max-height: 70vh;
  overflow-y: auto;
  padding: 14px 24px;
}
.employee-summary {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border: 1px solid #e6edf5;
  border-radius: 12px;
  background: #f8fafc;
}
.section-title {
  margin-bottom: 12px;
  color: #475569;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}
.editor-actions {
  padding: 14px 24px;
  background: #fbfcfe;
}
.nosi-export {
  width: 1040px;
  max-width: 95vw;
  height: 88vh;
  max-height: 900px;
  overflow: hidden;
}
.nosi-zoom-readout {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 42px;
  color: #64748b;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.nosi-export-body {
  min-height: 0;
  flex: 1;
  overflow: auto;
  background: #edf1f5;
}
.nosi-preview-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 28px;
  padding: 32px;
}
.nosi-pages-stack {
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.nosi-preview-page {
  box-sizing: border-box;
  width: 794px;
  height: 1123px;
  min-height: 1123px;
  padding: 35px 40px 22px;
  background: #fff;
  color: #151515;
  box-shadow: 0 4px 18px rgba(15, 23, 42, 0.18);
  font-family: Arial, sans-serif;
  font-size: 10px;
  line-height: 1.4;
}
.official-page .preview-header {
  position: relative;
  height: 115px;
}
.official-page .preview-seal {
  position: absolute;
  left: 50px;
  top: -5px;
  z-index: 2;
  width: 98px;
  height: 98px;
  object-fit: contain;
  background: #fff;
  box-sizing: border-box;
}
.official-page .preview-heading {
  position: relative;
  z-index: 2;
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
.nosa-office-bar {
  position: relative;
  z-index: 1;
  height: 27px;
  margin-top: -59px;
  padding-left: 160px;
  display: flex;
  align-items: center;
  background: #008000;
  color: #ffffff;
  font-size: 17px;
  font-weight: 900;
  line-height: 1;
}
.nosi-body-content {
  padding: 12px 34px 0;
  font-family: 'Times New Roman', Times, Georgia, serif;
  font-size: 13px;
  line-height: 1.5;
  color: #111;
}
.nosi-budget-box {
  width: 245px;
  min-height: 76px;
  margin: 4px 0 8px auto;
  padding: 4px 8px 6px;
  border: 1px solid #222;
  font-family: Arial, sans-serif;
  font-size: 9.5px;
  line-height: 1.25;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.nosi-budget-signatory {
  margin-top: 16px;
  text-align: center;
  font-size: 10px;
  line-height: 1.2;
}
.nosi-document-title {
  margin: 10px 0 18px;
  font-size: 16px;
  font-weight: 700;
  text-align: center;
  letter-spacing: 0.2px;
}
.nosi-date {
  margin: 10px 44px 12px 0;
  text-align: right;
}
.nosi-addressee {
  margin-bottom: 22px;
  line-height: 1.4;
}
.nosi-salutation {
  margin-bottom: 14px;
}
.nosi-paragraph {
  margin: 0 0 14px;
  text-indent: 36px;
  text-align: justify;
}
.nosi-inline-underline {
  text-decoration: underline;
  text-underline-offset: 2px;
}
.nosi-increments {
  margin: 14px 0 18px;
  padding-left: 48px;
}
.nosi-increments li {
  margin: 14px 0;
  padding-left: 8px;
}
.nosi-increment-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}
.nosi-increment-text {
  flex: 1;
  line-height: 1.5;
}
.nosi-amount-wrap {
  flex: 0 0 150px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  padding-top: 2px;
}
.nosi-amount-line {
  flex: 1;
  border-bottom: 1px solid #222;
  text-align: right;
  padding-bottom: 1px;
  white-space: nowrap;
}
.nosi-signature {
  width: 220px;
  margin: 34px 28px 34px auto;
  text-align: left;
}
.nosi-signatory-block {
  margin-top: 32px;
  line-height: 1.3;
}
.nosi-footer-details {
  margin-top: 24px;
  font-size: 12px;
  line-height: 1.45;
}
.nosi-cf {
  margin-top: 18px;
  font-size: 11px;
}
</style>
