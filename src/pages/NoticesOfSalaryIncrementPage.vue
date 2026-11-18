<template>
  <div class="q-pa-md">
    <div class="row justify-between items-start">
      <PageTitle
        title="Notices of Salary Increment"
        subtitle="Prepare NOSI notices for regular employees"
      />
      <div class="row q-gutter-sm items-center">
        <q-input v-model="period" outlined dense type="month" label="With increment for month" />
        <q-input v-model="asOfDate" outlined dense type="date" label="Date as of" />
        <q-toggle v-model="autoUpdate" dense label="Auto update" @update:model-value="prepareAll" />
        <q-btn
          color="primary"
          icon="update"
          label="Update all notices"
          :loading="loading"
          @click="prepareAll"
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
            @update:model-value="load"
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
            @update:model-value="load"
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
            label="Save notice"
            @click="save"
        /></q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useQuasar } from 'quasar'
import PageTitle from '@/components/common/PageTitle.vue'
import pdsService from '@/services/pdsService'
const $q = useQuasar()
const today = new Date().toISOString().slice(0, 10)
const period = ref(today.slice(0, 7))
const asOfDate = ref(today)
const autoUpdate = ref(false)
const search = ref('')
const office = ref(null)
const allOffices = ref([])
const officeOptions = ref([])
const loading = ref(false)
const rows = ref([])
const selected = ref([])
const dialog = ref(false)
const active = ref(null)
const drafts = ref(new Map())
const form = ref(blank())
const month = computed(() => period.value.slice(5, 7))
const year = computed(() => period.value.slice(0, 4))
const columns = [
  { name: 'control_no', label: 'Control No.', field: 'control_no', align: 'left' },
  { name: 'name', label: 'Full name', field: 'name', align: 'left' },
  { name: 'designation', label: 'Designation', field: 'designation', align: 'left' },
  { name: 'office', label: 'Office', field: 'office', align: 'left' },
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
  const s = row.services || {}
  return {
    ...row,
    name: [[row.surname], [row.firstname, row.middlename].filter(Boolean).join(' ')]
      .flat()
      .filter(Boolean)
      .join(', '),
    designation: s.designation || '—',
    office: s.office || '—',
    status: s.status || '',
  }
}
async function load() {
  loading.value = true
  try {
    const { data } = await pdsService.list({
      per_page: 100,
      search: search.value || undefined,
      office: office.value || undefined,
      increment_month: month.value,
      increment_year: year.value,
    })
    rows.value = (data.data || [])
      .map(normalize)
      .filter((row) => String(row.status).toLowerCase().includes('regular'))
    if (!rows.value.length) rows.value = demoRows()
    allOffices.value = [...new Set(rows.value.map((row) => row.office).filter(Boolean))].sort()
    officeOptions.value = allOffices.value
  } catch (e) {
    console.error(e)
    rows.value = demoRows()
    $q.notify({ type: 'warning', message: 'Showing sample NOSI employees for testing.' })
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
function open(row) {
  active.value = row
  const s = row.services || {}
  form.value = drafts.value.get(row.id) || {
    ...blank(),
    pmisNo: row.control_no || row.pmid || '',
    name: row.name,
    heading: row.heading,
    position: row.designation,
    grade: s.plantilla || s.salary_grade || '',
    fromStep: s.step || '',
    previousSalary: s.salary || s.monthly_salary || '',
    previousDate: s.last_increment_date || '',
    effectivityDate: asOfDate.value,
  }
  dialog.value = true
}
function save() {
  const next = new Map(drafts.value)
  next.set(active.value.id, { ...form.value })
  drafts.value = next
  if (!selected.value.some((row) => row.id === active.value.id))
    selected.value = [...selected.value, active.value]
  dialog.value = false
  $q.notify({ type: 'positive', message: 'NOSI details saved.' })
}
function prepareAll(enabled = true) {
  if (enabled === false) return
  selected.value = [...rows.value]
  $q.notify({
    type: 'positive',
    message: `${rows.value.length} regular employees prepared for NOSI.`,
  })
}
function demoRows() {
  return [
    {
      id: 'nosi-demo-1',
      control_no: 'DEMO-001',
      name: 'DELA CRUZ, MARIA L.',
      heading: 'MS. DELA CRUZ',
      firstname: 'Maria',
      designation: 'Administrative Officer IV',
      office: 'Human Resource Management Office',
      status: 'REGULAR',
      services: { salary_grade: '15', step: '2', monthly_salary: '36119' },
    },
    {
      id: 'nosi-demo-2',
      control_no: 'DEMO-002',
      name: 'SANTOS, JUAN P.',
      firstname: 'Juan',
      designation: 'Supervising Administrative Officer',
      office: 'City Mayor’s Office',
      status: 'REGULAR',
      services: { salary_grade: '22', step: '4', monthly_salary: '61315' },
    },
  ]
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
</style>
