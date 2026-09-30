<template>
  <div class="q-pa-md dashboard-page">
    <!-- Header -->
    <div class="dashboard-header">
      <div>
        <div class="greeting">Hello there, {{ firstname }}</div>
        <div class="greeting-sub">Here's your workforce overview</div>
      </div>

      <div class="header-date">
        <q-icon name="calendar_today" size="18px" class="q-mr-xs" />
        {{ formattedToday }}
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="kpi-grid">
      <div v-for="item in employeeTypes" :key="item.label">
        <KPICard :item="item" />
      </div>
    </div>

    <!-- Workforce Overview (Expands to fill) -->
    <div class="workforce-row">
      <div class="workforce-main">
        <q-card class="card full-height">
          <q-card-section>
            <div class="row items-center justify-between">
              <div>
                <div class="text-h6 text-weight-bold">Workforce Demographics</div>
                <div class="text-caption text-grey-6">Employee distribution by age bracket</div>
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

          <q-card-section class="col" style="flex: 1">
            <div class="row q-col-gutter-lg" style="height: 100%">
              <!-- Demographic Stats -->
              <div class="col-12 col-md-5">
                <div v-for="item in ageBrackets" :key="item.label" class="age-row">
                  <div class="row justify-between">
                    <span>{{ item.label }}</span>
                    <span class="text-weight-bold">{{ item.value }}</span>
                  </div>

                  <q-linear-progress
                    :value="item.value / totalEmployees"
                    rounded
                    size="7px"
                    class="q-mt-xs"
                  />
                </div>

                <q-separator class="q-my-md" />

                <div class="row q-col-gutter-sm">
                  <div class="col-6">
                    <div class="gender-card male">
                      <div class="text-caption">Male</div>
                      <div class="text-h5 text-weight-bold">264</div>
                    </div>
                  </div>

                  <div class="col-6">
                    <div class="gender-card female">
                      <div class="text-caption">Female</div>
                      <div class="text-h5 text-weight-bold">301</div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Chart Placeholder -->
              <div class="col-12 col-md-7" style="display: flex">
                <div class="chart-placeholder">
                  <q-icon name="insert_chart" size="48px" color="grey-5" />

                  <div class="text-h6 text-grey-7 q-mt-sm">Chart here</div>

                  <div class="text-caption text-grey-5">
                    Age and gender distribution visualization
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Total Employees -->
      <div class="workforce-side">
        <q-card class="card total-card full-height">
          <q-card-section class="column full-height">
            <div class="text-subtitle1" style="opacity: 0.85">Total Active Employees</div>

            <div class="total-number q-mt-md">565</div>

            <div style="opacity: 0.65">As of August 10, 2026</div>

            <q-separator style="background: rgba(255, 255, 255, 0.2)" class="q-my-lg" />

            <div class="row q-col-gutter-md">
              <div class="col-6">
                <div class="metric-box">
                  <q-icon name="male" size="22px" class="q-mb-xs" style="opacity: 0.7" />
                  <div class="text-caption" style="opacity: 0.7">Male</div>
                  <div class="text-h5 text-weight-bold">264</div>
                </div>
              </div>

              <div class="col-6">
                <div class="metric-box">
                  <q-icon name="female" size="22px" class="q-mb-xs" style="opacity: 0.7" />
                  <div class="text-caption" style="opacity: 0.7">Female</div>
                  <div class="text-h5 text-weight-bold">301</div>
                </div>
              </div>
            </div>

            <q-space />

            <div class="ratio-bar q-mt-lg">
              <div class="ratio-segment male-segment" :style="{ width: '46.7%' }"></div>
              <div class="ratio-segment female-segment" :style="{ width: '53.3%' }"></div>
            </div>
            <div class="row justify-between q-mt-xs" style="opacity: 0.6">
              <span class="text-caption">46.7% Male</span>
              <span class="text-caption">53.3% Female</span>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Employee Monitoring (Expands to fill) -->
    <div class="monitoring-row">
      <div class="monitoring-half">
        <q-card class="card full-height">
          <q-card-section>
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon warning">
                <q-icon name="hourglass_bottom" size="20px" />
              </q-avatar>
              <div>
                <div class="text-h6 text-weight-bold">Approaching Retirement</div>
                <div class="text-caption text-grey-6">
                  Employees turning 65 within the next 6 months
                </div>
              </div>
            </div>
          </q-card-section>

          <q-table
            flat
            :rows="retirementSoon"
            :columns="retirementColumns"
            row-key="name"
            hide-pagination
            class="monitoring-table"
          />
        </q-card>
      </div>

      <div class="monitoring-half">
        <q-card class="card full-height">
          <q-card-section>
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon danger">
                <q-icon name="elderly" size="20px" />
              </q-avatar>
              <div>
                <div class="text-h6 text-weight-bold">Employees 65+</div>
                <div class="text-caption text-grey-6">Employees currently aged 65 and above</div>
              </div>
            </div>
          </q-card-section>

          <q-table
            flat
            :rows="seniorEmployees"
            :columns="seniorColumns"
            row-key="name"
            hide-pagination
            class="monitoring-table"
          />
        </q-card>
      </div>
    </div>

    <!-- Contract Monitoring -->
    <div class="contract-row">
      <div class="contract-main">
        <q-card class="card full-height">
          <q-card-section>
            <div class="row items-center justify-between">
              <div class="row items-center q-gutter-sm">
                <q-avatar size="36px" class="section-icon primary">
                  <q-icon name="assignment" size="20px" />
                </q-avatar>
                <div>
                  <div class="text-h6 text-weight-bold">Contract Monitoring</div>
                  <div class="text-caption text-grey-6">
                    Contract status and upcoming expirations
                  </div>
                </div>
              </div>

              <q-select
                v-model="selectedMonth"
                :options="months"
                dense
                outlined
                style="min-width: 130px"
              />
            </div>
          </q-card-section>

          <q-card-section>
            <div class="row q-col-gutter-md">
              <div class="col-12 col-sm-6">
                <div class="contract-summary">
                  <q-avatar size="42px" class="contract-icon incoming">
                    <q-icon name="event_busy" size="22px" />
                  </q-avatar>

                  <div>
                    <div class="text-caption text-grey-6">Incoming 65</div>
                    <div class="text-h5 text-weight-bold">0</div>
                  </div>
                </div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="contract-summary">
                  <q-avatar size="42px" class="contract-icon senior">
                    <q-icon name="elderly" size="22px" />
                  </q-avatar>

                  <div>
                    <div class="text-caption text-grey-6">65 and Above</div>
                    <div class="text-h5 text-weight-bold">14</div>
                  </div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <div class="contract-side">
        <q-card class="card full-height">
          <q-card-section>
            <div class="row items-center q-gutter-sm">
              <q-avatar size="36px" class="section-icon accent">
                <q-icon name="timer" size="20px" />
              </q-avatar>
              <div>
                <div class="text-h6 text-weight-bold">Contracts Ending Soon</div>
                <div class="text-caption text-grey-6">Within the next 2 months</div>
              </div>
            </div>
          </q-card-section>

          <q-card-section>
            <div class="row q-col-gutter-md">
              <div class="col-6">
                <div class="contract-count">
                  <q-icon name="schedule" size="24px" color="warning" class="q-mb-sm" />
                  <div class="text-caption text-grey-6">Casual</div>
                  <div class="text-h4 text-weight-bold">0</div>
                </div>
              </div>

              <div class="col-6">
                <div class="contract-count">
                  <q-icon name="assignment_ind" size="24px" color="info" class="q-mb-sm" />
                  <div class="text-caption text-grey-6">JO Program</div>
                  <div class="text-h4 text-weight-bold">0</div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import KPICard from '@/components/dashboard/KPICard.vue'
import { useUserStore } from '@/stores/userStore.js'

const userStore = useUserStore()
const { firstname } = storeToRefs(userStore)

const totalEmployees = 565

const selectedDate = ref('2026-08-10')
const selectedMonth = ref('August')

const formattedToday = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

// const periods = ['2026', '2025', '2024']
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const employeeTypes = [
  { label: 'Elective', value: 14, icon: 'how_to_reg' },
  { label: 'Appointed', value: 0, icon: 'person_add' },
  { label: 'Co-terminous', value: 70, icon: 'handshake' },
  { label: 'Permanent', value: 479, icon: 'badge' },
  { label: 'Casual', value: 1, icon: 'schedule' },
  { label: 'Job Order', value: 1, icon: 'assignment_ind' },
  { label: 'Honorarium', value: 1, icon: 'assignment_ind' },
]

const ageBrackets = [
  { label: '18 - Below', value: 0 },
  { label: '18 - 30', value: 52 },
  { label: '31 - 40', value: 141 },
  { label: '41 - 50', value: 169 },
  { label: '51 - 60', value: 159 },
  { label: '61 - 64', value: 26 },
  { label: '65 - 68', value: 14 },
  { label: '69+', value: 4 },
]

const retirementSoon = [
  {
    name: 'GANTUANGCO, MA. SU...',
    birthdate: '11/3/1961',
    status: 'REGULAR',
  },
  {
    name: 'PERON, WILSON BOTER',
    birthdate: '12/13/1961',
    status: 'REGULAR',
  },
]

const retirementColumns = [
  {
    name: 'name',
    label: 'Employee Name',
    field: 'name',
    // align: 'left' as const,
  },
  {
    name: 'birthdate',
    label: 'Birthdate',
    field: 'birthdate',
    // align: 'left' as const,
  },
  {
    name: 'status',
    label: 'Status',
    field: 'status',
    // align: 'left' as const,
  },
]

const seniorEmployees = [
  { name: 'DE GUZM...', age: 73 },
  { name: 'TULEN, MI...', age: 72 },
  { name: 'CARIAGA,...', age: 70 },
  { name: 'UY, REY T...', age: 70 },
  { name: 'DEL ROSA...', age: 68 },
  { name: 'PETALLAN...', age: 68 },
  { name: 'BOLIPATA,...', age: 67 },
]

const seniorColumns = [
  {
    name: 'name',
    label: 'Employee',
    field: 'name',
    // align: 'left' as const,
  },
  {
    name: 'age',
    label: 'Age',
    field: 'age',
    // align: 'right' as const,
  },
]
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 100px);
  gap: 20px;
}

/* Header */
.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.greeting {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2933;
}

.greeting-sub {
  font-size: 0.875rem;
  color: #7b8794;
  margin-top: 2px;
}

.header-date {
  display: flex;
  align-items: center;
  color: #7b8794;
  font-size: 0.875rem;
  background: #fff;
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 14px;
}

@media (max-width: 1400px) {
  .kpi-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 960px) {
  .kpi-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 600px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Workforce Row */
.workforce-row {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 20px;
  flex: 1;
  min-height: 380px;
}

.workforce-main {
  min-width: 0;
}

.workforce-main .q-card {
  display: flex;
  flex-direction: column;
}

.workforce-side {
  min-width: 0;
}

@media (max-width: 1200px) {
  .workforce-row {
    grid-template-columns: 1fr;
  }
}

/* Total Card */
.total-card {
  background: linear-gradient(145deg, #1a7d33, #0e5420);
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

.total-number {
  font-size: 3rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -1px;
}

.metric-box {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  padding: 14px;
  text-align: center;
  backdrop-filter: blur(4px);
}

.ratio-bar {
  display: flex;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.1);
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

/* Age brackets */
.age-row {
  margin-bottom: 13px;
  font-size: 14px;
}

/* Chart placeholder */
.chart-placeholder {
  flex: 1;
  min-height: 280px;
  border: 2px dashed #d5dbe1;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fafbfc;
  text-align: center;
}

/* Gender cards */
.gender-card {
  border-radius: 10px;
  padding: 14px;
  color: white;
}

.gender-card.male {
  background: #2478a5;
}

.gender-card.female {
  background: #c84a3a;
}

/* Monitoring Row */
.monitoring-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  min-height: 240px;
}

.monitoring-half {
  min-width: 0;
}

.monitoring-table {
  flex: 1;
}

@media (max-width: 960px) {
  .monitoring-row {
    grid-template-columns: 1fr;
  }
}

/* Section icons */
.section-icon {
  font-size: 0;
}

.section-icon.warning {
  background: #fff3e0;
  color: #e65100;
}

.section-icon.danger {
  background: #fce4ec;
  color: #c62828;
}

.section-icon.primary {
  background: #eaf6ed;
  color: #176b2c;
}

.section-icon.accent {
  background: #e3f2fd;
  color: #1565c0;
}

/* Contract Row */
.contract-row {
  display: grid;
  grid-template-columns: 1fr 420px;
  gap: 20px;
}

.contract-main {
  min-width: 0;
}

.contract-side {
  min-width: 0;
}

@media (max-width: 1200px) {
  .contract-row {
    grid-template-columns: 1fr;
  }
}

.contract-summary {
  border-radius: 10px;
  padding: 16px;
  background: #f8f9fb;
  display: flex;
  align-items: center;
  gap: 14px;
  border: 1px solid #eef0f2;
}

.contract-icon {
  font-size: 0;
}

.contract-icon.incoming {
  background: #fff3e0;
  color: #e65100;
}

.contract-icon.senior {
  background: #fce4ec;
  color: #c62828;
}

.contract-count {
  border-radius: 10px;
  padding: 16px;
  background: #f8f9fb;
  border: 1px solid #eef0f2;
  text-align: center;
}

.full-height {
  height: 100%;
}
</style>
