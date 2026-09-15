<template>
  <div class="pds-view-container q-pa-sm">
    <!-- Top Employee Header Card -->
    <q-card class="employee-header-card q-mb-md" flat bordered>
      <!-- Skeleton Header Loading -->
      <div v-if="loading" class="row items-center justify-between q-pa-md">
        <div class="row items-center q-gutter-md">
          <q-skeleton type="QAvatar" size="58px" animation="wave" />
          <div style="min-width: 280px">
            <q-skeleton type="text" width="220px" height="28px" animation="wave" />
            <div class="row items-center q-gutter-x-md q-mt-xs">
              <q-skeleton type="text" width="110px" animation="wave" />
              <q-skeleton type="text" width="140px" animation="wave" />
              <q-skeleton type="text" width="100px" animation="wave" />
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

      <!-- Loaded Header Display -->
      <div v-else class="row items-center justify-between q-pa-md">
        <div class="row items-center q-gutter-md">
          <q-avatar size="58px" color="green-1" text-color="primary" class="employee-avatar">
            <img v-if="personalInfo.profile_pic" :src="personalInfo.profile_pic" alt="Profile" />
            <q-icon v-else name="person" size="32px" />
          </q-avatar>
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
        <div v-if="loading" class="column q-gutter-y-xs">
          <div
            v-for="i in 8"
            :key="`skel-tab-${i}`"
            class="row items-center q-px-sm q-py-xs skeleton-tab-item no-wrap"
          >
            <q-skeleton type="QAvatar" size="18px" class="q-mr-sm" animation="wave" />
            <q-skeleton type="text" class="col" height="18px" animation="wave" />
          </div>
        </div>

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
          <q-tab name="personalInfo" icon="account_circle" label="Personal Info" />
          <q-tab name="address" icon="home" label="Address" />
          <q-tab name="family" icon="diversity_3" label="Family Background" />
          <q-tab name="education" icon="school" label="Education & Work" />
          <q-tab name="voluntary" icon="volunteer_activism" label="Voluntary & Training" />
          <q-tab name="skills" icon="psychology" label="Skills & Talents" />
          <q-tab name="otherInformation" icon="info" label="Other Information" />
          <q-tab name="reference" icon="assignment_ind" label="References" />
        </q-tabs>
      </div>

      <!-- Tab Content Panels Card -->
      <div class="col q-ml-md main-panels-card">
        <!-- Skeletal Loading Placeholder for Tab Panels -->
        <div v-if="loading" class="q-pa-lg">
          <div class="row items-center q-gutter-sm q-mb-md">
            <q-skeleton type="QAvatar" size="24px" animation="wave" />
            <q-skeleton type="text" width="180px" height="24px" animation="wave" />
          </div>
          <div class="row q-col-gutter-md q-mb-lg">
            <div class="col-12 col-md-4" v-for="n in 6" :key="`skel-field-${n}`">
              <q-skeleton type="text" width="70px" height="14px" class="q-mb-xs" animation="wave" />
              <q-skeleton type="rect" height="28px" animation="wave" />
            </div>
          </div>
          <q-separator class="q-my-md divider-soft" />
          <div class="row items-center q-gutter-sm q-mb-md">
            <q-skeleton type="QAvatar" size="24px" animation="wave" />
            <q-skeleton type="text" width="140px" height="24px" animation="wave" />
          </div>
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-3" v-for="m in 4" :key="`skel-field-sec-${m}`">
              <q-skeleton type="text" width="60px" height="14px" class="q-mb-xs" animation="wave" />
              <q-skeleton type="rect" height="28px" animation="wave" />
            </div>
          </div>
        </div>

        <!-- Loaded Tab Panels -->
        <q-tab-panels
          v-else
          v-model="currentTab"
          vertical
          transition-prev="jump-up"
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
            />
          </q-tab-panel>

          <!-- ADDRESS PANEL -->
          <q-tab-panel name="address" class="q-pa-lg">
            <AddressTab :address-info="personalInfo.personal_addt || {}" />
          </q-tab-panel>

          <!-- FAMILY PANEL -->
          <q-tab-panel name="family" class="q-pa-lg">
            <FamilyBackgroundTab :family-info="personalInfo" />
          </q-tab-panel>

          <!-- EDUCATION PANEL -->
          <q-tab-panel name="education" class="q-pa-lg">
            <EducationWorkTab :education-work-info="personalInfo" />
          </q-tab-panel>

          <!-- VOLUNTARY & TRAINING PANEL -->
          <q-tab-panel name="voluntary" class="q-pa-lg">
            <VoluntaryTrainingTab :voluntary-info="personalInfo" />
          </q-tab-panel>

          <!-- SKILLS & TALENTS PANEL -->
          <q-tab-panel name="skills" class="q-pa-lg">
            <SkillsTab :skills-info="personalInfo" />
          </q-tab-panel>

          <!-- OTHER INFORMATION PANEL -->
          <q-tab-panel name="otherInformation" class="q-pa-lg">
            <OtherInfoTab :other-info="personalInfo" />
          </q-tab-panel>

          <!-- REFERENCES PANEL -->
          <q-tab-panel name="reference" class="q-pa-lg">
            <ReferenceTab :reference-info="personalInfo" />
          </q-tab-panel>
        </q-tab-panels>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePdsStore } from '@/stores/pdsStore'
import { useLookupStore } from '@/stores/lookupStore'
import { createPDS } from '@/models/pds'
import { RELIGION_OPTIONS } from '@/constants/pdsOptions'

import PersonalInformationTab from './tabs/PersonalInformationTab.vue'
import AddressTab from './tabs/AddressTab.vue'
import FamilyBackgroundTab from './tabs/FamilyBackgroundTab.vue'
import EducationWorkTab from './tabs/EducationWorkTab.vue'
import VoluntaryTrainingTab from './tabs/VoluntaryTrainingTab.vue'
import SkillsTab from './tabs/SkillsTab.vue'
import OtherInfoTab from './tabs/OtherInfoTab.vue'
import ReferenceTab from './tabs/ReferenceTab.vue'

const props = defineProps({
  id: {
    type: [String, Number],
    default: null,
  },
})

const route = useRoute()
const router = useRouter()
const pdsStore = usePdsStore()
const lookupStore = useLookupStore()

const currentTab = ref('personalInfo')

const recordId = computed(() => props.id || route.params.id || route.query.id)

const personalInfo = computed(() => pdsStore.currentPds || createPDS())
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
  border: 2px solid #eaf6ed;
}

/* Tabs Sidebar */
.tabs-nav-column {
  width: 240px;
}

.skeleton-tab-item {
  height: 32px;
  border-radius: 4px;
  margin-bottom: 4px;
  padding: 2px 12px 2px 8px;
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
  color: #176b2c;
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
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #176b2c;
}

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
  text-transform: uppercase;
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
