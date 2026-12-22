<template>
  <div
    class="pds-viewer-layout row no-wrap items-start relative-position"
    :class="{ 'pds-viewer--dense': dense }"
  >
    <!-- Vertical Tabs Sidebar -->
    <div class="tabs-nav-column col-auto" :style="{ top: stickyTop }">
      <PdsTabsSkeleton v-if="isLoading" />

      <q-tabs
        v-else
        v-model="activeTab"
        vertical
        no-caps
        dense
        active-bg-color="primary"
        active-color="white"
        indicator-color="transparent"
        class="vertical-tab text-grey-8"
        @update:model-value="$emit('tab-change', $event)"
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
      <PdsContentSkeleton v-if="isLoading" />

      <q-tab-panels
        v-else
        v-model="activeTab"
        vertical
        transition-prev="jump-down"
        transition-next="jump-up"
        animated
        class="bg-transparent"
      >
        <!-- PERSONAL INFORMATION PANEL -->
        <q-tab-panel name="personalInfo" class="q-pa-lg">
          <PersonalInformationTab
            :record-id="activeRecordId"
            :personal-info="activePersonalInfo"
            :custom-religion="customReligion"
            @refresh="handleRefresh"
          />
        </q-tab-panel>

        <!-- ADDRESS PANEL -->
        <q-tab-panel name="address" class="q-pa-lg">
          <AddressTab
            :address-info="activePersonalInfo"
            :record-id="activeRecordId"
            @refresh="handleRefresh"
          />
        </q-tab-panel>

        <!-- FAMILY PANEL -->
        <q-tab-panel name="family" class="q-pa-lg">
          <FamilyBackgroundTab
            :family-info="activePersonalInfo"
            :record-id="activeRecordId"
            @refresh="handleRefresh"
          />
        </q-tab-panel>

        <!-- EDUCATION PANEL -->
        <q-tab-panel name="education" class="q-pa-lg">
          <EducationWorkTab :education-work-info="activePersonalInfo" :record-id="activeRecordId" />
        </q-tab-panel>

        <!-- VOLUNTARY & TRAINING PANEL -->
        <q-tab-panel name="voluntary" class="q-pa-lg">
          <VoluntaryTrainingTab :voluntary-info="activePersonalInfo" :record-id="activeRecordId" />
        </q-tab-panel>

        <!-- SKILLS & TALENTS PANEL -->
        <q-tab-panel name="skills" class="q-pa-lg">
          <SkillsTab :skills-info="activePersonalInfo" :record-id="activeRecordId" />
        </q-tab-panel>

        <!-- OTHER INFORMATION PANEL -->
        <q-tab-panel name="otherInformation" class="q-pa-lg">
          <OtherInfoTab :other-info="activePersonalInfo" :record-id="activeRecordId" />
        </q-tab-panel>

        <!-- REFERENCES PANEL -->
        <q-tab-panel name="reference" class="q-pa-lg">
          <ReferenceTab :reference-info="activePersonalInfo" :record-id="activeRecordId" />
        </q-tab-panel>
      </q-tab-panels>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, provide } from 'vue'
import { usePdsStore } from '@/stores/pdsStore'
import { useLookupStore } from '@/stores/lookupStore'
import { usePermissions } from '@/composables/usePermissions'
import { createBasePDS } from '@/models/pds'
import { RELIGION_OPTIONS } from '@/constants/pdsOptions'

import PersonalInformationTab from '@/components/pds/view/PersonalInformationTab.vue'
import AddressTab from '@/components/pds/view/AddressTab.vue'
import FamilyBackgroundTab from '@/components/pds/view/FamilyBackgroundTab.vue'
import EducationWorkTab from '@/components/pds/view/EducationWorkTab.vue'
import VoluntaryTrainingTab from '@/components/pds/view/VoluntaryTrainingTab.vue'
import SkillsTab from '@/components/pds/view/SkillsTab.vue'
import OtherInfoTab from '@/components/pds/view/OtherInfoTab.vue'
import ReferenceTab from '@/components/pds/view/ReferenceTab.vue'
import { PdsTabsSkeleton, PdsContentSkeleton } from '@/components/pds/skeleton'

const props = defineProps({
  /** Full PDS object directly (for modals / pre-loaded data) */
  personalInfo: {
    type: Object,
    default: null,
  },
  /** Record ID to fetch automatically if personalInfo is not provided */
  recordId: {
    type: [String, Number],
    default: null,
  },
  /** Active tab name (supports v-model) */
  modelValue: {
    type: String,
    default: 'personalInfo',
  },
  /** Loading state override; defaults to pdsStore.loading */
  loading: {
    type: Boolean,
    default: null,
  },
  /** Editable permission override; defaults to can('employeesPDS', 'edit') */
  canEdit: {
    type: Boolean,
    default: null,
  },
  /** Sticky top CSS offset for tabs */
  stickyTop: {
    type: String,
    default: '60px',
  },
  /** Dense layout styling */
  dense: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'tab-change', 'refresh'])

const pdsStore = usePdsStore()
const lookupStore = useLookupStore()
const { can } = usePermissions()

// Tab state (supports v-model and standalone use)
const internalTab = ref(props.modelValue)

watch(
  () => props.modelValue,
  (val) => {
    if (val && val !== internalTab.value) {
      internalTab.value = val
    }
  },
)

const activeTab = computed({
  get: () => internalTab.value,
  set: (val) => {
    internalTab.value = val
    emit('update:modelValue', val)
  },
})

// Can Edit resolution & Injection for nested components and inline fields
const isEditable = computed(() => {
  if (props.canEdit !== null) return props.canEdit
  return can('employeesPDS', 'edit')
})
provide('pdsCanEdit', isEditable)

// Active Data resolution
const activeRecordId = computed(() => props.recordId || props.personalInfo?.id || null)

const activePersonalInfo = computed(() => {
  if (props.personalInfo) return props.personalInfo
  return pdsStore.currentPds || createBasePDS()
})

const isLoading = computed(() => {
  if (props.loading !== null) return props.loading
  return pdsStore.loading
})

const customReligion = computed(() => {
  const religion = activePersonalInfo.value?.religion
  if (!religion) return ''
  const standardOptions = RELIGION_OPTIONS.filter((opt) => opt !== 'OTHER RELIGIOUS AFFILIATIONS')
  return standardOptions.includes(religion) ? '' : religion
})

// Auto-fetch if recordId is provided without direct personalInfo
async function loadIfNeeded(id) {
  if (!id || props.personalInfo) return
  try {
    await pdsStore.fetchRecord(id)
    if (pdsStore.currentPds?.personal_addt) {
      await lookupStore.populateAddressFields(pdsStore.currentPds.personal_addt)
    }
  } catch (err) {
    console.error('Failed to load PDS record in PdsViewer:', err)
  }
}

watch(
  () => props.recordId,
  (id) => {
    if (id && !props.personalInfo) {
      loadIfNeeded(id)
    }
  },
  { immediate: true },
)

function handleRefresh() {
  if (activeRecordId.value && !props.personalInfo) {
    loadIfNeeded(activeRecordId.value)
  }
  emit('refresh', activeRecordId.value)
}
</script>

<style scoped>
.tabs-nav-column {
  width: 260px;
  position: sticky;
  top: 60px;
}

.pds-viewer--dense .tabs-nav-column {
  width: 225px;
}

.pds-viewer--dense :deep(.vertical-tab .q-tab__label) {
  font-size: 12.5px;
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

.main-panels-card {
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  min-height: 540px;
}
</style>
