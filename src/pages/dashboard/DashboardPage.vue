<template>
  <div class="dashboard-page q-pa-lg">
    <!-- Header -->
    <div class="row items-center justify-between q-mb-lg">
      <div>
        <div class="text-h5 text-weight-bold">Dashboard</div>
        <div class="text-grey-6">Employee workforce overview and key HR metrics</div>
      </div>

      <!-- <q-btn outline icon="refresh" label="Refresh" no-caps /> -->
    </div>

    <!-- KPI Cards -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div v-for="item in employeeTypes" :key="item.label" class="col-12 col-sm-6 col-md-4 col-lg">
        <q-card class="kpi-card">
          <q-card-section>
            <div class="row items-center justify-between">
              <div>
                <div class="text-caption text-grey-6">
                  {{ item.label }}
                </div>

                <div class="text-h4 text-weight-bold q-mt-sm">
                  {{ item.value }}
                </div>
              </div>

              <q-avatar :icon="item.icon" size="46px" class="kpi-icon" />
            </div>

            <div class="text-caption text-grey-6 q-mt-md">Active employees</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Workforce Overview -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-lg-8">
        <q-card class="dashboard-card full-height">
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

          <q-card-section>
            <div class="row q-col-gutter-lg">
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
              <div class="col-12 col-md-7">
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
      <div class="col-12 col-lg-4">
        <q-card class="dashboard-card total-card full-height">
          <q-card-section>
            <div class="text-subtitle1">Total Active Employees</div>

            <div class="text-h2 text-weight-bold q-mt-md">565</div>

            <div class="text-grey-6">As of August 10, 2026</div>

            <q-separator class="q-my-lg" />

            <div class="row q-col-gutter-md">
              <div class="col-6">
                <div class="metric-box">
                  <div class="text-caption text-grey-6">Male</div>
                  <div class="text-h6 text-weight-bold">264</div>
                </div>
              </div>

              <div class="col-6">
                <div class="metric-box">
                  <div class="text-caption text-grey-6">Female</div>
                  <div class="text-h6 text-weight-bold">301</div>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Employee Monitoring -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-lg-6">
        <q-card class="dashboard-card">
          <q-card-section>
            <div class="text-h6 text-weight-bold">Approaching Retirement</div>
            <div class="text-caption text-grey-6">
              Employees turning 65 within the next 6 months
            </div>
          </q-card-section>

          <q-table
            flat
            :rows="retirementSoon"
            :columns="retirementColumns"
            row-key="name"
            hide-pagination
          />
        </q-card>
      </div>

      <div class="col-12 col-lg-6">
        <q-card class="dashboard-card">
          <q-card-section>
            <div class="text-h6 text-weight-bold">Employees 65+</div>
            <div class="text-caption text-grey-6">Employees currently aged 65 and above</div>
          </q-card-section>

          <q-table
            flat
            :rows="seniorEmployees"
            :columns="seniorColumns"
            row-key="name"
            hide-pagination
          />
        </q-card>
      </div>
    </div>

    <!-- Contract Monitoring -->
    <div class="row q-col-gutter-md">
      <div class="col-12 col-md-7">
        <q-card class="dashboard-card">
          <q-card-section>
            <div class="row items-center justify-between">
              <div>
                <div class="text-h6 text-weight-bold">Contract Monitoring</div>
                <div class="text-caption text-grey-6">Contract status and upcoming expirations</div>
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
                  <q-icon name="event_busy" size="32px" />

                  <div>
                    <div class="text-caption text-grey-6">Incoming 65</div>
                    <div class="text-h5 text-weight-bold">0</div>
                  </div>
                </div>
              </div>

              <div class="col-12 col-sm-6">
                <div class="contract-summary">
                  <q-icon name="elderly" size="32px" />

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

      <div class="col-12 col-md-5">
        <q-card class="dashboard-card">
          <q-card-section>
            <div class="text-h6 text-weight-bold">Contracts Ending Soon</div>
            <div class="text-caption text-grey-6">Within the next 2 months</div>
          </q-card-section>

          <q-card-section>
            <div class="row q-col-gutter-md">
              <div class="col-6">
                <div class="contract-count">
                  <div class="text-caption text-grey-6">Casual</div>
                  <div class="text-h4 text-weight-bold">0</div>
                </div>
              </div>

              <div class="col-6">
                <div class="contract-count">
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
import { ref } from 'vue'

const totalEmployees = 565

const selectedDate = ref('2026-08-10')
const selectedMonth = ref('August')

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
  { label: 'Permanent', value: 479, icon: 'badge' },
  { label: 'Co-terminous', value: 70, icon: 'handshake' },
  { label: 'Elective', value: 14, icon: 'how_to_reg' },
  { label: 'Casual', value: 1, icon: 'schedule' },
  { label: 'Job Order', value: 1, icon: 'assignment_ind' },
  { label: 'Appointed', value: 0, icon: 'person_add' },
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
  min-height: 100%;
  background: #f5f7fa;
}

.dashboard-card,
.kpi-card {
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.kpi-card {
  height: 100%;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.kpi-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
}

.kpi-icon {
  background: #eef6f0;
  color: #176b2c;
}

.total-card {
  background: linear-gradient(145deg, #176b2c, #0e5420);
  color: white;
  border: none;
}

.metric-box {
  background: rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  padding: 12px;
}

.age-row {
  margin-bottom: 13px;
  font-size: 14px;
}

.chart-placeholder {
  min-height: 330px;
  border: 2px dashed #d5dbe1;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fafbfc;
  text-align: center;
}

.gender-card,
.contract-count,
.contract-summary {
  border-radius: 10px;
  padding: 14px;
}

.gender-card {
  color: white;
}

.gender-card.male {
  background: #2478a5;
}

.gender-card.female {
  background: #c84a3a;
}

.contract-summary {
  background: #f5f7fa;
  display: flex;
  align-items: center;
  gap: 14px;
}

.contract-count {
  background: #f5f7fa;
  border: 1px solid #e6e9ed;
}

.full-height {
  height: 100%;
}
</style>
