<template>
  <q-dialog
    v-model="dialogOpen"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="employee-profile-modal-card column no-wrap">
      <!-- Modal Header -->
      <q-card-section
        class="employee-profile-modal-header row items-center justify-between no-wrap q-pa-md"
      >
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="employee-profile-modal-avatar">
            <q-icon name="account_box" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              Employee Profile Record
            </div>
            <div v-if="profile" class="text-caption text-green-1">
              {{ profile.Surname ? `${profile.Surname}, ${profile.Firstname || ''}` : '' }}
              {{ profile.ControlNo ? `• Control No: ${profile.ControlNo}` : '' }}
            </div>
          </div>
        </div>
        <q-btn flat round dense icon="close" color="white" v-close-popup />
      </q-card-section>

      <!-- Modal Body Content -->
      <q-card-section class="col scroll q-pa-md relative-position bg-grey-1">
        <q-inner-loading
          :showing="loading"
          color="primary"
          label="Loading Profile Details..."
          style="z-index: 10"
        />

        <div v-if="profile" class="q-gutter-y-md">
          <!-- Top Section: Photo + Personal & Service Details -->
          <div class="row q-col-gutter-md">
            <!-- Left: Photo Placeholder -->
            <div class="col-12 col-md-3 flex justify-center">
              <!-- <q-card flat bordered class="photo-card full-width flex flex-center bg-green-1">
                <div class="text-center q-pa-md">
                  <q-avatar
                    size="100px"
                    font-size="52px"
                    color="green-2"
                    text-color="green-9"
                    icon="person"
                  />
                  <div class="text-caption text-grey-7 q-mt-xs font-mono text-weight-bold">
                    {{ profile.ControlNo || 'NO ID' }}
                  </div>
                </div>

                <q-avatar>
                  <img
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQn5zYYE_rkc6-77RoZHuMI0EeleP-j4VfQPYm14fZiZn3xUPozytx0dUc&s=10"
                    alt="employee profile"
                  />
                </q-avatar>
              </q-card> -->

              <div>
                <q-avatar rounded size="180px">
                  <img
                    v-if="hasPhoto"
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQQn5zYYE_rkc6-77RoZHuMI0EeleP-j4VfQPYm14fZiZn3xUPozytx0dUc&s=10"
                    alt="employee profile"
                  />

                  <div class="flex flex-center q-pa-md bg-green-1">
                    <q-icon name="person" size="180px" color="green-2" text-color="green-9" />
                    <div class="text-caption text-grey-7 q-mt-xs font-mono text-weight-bold">
                      {{ profile.ControlNo || 'NO ID' }}
                    </div>
                  </div>
                </q-avatar>
              </div>
            </div>

            <!-- Right: Personal & Service Fields in 2 Sub-columns -->
            <div class="col-12 col-md-9">
              <div class="row q-col-gutter-md">
                <!-- Col 1: Basic Identity -->
                <div class="col-12 col-md-6 q-gutter-y-xs">
                  <div class="row items-center">
                    <span class="field-label col-4">First Name:</span>
                    <q-input
                      :model-value="profile.Firstname"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Middle Name:</span>
                    <q-input
                      :model-value="profile.Middlename"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Last Name:</span>
                    <q-input
                      :model-value="profile.Surname"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Gender:</span>
                    <q-input
                      :model-value="profile.Sex"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Civil Status:</span>
                    <q-input
                      :model-value="profile.CivilStatus"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Blood Type:</span>
                    <q-input
                      :model-value="profile.BloodType"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Birthdate:</span>
                    <q-input
                      :model-value="formatDate(profile.BirthDate)"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                </div>

                <!-- Col 2: Extended Details & Active Position -->
                <div class="col-12 col-md-6 q-gutter-y-xs">
                  <div class="row items-center">
                    <span class="field-label col-4">Place of Birth:</span>
                    <q-input
                      :model-value="profile.BirthPlace"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Home Address:</span>
                    <q-input
                      :model-value="profile.Address || 'N/A'"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Father's Name:</span>
                    <q-input
                      :model-value="
                        profile.personal_info_additional?.FatherFirstname || profile.FatherName
                      "
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Mother's Name:</span>
                    <q-input
                      :model-value="
                        profile.personal_info_additional?.MotherFirstname || profile.MotherName
                      "
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Position:</span>
                    <q-input
                      :model-value="currentService?.Designation || 'N/A'"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Office:</span>
                    <q-input
                      :model-value="currentService?.Office || 'N/A'"
                      readonly
                      dense
                      outlined
                      class="col-8 bg-white"
                    />
                  </div>
                  <div class="row items-center">
                    <span class="field-label col-4">Status:</span>
                    <div class="col-8 row items-center q-col-gutter-xs">
                      <div class="col-4">
                        <q-input
                          :model-value="currentService?.Status || 'N/A'"
                          readonly
                          dense
                          outlined
                          class="bg-white"
                        />
                      </div>
                      <span class="text-caption text-weight-medium col-2 text-right">Mo:</span>
                      <div class="col-3">
                        <q-input
                          :model-value="currentService?.RateMon || '0.00'"
                          readonly
                          dense
                          outlined
                          class="bg-white"
                        />
                      </div>
                      <span class="text-caption text-weight-medium col-1 text-right">Day:</span>
                      <div class="col-2">
                        <q-input
                          :model-value="currentService?.RateDay || '0.00'"
                          readonly
                          dense
                          outlined
                          class="bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Adjacent Section: Eligibility & Trainings Side-by-Side -->
          <div class="row q-col-gutter-md q-mt-md">
            <!-- Left: Eligibility -->
            <div class="col-12 col-md-6">
              <q-card flat bordered class="bg-white full-height">
                <q-card-section class="q-py-xs bg-grey-2 text-weight-bold text-caption">
                  Eligibility
                </q-card-section>
                <q-separator />
                <q-list dense separator class="scroll" style="max-height: 220px">
                  <q-item v-for="(el, idx) in profile.civil_services || []" :key="idx">
                    <q-item-section class="text-caption text-weight-medium">
                      {{ el.CivilServe }}
                    </q-item-section>
                  </q-item>
                  <q-item v-if="!profile.civil_services?.length">
                    <q-item-section class="text-caption text-grey-6 italic"
                      >No eligibility records</q-item-section
                    >
                  </q-item>
                </q-list>
              </q-card>
            </div>

            <!-- Right: Trainings and Seminars Attended -->
            <div class="col-12 col-md-6">
              <q-card flat bordered class="bg-white full-height">
                <q-card-section class="q-py-xs bg-grey-2 text-weight-bold text-caption">
                  Trainings and Seminars Attended
                </q-card-section>
                <q-separator />
                <q-table
                  flat
                  dense
                  :rows="profile.trainings || []"
                  :columns="trainingColumns"
                  row-key="PMID"
                  hide-pagination
                  :pagination="{ rowsPerPage: 0 }"
                  class="dense-profile-table scroll"
                  style="max-height: 220px"
                  no-data-label="No trainings recorded"
                >
                  <template #body-cell-Dates="cellProps">
                    <q-td :props="cellProps" class="text-caption font-mono">
                      {{ cellProps.row.Dates || formatDate(cellProps.row.DateFrom) }}
                    </q-td>
                  </template>
                </q-table>
              </q-card>
            </div>
          </div>

          <!-- Educational Attainment Table -->
          <q-card flat bordered class="bg-white">
            <q-card-section class="q-py-xs bg-grey-2 text-weight-bold text-caption">
              Educational Attainment
            </q-card-section>
            <q-separator />
            <q-table
              flat
              dense
              :rows="profile.educations || []"
              :columns="educationColumns"
              row-key="PMID"
              hide-pagination
              :pagination="{ rowsPerPage: 0 }"
              no-data-label="No education records found"
            />
          </q-card>

          <!-- Service Records History -->
          <!-- <q-card flat bordered class="bg-white">
            <q-card-section class="q-py-xs bg-grey-2 text-weight-bold text-caption">
              Service Record History
            </q-card-section>
            <q-separator />
            <q-table
              flat
              dense
              :rows="profile.services || []"
              :columns="serviceColumns"
              row-key="PMID"
              hide-pagination
              :pagination="{ rowsPerPage: 0 }"
              no-data-label="No service records"
            />
          </q-card> -->

          <!-- Remarks Section -->
          <q-card flat bordered class="bg-white">
            <q-card-section
              class="q-py-xs bg-grey-2 text-weight-bold text-caption row justify-between items-center"
            >
              <span>Remarks</span>
              <q-btn
                flat
                round
                dense
                size="sm"
                icon="add"
                color="primary"
                @click="showAddRemark = true"
              />
            </q-card-section>
            <q-separator />
            <q-table
              flat
              dense
              :rows="profile.remarks || []"
              :columns="remarksColumns"
              row-key="id"
              hide-pagination
              :pagination="{ rowsPerPage: 0 }"
              no-data-label="No remarks added"
            />
          </q-card>
        </div>
      </q-card-section>

      <!-- Footer Buttons -->
      <q-card-actions align="right" class="q-pa-md bg-white border-top q-gutter-sm">
        <q-btn unelevated color="primary" icon="print" label="Print Record" @click="printRecord" />
        <q-btn outline color="grey-8" label="Close" v-close-popup />
      </q-card-actions>
    </q-card>

    <!-- Add Remark Dialog -->
    <q-dialog v-model="showAddRemark">
      <q-card style="min-width: 380px">
        <q-card-section class="text-subtitle1 text-weight-bold">Add Remark</q-card-section>
        <q-card-section>
          <q-input v-model="newRemarkText" label="Remark" outlined dense type="textarea" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn v-close-popup flat label="Cancel" color="grey-7" />
          <q-btn
            unelevated
            color="primary"
            label="Save"
            :loading="savingRemark"
            @click="handleSaveRemark"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import employeeProfileService from '@/services/employeeProfileService'

const hasPhoto = ref(true)

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  profileId: {
    type: [Number, String],
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

const $q = useQuasar()
const dialogOpen = ref(props.modelValue)
const loading = ref(false)
const profile = ref(null)

const showAddRemark = ref(false)
const newRemarkText = ref('')
const savingRemark = ref(false)

const currentService = computed(() => {
  if (!profile.value?.services?.length) return null
  return profile.value.services[0]
})

const trainingColumns = [
  { name: 'Training', label: 'TRAININGS AND SEMINARS', align: 'left', field: 'Training' },
  { name: 'Dates', label: 'DATE ATTENDED', align: 'left', field: 'Dates' },
]

const remarksColumns = [
  { name: 'remark', label: 'REMARKS', align: 'left', field: 'remark' },
  {
    name: 'date',
    label: 'DATE',
    align: 'right',
    field: 'created_at',
    format: (val) => formatDate(val),
  },
]

const educationColumns = [
  { name: 'Education', label: 'EDUCATION', align: 'left', field: 'Education' },
  { name: 'School', label: 'SCHOOL', align: 'left', field: 'School' },
  { name: 'Degree', label: 'DEGREE', align: 'left', field: 'Degree' },
  { name: 'Graduated', label: 'STATUS', align: 'center', field: 'Graduated' },
]

// const serviceColumns = [
//   { name: 'Designation', label: 'DESIGNATION', align: 'left', field: 'Designation' },
//   { name: 'Office', label: 'OFFICE', align: 'left', field: 'Office' },
//   { name: 'Status', label: 'STATUS', align: 'center', field: 'Status' },
//   {
//     name: 'FromDate',
//     label: 'FROM',
//     align: 'left',
//     field: 'FromDate',
//     format: (v) => formatDate(v),
//   },
//   { name: 'ToDate', label: 'TO', align: 'left', field: 'ToDate', format: (v) => formatDate(v) },
// ]

function formatDate(val) {
  if (!val) return 'N/A'
  return new Date(val).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

async function fetchProfile(id) {
  if (!id) return
  loading.value = true
  try {
    const res = await employeeProfileService.get(id)
    profile.value = res.data?.data || res.data
  } catch (error) {
    console.error('Failed to load profile:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to fetch employee profile',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

async function handleSaveRemark() {
  if (!newRemarkText.value.trim()) return
  savingRemark.value = true
  try {
    await employeeProfileService.addRemark(props.profileId, { remark: newRemarkText.value })
    $q.notify({ type: 'positive', message: 'Remark added', position: 'top' })
    newRemarkText.value = ''
    showAddRemark.value = false
    fetchProfile(props.profileId)
  } catch (err) {
    console.error('Failed to save remark:', err)
  } finally {
    savingRemark.value = false
  }
}

function printRecord() {
  window.print()
}

watch(
  () => props.modelValue,
  (val) => {
    dialogOpen.value = val
    if (val && props.profileId) {
      fetchProfile(props.profileId)
    }
  },
)

watch(dialogOpen, (val) => {
  emit('update:modelValue', val)
})

watch(
  () => props.profileId,
  (newId) => {
    if (dialogOpen.value && newId) {
      fetchProfile(newId)
    }
  },
)
</script>

<style scoped>
.employee-profile-modal-card {
  width: 1050px;
  max-width: 95vw;
  height: 88vh;
  max-height: 900px;
  overflow: hidden;
  background: #f5f7fa;
}

.employee-profile-modal-header {
  background: linear-gradient(135deg, #176b2c, #0e5420);
  flex-shrink: 0;
}

.employee-profile-modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.photo-card {
  height: 180px;
  border-radius: 4px;
}

.field-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #374151;
}

.dense-profile-table :deep(th) {
  font-size: 11px;
  font-weight: 700;
}

.border-top {
  border-top: 1px solid #e5e7eb;
}
</style>
