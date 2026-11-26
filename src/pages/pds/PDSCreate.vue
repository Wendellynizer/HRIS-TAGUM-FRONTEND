<template>
  <q-form
    ref="pdsFormRef"
    greedy
    @submit.prevent="handleSubmit"
    class="pds-create-container q-pa-sm"
  >
    <q-btn size="sm" flat class="q-mb-md" icon="arrow_back" @click="router.push('/pds')"
      >Back</q-btn
    >

    <div class="row no-wrap items-start relative-position">
      <!-- Vertical Tabs Sidebar -->
      <div class="tabs-nav-column col-auto">
        <q-tabs
          :model-value="currentTab"
          @update:model-value="onTabChange"
          vertical
          no-caps
          dense
          active-bg-color="primary"
          active-color="white"
          indicator-color="transparent"
          class="vertical-tab text-grey-8"
        >
          <q-tab
            name="personalInfo"
            :icon="0 < maxUnlockedIndex ? 'check_circle' : 'account_circle'"
            label="Personal Information"
            :disable="0 > maxUnlockedIndex"
            :class="{ 'tab-done': 0 < maxUnlockedIndex }"
          />
          <q-tab
            name="address"
            :icon="1 < maxUnlockedIndex ? 'check_circle' : 'home'"
            label="Address Information"
            :disable="1 > maxUnlockedIndex"
            :class="{ 'tab-done': 1 < maxUnlockedIndex }"
          />
          <q-tab
            name="family"
            :icon="2 < maxUnlockedIndex ? 'check_circle' : 'diversity_3'"
            label="Family Background"
            :disable="2 > maxUnlockedIndex"
            :class="{ 'tab-done': 2 < maxUnlockedIndex }"
          />
          <q-tab
            name="education"
            :icon="3 < maxUnlockedIndex ? 'check_circle' : 'school'"
            label="Educational Background"
            :disable="3 > maxUnlockedIndex"
            :class="{ 'tab-done': 3 < maxUnlockedIndex }"
          />
          <q-tab
            name="eligibility"
            :icon="4 < maxUnlockedIndex ? 'check_circle' : 'verified'"
            label="Civil Service Eligibility"
            :disable="4 > maxUnlockedIndex"
            :class="{ 'tab-done': 4 < maxUnlockedIndex }"
          />
          <q-tab
            name="workExperience"
            :icon="5 < maxUnlockedIndex ? 'check_circle' : 'work'"
            label="Work Experience"
            :disable="5 > maxUnlockedIndex"
            :class="{ 'tab-done': 5 < maxUnlockedIndex }"
          />
          <q-tab
            name="voluntary"
            :icon="6 < maxUnlockedIndex ? 'check_circle' : 'volunteer_activism'"
            label="Voluntary and Training"
            :disable="6 > maxUnlockedIndex"
            :class="{ 'tab-done': 6 < maxUnlockedIndex }"
          />
          <q-tab
            name="skills"
            :icon="7 < maxUnlockedIndex ? 'check_circle' : 'info'"
            label="Other Information I"
            :disable="7 > maxUnlockedIndex"
            :class="{ 'tab-done': 7 < maxUnlockedIndex }"
          />
          <q-tab
            name="otherInformation"
            :icon="8 < maxUnlockedIndex ? 'check_circle' : 'info'"
            label="Other Information II"
            :disable="8 > maxUnlockedIndex"
            :class="{ 'tab-done': 8 < maxUnlockedIndex }"
          />
          <q-tab
            name="reference"
            :icon="9 < maxUnlockedIndex ? 'check_circle' : 'assignment_ind'"
            label="References"
            :disable="9 > maxUnlockedIndex"
            :class="{ 'tab-done': 9 < maxUnlockedIndex }"
          />
        </q-tabs>
      </div>

      <!-- Tab Content Panels Card -->
      <div class="col q-ml-md main-panels-card column">
        <q-tab-panels
          v-model="currentTab"
          vertical
          transition-prev="jump-up"
          transition-next="jump-up"
          animated
          class="bg-transparent col"
          keep-alive
        >
          <!-- PERSONAL INFORMATION PANEL -->
          <q-tab-panel name="personalInfo" class="q-pa-lg">
            <CreatePersonalInfoTab ref="personalInfoTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- ADDRESS PANEL -->
          <q-tab-panel name="address" class="q-pa-lg">
            <CreateAddressTab ref="addressTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- FAMILY PANEL -->
          <q-tab-panel name="family" class="q-pa-lg">
            <CreateFamilyBackgroundTab ref="familyTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- EDUCATION PANEL -->
          <q-tab-panel name="education" class="q-pa-lg">
            <CreateEducationTab ref="educationTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- ELIGIBILITY PANEL -->
          <q-tab-panel name="eligibility" class="q-pa-lg">
            <CreateEligibilityTab ref="eligibilityTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- WORK EXPERIENCE PANEL -->
          <q-tab-panel name="workExperience" class="q-pa-lg">
            <CreateWorkExperienceTab ref="workExperienceTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- VOLUNTARY & TRAINING PANEL -->
          <q-tab-panel name="voluntary" class="q-pa-lg">
            <CreateVoluntaryTrainingTab ref="voluntaryTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- SKILLS & TALENTS PANEL -->
          <q-tab-panel name="skills" class="q-pa-lg">
            <CreateSkillsTab ref="skillsTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- OTHER INFORMATION PANEL -->
          <q-tab-panel name="otherInformation" class="q-pa-lg">
            <CreateOtherInfoTab ref="otherInformationTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>

          <!-- REFERENCES PANEL -->
          <q-tab-panel name="reference" class="q-pa-lg">
            <CreateReferenceTab ref="referenceTabRef" v-model="pdsStore.currentPds" />
          </q-tab-panel>
        </q-tab-panels>

        <!-- Sticky Footer -->
        <q-separator />
        <div class="sticky-footer row justify-between q-pa-md bg-white">
          <q-btn
            v-if="!isFirstStep"
            type="button"
            outline
            color="primary"
            label="Back"
            @click="onBack"
          />
          <div v-else></div>

          <q-btn
            v-if="!isLastStep"
            type="button"
            unelevated
            color="primary"
            label="Next"
            @click="onNext"
          />
          <q-btn
            v-else
            type="submit"
            unelevated
            color="primary"
            icon="save"
            label="Submit"
            :loading="pdsStore.saving"
          />
        </div>
      </div>
    </div>
  </q-form>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import { useQuasar } from 'quasar'
import { usePdsStore } from '@/stores/pdsStore'
import { usePermissions } from '@/composables/usePermissions'

import CreatePersonalInfoTab from '@/components/pds/create/CreatePersonalInfoTab.vue'
import CreateAddressTab from '@/components/pds/create/CreateAddressTab.vue'
import CreateFamilyBackgroundTab from '@/components/pds/create/CreateFamilyBackgroundTab.vue'
import CreateEducationTab from '@/components/pds/create/CreateEducationTab.vue'
import CreateEligibilityTab from '@/components/pds/create/CreateEligibilityTab.vue'
import CreateWorkExperienceTab from '@/components/pds/create/CreateWorkExperienceTab.vue'
import CreateVoluntaryTrainingTab from '@/components/pds/create/CreateVoluntaryTrainingTab.vue'
import CreateSkillsTab from '@/components/pds/create/CreateSkillsTab.vue'
import CreateOtherInfoTab from '@/components/pds/create/CreateOtherInfoTab.vue'
import CreateReferenceTab from '@/components/pds/create/CreateReferenceTab.vue'

const router = useRouter()
const $q = useQuasar()
const pdsStore = usePdsStore()

const { can } = usePermissions()

onMounted(() => {
  if (!can('employeesPDS', 'add')) {
    router.push('/pds')
  }
})

const currentTab = ref('personalInfo')
const pdsFormRef = ref(null)

const personalInfoTabRef = ref(null)
const addressTabRef = ref(null)
const familyTabRef = ref(null)
const educationTabRef = ref(null)
const eligibilityTabRef = ref(null)
const workExperienceTabRef = ref(null)
const voluntaryTabRef = ref(null)
const skillsTabRef = ref(null)
const otherInformationTabRef = ref(null)
const referenceTabRef = ref(null)

const tabRefs = {
  personalInfo: personalInfoTabRef,
  address: addressTabRef,
  family: familyTabRef,
  education: educationTabRef,
  eligibility: eligibilityTabRef,
  workExperience: workExperienceTabRef,
  voluntary: voluntaryTabRef,
  skills: skillsTabRef,
  otherInformation: otherInformationTabRef,
  reference: referenceTabRef,
}

const tabOrder = [
  'personalInfo',
  'address',
  'family',
  'education',
  'eligibility',
  'workExperience',
  'voluntary',
  'skills',
  'otherInformation',
  'reference',
]

const maxUnlockedIndex = ref(0)
const isFirstStep = computed(() => currentTab.value === tabOrder[0])
const isLastStep = computed(() => currentTab.value === tabOrder[tabOrder.length - 1])

async function validateCurrentTab() {
  const currentComponent = tabRefs[currentTab.value]?.value
  if (currentComponent && currentComponent.validate) {
    return await currentComponent.validate()
  }
  return await pdsFormRef.value.validate()
}

async function onTabChange(newTab) {
  const newIndex = tabOrder.indexOf(newTab)
  const currentIndex = tabOrder.indexOf(currentTab.value)

  if (newIndex > currentIndex) {
    const success = await validateCurrentTab()

    if (!success) {
      $q.notify({
        type: 'negative',
        message: 'Please fill in all required fields correctly.',
        position: 'top',
      })
      maxUnlockedIndex.value = currentIndex
      return
    }
  }

  currentTab.value = newTab
}

async function onNext() {
  const success = await validateCurrentTab()

  if (!success) {
    $q.notify({
      type: 'negative',
      message: 'Please fill in all required fields correctly.',
      position: 'top',
    })
    const currentIndex = tabOrder.indexOf(currentTab.value)
    maxUnlockedIndex.value = currentIndex
    return
  }

  const currentIndex = tabOrder.indexOf(currentTab.value)
  if (currentIndex >= maxUnlockedIndex.value) {
    maxUnlockedIndex.value = currentIndex + 1
  }
  if (currentIndex < tabOrder.length - 1) {
    currentTab.value = tabOrder[currentIndex + 1]
  }
}

function onBack() {
  const currentIndex = tabOrder.indexOf(currentTab.value)
  if (currentIndex > 0) {
    currentTab.value = tabOrder[currentIndex - 1]
  }
}

async function handleSubmit() {
  const success = await validateCurrentTab()

  if (!success) {
    return
  }

  $q.dialog({
    title: 'Confirm Submission',
    message:
      'Are you sure you want to submit this PDS record? Please double-check that all information is accurate.',
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      const response = await pdsStore.createRecord()
      const newId = response?.data?.data?.id

      $q.notify({
        type: 'positive',
        icon: 'check_circle',
        message: 'PDS record created successfully!',
        position: 'top',
        timeout: 3000,
      })

      isSubmitted.value = true

      if (newId) {
        router.push(`/pds/${newId}`)
      } else {
        router.push('/pds')
      }
    } catch (error) {
      console.error('Failed to create PDS:', error)

      $q.notify({
        type: 'negative',
        message: error?.response?.data?.message || 'Failed to create PDS record',
        position: 'top',
      })
    }
  })
}

const initialSnapshot = ref('')
const isSubmitted = ref(false)
const isDirty = computed(
  () =>
    !isSubmitted.value &&
    initialSnapshot.value !== '' &&
    JSON.stringify(pdsStore.currentPds) !== initialSnapshot.value,
)

function handleBeforeUnload(event) {
  if (!isDirty.value) return
  event.preventDefault()
  event.returnValue = ''
}

onBeforeRouteLeave(() => {
  if (!isDirty.value) return true

  return new Promise((resolve) => {
    $q.dialog({
      title: 'Unsaved Changes',
      message: 'You have unsaved PDS changes. Are you sure you want to leave?',
      cancel: true,
      persistent: true,
    })
      .onOk(() => resolve(true))
      .onCancel(() => resolve(false))
      .onDismiss(() => resolve(false))
  })
})

onMounted(() => {
  pdsStore.resetCurrentPds()
  window.addEventListener('beforeunload', handleBeforeUnload)

  nextTick(() => {
    if (pdsFormRef.value) {
      pdsFormRef.value.resetValidation()
    }
    initialSnapshot.value = JSON.stringify(pdsStore.currentPds)
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
})
</script>

<style scoped>
.pds-create-container {
  max-width: 1440px;
  margin: 0 auto;
}

/* Tabs Sidebar */
.tabs-nav-column {
  width: 240px;
  position: sticky;
  top: 60px;
}

:deep(.vertical-tab) {
  background: transparent;
  border: none;
  padding: 0;
}

:deep(.vertical-tab .q-tab) {
  min-height: 32px;
  border-radius: 4px;
  margin-bottom: 4px;
  padding: 2px 12px 2px 8px;
  transition: all 0.2s ease-in-out;
}

:deep(.vertical-tab .q-tab:hover:not(.q-tab--active)) {
  background: #f8fafc;
  color: var(--q-primary);
}

:deep(.vertical-tab .q-tab__content) {
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
  width: 100%;
}

:deep(.vertical-tab .q-tab__icon) {
  font-size: 20px;
  margin-right: 8px;
}

:deep(.vertical-tab .q-tab.tab-done:not(.q-tab--active) .q-tab__icon),
:deep(.vertical-tab .q-tab.tab-done:not(.q-tab--active) .q-tab__label) {
  color: var(--q-positive);
}

:deep(.vertical-tab .q-tab__label) {
  font-size: 13.5px;
  font-weight: 400;
}

:deep(.vertical-tab .q-tab--active .q-tab__label) {
  font-weight: 500;
}

/* Panels Card */
.main-panels-card {
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  min-height: 540px;
}

.sticky-footer {
  position: sticky;
  bottom: 0;
  z-index: 10;
  border-top: 1px solid #e5e7eb;
}

/* Make inputs size similar to Inline fields */
:deep(.main-panels-card .q-field--dense .q-field__control) {
  min-height: 36px !important;
}

:deep(.main-panels-card .q-field--dense .q-field__marginal) {
  height: 36px;
}

:deep(.main-panels-card .q-field--dense .q-field__native),
:deep(.main-panels-card .q-field--dense .q-field__prefix),
:deep(.main-panels-card .q-field--dense .q-field__suffix) {
  font-size: 13.5px;
}
</style>
