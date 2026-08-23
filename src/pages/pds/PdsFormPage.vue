<template>
  <q-dialog
    v-model="model"
    :persistent="isCreate"
    transition-show="scale"
    transition-hide="scale"
    backdrop-filter="blur(4px)"
  >
    <q-card class="pds-modal-card column no-wrap">
      <!-- Modal Header -->
      <q-card-section
        class="pds-modal-header row items-center justify-between no-wrap q-pa-md border-none"
      >
        <div class="row items-center q-gutter-sm no-wrap">
          <q-avatar size="36px" class="pds-modal-avatar">
            <q-icon :name="isCreate ? 'person_add' : 'badge'" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              {{
                isCreate
                  ? 'Create Personal Data Sheet'
                  : isEdit
                    ? 'Edit Personal Data Sheet'
                    : 'Personal Data Sheet'
              }}
            </div>
            <!-- <div class="text-caption" style="opacity: 0.8; color: white">
              Civil Service Form No. 212
              {{ pdsData.name ? '• ' + pdsData.name : isCreate ? '• New Record' : '' }}
            </div> -->
          </div>
        </div>

        <div class="row items-center q-gutter-sm">
          <!-- Request for Update — Edit only (No Request button for Create) -->
          <!-- <q-btn
            v-if="isEdit"
            unelevated
            color="white"
            text-color="primary"
            icon="send"
            label="Request for Update"
            class="action-btn"
            size="sm"
            @click="handleRequestUpdate"
          /> -->
          <!-- Switch to Edit — View only -->
          <q-btn
            v-if="isView"
            unelevated
            outline
            color="white"
            icon="edit"
            label="Edit PDS"
            class="action-btn"
            size="sm"
            @click="$emit('switch-to-edit')"
          />
          <q-btn flat round dense icon="close" color="white" @click="model = false" />
        </div>
      </q-card-section>

      <!-- Stepper body -->
      <q-card-section class="col q-pa-none stepper-container relative-position">
        <q-inner-loading
          :showing="loading"
          color="primary"
          label="Loading PDS Details..."
          label-class="text-primary text-weight-bold"
          label-style="font-size: 1.1em"
          style="z-index: 999; background: rgba(255, 255, 255, 0.85); backdrop-filter: blur(2px)"
        />
        <q-stepper
          v-model="step"
          ref="stepper"
          color="primary"
          animated
          flat
          header-nav
          class="pds-stepper"
        >
          <!-- Step 1 -->
          <q-step :name="1" title="Personal Info" icon="person" :done="step > 1">
            <StepPersonalInfo
              v-if="pdsData.personalInfo"
              v-model="pdsData.personalInfo"
              :readonly="!isEditable"
            />
          </q-step>

          <!-- Step 2 -->
          <q-step :name="2" title="Family Background" icon="family_restroom" :done="step > 2">
            <StepFamilyBackground
              v-if="pdsData.familyBackground"
              v-model="pdsData.familyBackground"
              :readonly="!isEditable"
            />
          </q-step>

          <!-- Step 3 -->
          <q-step :name="3" title="Education & Work" icon="school" :done="step > 3">
            <StepEducationWork v-model="pdsData" :readonly="!isEditable" />
          </q-step>

          <!-- Step 4 -->
          <q-step :name="4" title="Voluntary & Training" icon="volunteer_activism" :done="step > 4">
            <StepVoluntaryLearning v-model="pdsData" :readonly="!isEditable" />
          </q-step>

          <!-- Step 5 -->
          <q-step :name="5" title="Other Info" icon="more_horiz" :done="step === 5">
            <StepOtherInfo v-model="pdsData" :readonly="!isEditable" />
          </q-step>

          <!-- Navigation -->
          <template #navigation>
            <q-stepper-navigation class="row justify-between items-center no-wrap nav-bar">
              <div>
                <q-btn
                  v-if="step > 1"
                  flat
                  color="grey-8"
                  icon="arrow_back"
                  label="Back"
                  size="md"
                  @click="$refs.stepper.previous()"
                />
              </div>

              <div class="row items-center q-gutter-sm no-wrap">
                <q-btn
                  v-if="step < 5"
                  unelevated
                  color="primary"
                  label="Next"
                  icon-right="arrow_forward"
                  size="md"
                  @click="$refs.stepper.next()"
                />
                <!-- Save button on Step 5 for Create Mode -->
                <q-btn
                  v-if="step === 5 && isCreate"
                  unelevated
                  color="primary"
                  icon="save"
                  label="Save"
                  size="md"
                  @click="handleSave"
                />
                <!-- Request for Update on Step 5 for Edit Mode -->
                <q-btn
                  v-if="step === 5 && isEdit"
                  unelevated
                  color="primary"
                  icon="update"
                  label="Update"
                  size="md"
                  @click="handleRequestUpdate"
                />
              </div>
            </q-stepper-navigation>
          </template>
        </q-stepper>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useQuasar } from 'quasar'
import { createEmptyPdsData } from '@/dummy/pdsData.js'
import pdsService from '@/services/pdsService'

import StepPersonalInfo from '@/components/pds/StepPersonalInfo.vue'
import StepFamilyBackground from '@/components/pds/StepFamilyBackground.vue'
import StepEducationWork from '@/components/pds/StepEducationWork.vue'
import StepVoluntaryLearning from '@/components/pds/StepVoluntaryLearning.vue'
import StepOtherInfo from '@/components/pds/StepOtherInfo.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String,
    default: 'view', // 'view' | 'edit' | 'create'
  },
  recordId: {
    type: [Number, String],
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'switch-to-edit', 'save'])

const $q = useQuasar()
const step = ref(1)
const loading = ref(false)

const isCreate = computed(() => props.mode === 'create')
const isEdit = computed(() => props.mode === 'edit')
const isView = computed(() => props.mode === 'view')
const isEditable = computed(() => isCreate.value || isEdit.value)

const model = ref(props.modelValue)
const pdsData = ref(createEmptyPdsData())

function mapBackendToPdsForm(apiData) {
  const empty = createEmptyPdsData()
  if (!apiData) return empty

  const addt = apiData.personal_addt || {}

  // Format full name
  const firstMiddle = [apiData.firstname, apiData.middlename].filter(Boolean).join(' ')
  const formattedName = [apiData.surname, firstMiddle].filter(Boolean).join(', ')

  return {
    id: apiData.pmid || apiData.id || null,
    controlNo: apiData.control_no || '',
    name: formattedName ? formattedName.toUpperCase() : '',
    position: apiData.experience?.[0]?.position || '',
    department: apiData.experience?.[0]?.company || '',
    status: 'Permanent',
    email: addt.email_add || '',
    contact: addt.mobile_no || '',
    updatedAt: apiData.date_accomplished ? apiData.date_accomplished.split('T')[0] : '',

    // Step 1: Personal Info
    personalInfo: {
      lastname: apiData.surname || '',
      firstname: apiData.firstname || '',
      middlename: apiData.middlename || '',
      nameExtension: '',
      dob: apiData.birthdate ? apiData.birthdate.split('T')[0] : '',
      pob: apiData.birth_place || '',
      sex: apiData.sex || '',
      civilStatus: apiData.civil_status || '',
      genderPreference: addt.gender || '',
      height: apiData.heights || '',
      weight: apiData.weights || '',
      bloodType: apiData.blood_type || '',
      telephoneNumber: apiData.tel_no || '',
      cellphoneNumber: addt.mobile_no || '',
      emailAddress: addt.email_add || '',
      gsisIdNo: apiData.gsis_no || '',
      pagibigIdNo: apiData.pagibig_no || '',
      philhealthIdNo: apiData.phealth_no || '',
      sssNo: apiData.sss_no || '',
      tinNo: apiData.tin_no || '',
      philsysNumber: '',
      agencyEmployeeNo: '',
      citizenship: apiData.citizenship || 'FILIPINO',
      citizenshipType: addt.citizenship_status || 'by birth',
      religiousSector: apiData.religion || '',
      otherReligiousAffiliations: '',

      residentialAddress: {
        region: addt.pregion || '',
        province: addt.rprovince || '',
        cityMunicipality: addt.rcity || '',
        barangay: addt.rbarangay || '',
        subdivision: addt.rsubdivision || '',
        streetPurok: addt.rstreet || '',
        houseBlockLotNo: addt.rhouse || '',
        zipCode: addt.rzip || '',
      },

      sameAsResidential: false,
      permanentAddress: {
        region: addt.pregion || '',
        province: addt.pprovince || '',
        cityMunicipality: addt.pcity || '',
        barangay: addt.pbarangay || '',
        subdivision: addt.psubdivision || '',
        streetPurok: addt.pstreet || '',
        houseBlockLotNo: addt.phouse || '',
        zipCode: addt.pzip || '',
      },
    },

    // Step 2: Family Background
    familyBackground: {
      spouseSurname: apiData.spouse_name || '',
      spouseFirstname: addt.spouse_firstname || '',
      spouseMiddlename: addt.spouse_middlename || '',
      spouseNameExtension: '',
      occupation: apiData.occupation || '',
      employerBusinessName: addt.spouse_employer || '',
      businessAddress: addt.spouse_employer_address || '',
      telephoneNumber: addt.spouse_telephone_no || '',
      fatherSurname: apiData.father_name || addt.father_firstname || '',
      fatherFirstname: addt.father_firstname || '',
      fatherMiddlename: addt.father_middlename || '',
      fatherNameExtension: '',
      motherMaidenSurname: apiData.mother_name || '',
      motherFirstname: addt.mother_firstname || '',
      motherMaidenMiddlename: addt.mother_middlename || '',
      children: (apiData.children || []).map((c, index) => ({
        id: c.pmid || index + 1,
        childName: c.child_name || '',
        dob: c.birthdate || '',
      })),
    },

    // Step 3: Education, Eligibility & Work Experience
    education: (apiData.education || []).map((edu, index) => ({
      id: edu.pmid || index + 1,
      level: edu.education || 'COLLEGE',
      schoolName: edu.school || '',
      degreeCourse: edu.degree || '',
      from: edu.date_attended?.split('-')?.[0] || '',
      to: edu.date_attended?.split('-')?.[1] || '',
      highestLevel: edu.num_units ? `${edu.num_units} units` : '',
      yearGraduated: edu.graduated === 'YES' ? edu.date_attended?.split('-')?.[1] || '' : '',
      honors: edu.honors || '',
    })),

    eligibility: (apiData.civil_service || []).map((cs, index) => ({
      id: cs.pmid || index + 1,
      eligibility: cs.service || '',
      rating: cs.rates || '',
      dateExam: cs.dates || '',
      placeExam: cs.place || '',
      licenseNo: cs.license_no || '',
      dateValidity: cs.license_date || '',
    })),

    workExperience: (apiData.experience || []).map((exp, index) => ({
      id: exp.id || index + 1,
      from: exp.date_from || '',
      to: exp.date_to || '',
      positionTitle: exp.position || '',
      department: exp.company || '',
      monthlySalary: exp.salary || '',
      salaryGrade: exp.grade || 'N/A',
      status: exp.status || '',
      govtService: exp.is_government || 'NO',
    })),

    // Step 4: Voluntary & L&D
    voluntaryWork: (apiData.ngo || []).map((vol, index) => ({
      id: vol.id || index + 1,
      orgName: vol.org_name || '',
      from: vol.date_from || '',
      to: vol.date_to || '',
      hours: vol.no_hours || '',
      position: vol.org_position || '',
    })),

    learningDevelopment: (apiData.trainings || []).map((tr, index) => ({
      id: tr.pmid || index + 1,
      title: tr.training_name || '',
      from: tr.date_from || '',
      to: tr.date_to || '',
      hours: tr.num_hours || '',
      type: tr.type || '',
      conductedBy: tr.conductor || '',
    })),

    // Step 5: Other Information
    skillsHobbies: (apiData.skills_list || []).map((sk, index) => ({
      id: sk.id || index + 1,
      skill: sk.skill_name || '',
    })),

    nonAcademicDistinctions: (apiData.non_academic || []).map((na, index) => ({
      id: na.id || index + 1,
      distinction: na.non_academic_name || '',
    })),

    memberships: (apiData.organization || []).map((org, index) => ({
      id: org.id || index + 1,
      organization: org.org_name || '',
    })),
  }
}

async function loadRecord() {
  if (props.mode === 'create' || !props.recordId) {
    pdsData.value = createEmptyPdsData()
    return
  }

  loading.value = true
  try {
    const response = await pdsService.get(props.recordId)
    const backendData = response.data?.data || response.data
    pdsData.value = mapBackendToPdsForm(backendData)
  } catch (error) {
    console.error('Failed to load PDS record:', error)
    $q.notify({
      type: 'negative',
      message: 'Failed to load PDS details',
      position: 'top',
    })
  } finally {
    loading.value = false
  }
}

watch(
  () => props.modelValue,
  (val) => {
    model.value = val
    if (val) {
      step.value = 1
      loadRecord()
    }
  },
  { immediate: true },
)

watch(
  () => props.recordId,
  () => {
    if (model.value) {
      loadRecord()
    }
  },
)

watch(model, (val) => {
  emit('update:modelValue', val)
})

function handleSave() {
  // Sync name from personal info if available
  const p = pdsData.value.personalInfo
  if (p) {
    const formatted = [p.lastname, [p.firstname, p.middlename].filter(Boolean).join(' ')]
      .filter(Boolean)
      .join(', ')
    if (formatted) {
      pdsData.value.name = formatted.toUpperCase()
    }
  }

  emit('save', JSON.parse(JSON.stringify(pdsData.value)))
  $q.notify({
    type: 'positive',
    icon: 'check_circle',
    message: 'PDS record created successfully!',
    position: 'top',
    timeout: 3000,
  })
  model.value = false
}

function handleRequestUpdate() {
  $q.notify({
    type: 'positive',
    icon: 'send',
    message: 'Update request submitted successfully! HR will review your changes.',
    position: 'top',
    timeout: 3000,
  })
  model.value = false
}
</script>

<style scoped>
.pds-modal-card {
  width: 1050px;
  max-width: 95vw;
  height: 88vh;
  max-height: 900px;
  /* border-radius: 12px; */
  overflow: hidden;
  background: #f5f7fa;
}

.pds-modal-header {
  background: linear-gradient(135deg, #176b2c, #0e5420);
  flex-shrink: 0;
}

.pds-modal-avatar {
  background: rgba(255, 255, 255, 0.15);
  color: white;
}

.action-btn {
  border-radius: 8px;
  font-weight: 600;
}

.stepper-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.pds-stepper {
  background: transparent;
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.q-stepper__header) {
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

:deep(.q-stepper__content) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0;
}

:deep(.q-stepper__step) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.q-stepper__step-content) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.q-stepper__step-inner) {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px;
}

:deep(.q-stepper__nav) {
  margin: 0 !important;
  padding: 16px 24px !important;
}

.nav-bar {
  border-top: 1px solid #e5e7eb;
  background: #ffffff;
  flex-shrink: 0;
  min-height: 64px;
}
</style>
