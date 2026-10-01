<template>
  <div class="pds-view-container q-pa-sm">
    <!-- Top Employee Header Card -->
    <q-card class="employee-header-card q-mb-md" flat bordered>
      <!-- Skeleton Header Loading -->
      <div v-if="loading" class="q-pa-md">
        <PdsHeaderSkeleton />
      </div>

      <!-- Loaded Header Display -->
      <div v-else class="row items-center justify-between q-pa-md">
        <div class="row items-center q-gutter-md">
          <div
            class="avatar-wrapper relative-position cursor-pointer"
            @mouseover="hoverAvatar = true"
            @mouseleave="hoverAvatar = false"
            @click="triggerFileInput"
          >
            <q-avatar size="58px" color="grey-2" text-color="primary" class="employee-avatar">
              <img v-if="personalInfo.profile_pic" :src="personalInfo.profile_pic" alt="Profile" />
              <q-icon v-else name="person" size="32px" />
            </q-avatar>

            <q-btn
              :class="[
                'absolute-bottom-right edit-avatar-btn',
                { 'show-edit-btn': hoverAvatar || uploadingAvatar },
              ]"
              round
              dense
              icon="edit"
              color="primary"
              size="8px"
              :loading="uploadingAvatar"
              @click.stop="triggerFileInput"
            />
            <input
              type="file"
              ref="fileInput"
              class="hidden"
              accept="image/*"
              @change="onFileSelected"
            />
          </div>

          <div>
            <div class="row items-center q-gutter-xs">
              <span class="text-h6 text-weight-bolder text-dark">
                {{ formattedName }}
              </span>
            </div>
            <div class="row items-center q-gutter-x-md text-caption text-grey-7 q-mt-xs">
              <div class="row items-center q-gutter-xs">
                <q-icon name="badge" size="15px" color="primary" />
                <span>
                  Control No:
                  <strong class="text-dark font-mono">{{ personalInfo.control_no || '-' }}</strong>
                </span>
              </div>
              <div class="row items-center q-gutter-xs">
                <q-icon name="mail" size="15px" color="grey-6" />
                <span>{{ personalInfo.personal_addt?.email_add || '-' }}</span>
              </div>
              <div class="row items-center q-gutter-xs">
                <q-icon name="phone" size="15px" color="grey-6" />
                <span>{{ personalInfo.personal_addt?.mobile_no || '-' }}</span>
              </div>
            </div>
            <div class="row items-center q-gutter-x-md text-caption text-grey-7 q-mt-xs">
              <div class="row items-center q-gutter-xs">
                <q-icon name="work" size="15px" color="primary" />
                <span>
                  Designation:
                  <strong class="text-dark font-mono">{{ personalInfo.latest_service?.designation || personalInfo.services?.designation || '-' }}</strong>
                </span>
              </div>
              <div class="row items-center q-gutter-xs">
                <q-icon name="business" size="15px" color="grey-6" />
                <span>{{ personalInfo.latest_service?.office || personalInfo.services?.office || '-' }}</span>
              </div>
              <div class="row items-center q-gutter-xs">
                <q-icon name="info" size="15px" color="grey-6" />
                <span>{{ personalInfo.latest_service?.status || personalInfo.services?.status || '-' }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="row items-center q-gutter-sm">
          <q-btn
            outline
            color="grey-8"
            icon="arrow_back"
            label="Back to List"
            no-caps
            dense
            class="q-px-sm"
            :disable="loading"
            @click="goBack"
          />
          <q-btn
            outline
            color="grey-8"
            icon="print"
            label="Print"
            no-caps
            dense
            class="q-px-sm"
            :disable="loading"
          />
        </div>
      </div>
    </q-card>

    <!-- Main Navigation & Content Layout -->
    <div class="row no-wrap items-start relative-position">
      <!-- Vertical Tabs Sidebar -->
      <div class="tabs-nav-column col-auto">
        <!-- Skeleton Tab Buttons Loading -->
        <PdsTabsSkeleton v-if="loading" />

        <!-- Loaded Tab Buttons -->
        <q-tabs
          v-else
          v-model="currentTab"
          vertical
          no-caps
          dense
          active-bg-color="primary"
          active-color="white"
          indicator-color="transparent"
          class="vertical-tab text-grey-8"
        >
          <q-tab name="personalInfo" icon="account_circle" label="Personal Information" />
          <q-tab name="address" icon="home" label="Address Information" />
          <q-tab name="family" icon="diversity_3" label="Family Background" />
          <q-tab name="education" icon="school" label="Education, Eligibility, and Work" />
          <q-tab name="voluntary" icon="volunteer_activism" label="Voluntary and Training" />
          <q-tab name="skills" icon="info" label="Other Information I" />
          <q-tab name="otherInformation" icon="info" label="Other Information II" />
          <q-tab name="reference" icon="assignment_ind" label="References" />
        </q-tabs>
      </div>

      <!-- Tab Content Panels Card -->
      <div class="col q-ml-md main-panels-card">
        <!-- Skeletal Loading Placeholder for Tab Panels -->
        <PdsContentSkeleton v-if="loading" />

        <!-- Loaded Tab Panels -->
        <q-tab-panels
          v-else
          v-model="currentTab"
          vertical
          transition-prev="jump-down"
          transition-next="jump-up"
          animated
          class="bg-transparent"
        >
          <!-- PERSONAL INFORMATION PANEL -->
          <q-tab-panel name="personalInfo" class="q-pa-lg">
            <PersonalInformationTab
              :record-id="recordId"
              :personal-info="personalInfo"
              :custom-religion="customReligion"
              @refresh="loadPdsRecord(recordId)"
            />
          </q-tab-panel>

          <!-- ADDRESS PANEL -->
          <q-tab-panel name="address" class="q-pa-lg">
            <AddressTab
              :address-info="personalInfo"
              :record-id="recordId"
              @refresh="loadPdsRecord(recordId)"
            />
          </q-tab-panel>

          <!-- FAMILY PANEL -->
          <q-tab-panel name="family" class="q-pa-lg">
            <FamilyBackgroundTab
              :family-info="personalInfo"
              :record-id="recordId"
              @refresh="loadPdsRecord(recordId)"
            />
          </q-tab-panel>

          <!-- EDUCATION PANEL -->
          <q-tab-panel name="education" class="q-pa-lg">
            <EducationWorkTab :education-work-info="personalInfo" :record-id="recordId" />
          </q-tab-panel>

          <!-- VOLUNTARY & TRAINING PANEL -->
          <q-tab-panel name="voluntary" class="q-pa-lg">
            <VoluntaryTrainingTab :voluntary-info="personalInfo" :record-id="recordId" />
          </q-tab-panel>

          <!-- SKILLS & TALENTS PANEL -->
          <q-tab-panel name="skills" class="q-pa-lg">
            <SkillsTab :skills-info="personalInfo" :record-id="recordId" />
          </q-tab-panel>

          <!-- OTHER INFORMATION PANEL -->
          <q-tab-panel name="otherInformation" class="q-pa-lg">
            <OtherInfoTab :other-info="personalInfo" :record-id="recordId" />
          </q-tab-panel>

          <!-- REFERENCES PANEL -->
          <q-tab-panel name="reference" class="q-pa-lg">
            <ReferenceTab :reference-info="personalInfo" :record-id="recordId" />
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { usePdsStore } from '@/stores/pdsStore'
import { useLookupStore } from '@/stores/lookupStore'
import { createBasePDS } from '@/models/pds'
import { RELIGION_OPTIONS } from '@/constants/pdsOptions'
import pdsService from '@/services/pdsService'

import PersonalInformationTab from '@/components/pds/view/PersonalInformationTab.vue'
import AddressTab from '@/components/pds/view/AddressTab.vue'
import FamilyBackgroundTab from '@/components/pds/view/FamilyBackgroundTab.vue'
import EducationWorkTab from '@/components/pds/view/EducationWorkTab.vue'
import VoluntaryTrainingTab from '@/components/pds/view/VoluntaryTrainingTab.vue'
import SkillsTab from '@/components/pds/view/SkillsTab.vue'
import OtherInfoTab from '@/components/pds/view/OtherInfoTab.vue'
import ReferenceTab from '@/components/pds/view/ReferenceTab.vue'
import { PdsHeaderSkeleton, PdsTabsSkeleton, PdsContentSkeleton } from '@/components/pds/skeleton'

const props = defineProps({
  id: {
    type: [String, Number],
    default: null,
  },
})

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const pdsStore = usePdsStore()
const lookupStore = useLookupStore()

const currentTab = ref('personalInfo')
const hoverAvatar = ref(false)
const uploadingAvatar = ref(false)
const fileInput = ref(null)

const recordId = computed(() => props.id || route.params.id || route.query.id)

const personalInfo = computed(() => pdsStore.currentPds || createBasePDS())
const loading = computed(() => pdsStore.loading)

const formattedName = computed(() => {
  const p = personalInfo.value
  if (!p) return '-'
  const firstMiddle = [p.firstname, p.middlename].filter(Boolean).join(' ')
  const full = [p.surname, firstMiddle].filter(Boolean).join(', ')
  return full || '-'
})

const customReligion = computed(() => {
  const religion = personalInfo.value?.religion
  if (!religion) return ''
  const standardOptions = RELIGION_OPTIONS.filter((opt) => opt !== 'OTHER RELIGIOUS AFFILIATIONS')
  return standardOptions.includes(religion) ? '' : religion
})

async function loadPdsRecord(id) {
  if (!id) return
  try {
    await pdsStore.fetchRecord(id)
    if (pdsStore.currentPds?.personal_addt) {
      await lookupStore.populateAddressFields(pdsStore.currentPds.personal_addt)
    }
  } catch (error) {
    console.error('Failed to load PDS in PDSView:', error)
  }
}

watch(
  () => recordId.value,
  (newId) => {
    if (newId) {
      loadPdsRecord(newId)
    }
  },
  { immediate: true },
)

function triggerFileInput() {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

async function onFileSelected(event) {
  const file = event.target.files?.[0]
  if (!file) return

  // reset input so the same file can be selected again if needed
  event.target.value = ''

  if (!recordId.value) return

  uploadingAvatar.value = true
  try {
    const formData = new FormData()
    formData.append('profile_pic', file)

    const response = await pdsService.uploadPhoto(recordId.value, formData)

    // Update local profile picture URL
    if (personalInfo.value) {
      personalInfo.value.profile_pic = response.data?.profile_pic || URL.createObjectURL(file)
    }

    $q.notify({
      type: 'positive',
      message: 'Profile picture updated successfully',
      position: 'top',
      timeout: 1500,
    })
  } catch (error) {
    console.error('Failed to upload profile picture:', error)
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Failed to upload profile picture',
      position: 'top',
    })
  } finally {
    uploadingAvatar.value = false
  }
}

function goBack() {
  router.push('/pds')
}
</script>

<style scoped>
.pds-view-container {
  max-width: 1440px;
  margin: 0 auto;
}

/* Header Card */
.employee-header-card {
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.employee-avatar {
  border: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.edit-avatar-btn {
  opacity: 0;
  transform: scale(0.7) translate(10%, 10%);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
  pointer-events: none;
}

.edit-avatar-btn.show-edit-btn {
  opacity: 1;
  transform: scale(1) translate(10%, 10%);
  pointer-events: auto;
}

/* Tabs Sidebar */
.tabs-nav-column {
  width: 240px;
  position: sticky;
  top: 60px;
  /* padding-top: 16px;  */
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

/* Section Headings */
.divider-soft {
  background-color: #e5e7eb;
}

/* Plain Text Data Fields (No Box / No Background) */
.data-field {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  min-height: auto;
  display: flex;
  flex-direction: column;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.5px;
  color: #64748b;
  margin-bottom: 3px;
}

.field-value {
  font-size: 14.5px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}
</style>
