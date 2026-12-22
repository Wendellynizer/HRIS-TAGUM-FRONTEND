<template>
  <div
    class="pds-view-container q-pa-sm"
    :class="{ 'pds-view-container--with-docs': showDocsPane }"
  >
    <div class="pds-workspace-layout row no-wrap items-start">
      <div class="pds-main-column col">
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
            class="avatar-wrapper relative-position"
            :class="{ 'cursor-pointer': canEdit }"
            @mouseover="hoverAvatar = true"
            @mouseleave="hoverAvatar = false"
            @click="canEdit && triggerFileInput()"
          >
            <q-avatar size="58px" color="grey-2" text-color="primary" class="employee-avatar">
              <img v-if="personalInfo.profile_pic" :src="personalInfo.profile_pic" alt="Profile" />
              <q-icon v-else name="person" size="32px" />
            </q-avatar>

            <q-btn
              v-if="canEdit"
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
          </div>
        </div>

        <div class="row items-center q-gutter-sm">
          <q-btn
            :outline="!showDocsPane"
            :unelevated="showDocsPane"
            :color="showDocsPane ? 'primary' : 'grey-8'"
            :icon="showDocsPane ? 'chevron_right' : 'folder_open'"
            :label="docsToggleLabel"
            no-caps
            dense
            class="q-px-sm"
            :disable="loading || !documentControlNo"
            @click="toggleDocsPane"
          >
            <q-tooltip>
              {{
                showDocsPane
                  ? 'Hide supporting documents panel'
                  : 'View supporting documents & browse folders'
              }}
            </q-tooltip>
          </q-btn>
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
            v-if="can('employeesPDS', 'print')"
            outline
            color="grey-8"
            icon="print"
            label="Print"
            no-caps
            dense
            class="q-px-sm"
            :disable="loading"
            @click="printPDS"
          />
        </div>
      </div>
    </q-card>

        <!-- Main Navigation & Content Layout -->
        <PdsViewer
          v-model="currentTab"
          :record-id="recordId"
          :personal-info="personalInfo"
          :loading="loading"
          :can-edit="canEdit"
          :dense="showDocsPane"
          @refresh="loadPdsRecord(recordId)"
        />
      </div>

      <!-- Side-by-Side Supporting Documents Pane -->
      <aside v-if="documentControlNo" v-show="showDocsPane" class="pds-docs-aside column no-wrap">
        <EmployeeSupportingDocsPane
          ref="supportingDocsPaneRef"
          :control-no="documentControlNo"
          default-category-key="pds"
          class="col"
          @close="showDocsPane = false"
          @counts-updated="onSupportingDocCountsUpdated"
        />
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { usePdsStore } from '@/stores/pdsStore'
import { useLookupStore } from '@/stores/lookupStore'
import { createBasePDS } from '@/models/pds'
import pdsService from '@/services/pdsService'

import PdsViewer from '@/components/pds/PdsViewer.vue'
import { PdsHeaderSkeleton } from '@/components/pds/skeleton'
import EmployeeSupportingDocsPane from '@/components/employee/EmployeeSupportingDocsPane.vue'
import { usePermissions } from '@/composables/usePermissions'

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

const { can } = usePermissions()

const currentTab = ref('personalInfo')
const hoverAvatar = ref(false)
const uploadingAvatar = ref(false)
const fileInput = ref(null)
const showDocsPane = ref(false)
const pdsDocsCount = ref(null)
const supportingDocsPaneRef = ref(null)

const canEdit = computed(() => can('employeesPDS', 'edit'))

provide('pdsCanEdit', canEdit)

const recordId = computed(() => props.id || route.params.id || route.query.id)

const personalInfo = computed(() => pdsStore.currentPds || createBasePDS())
const loading = computed(() => pdsStore.loading)
const documentControlNo = computed(() => String(personalInfo.value?.control_no ?? '').trim())

const docsToggleLabel = computed(() => {
  if (showDocsPane.value) return 'Hide Docs'
  if (pdsDocsCount.value !== null) return `Supporting Docs (${pdsDocsCount.value})`
  return 'Supporting Docs'
})

function toggleDocsPane() {
  if (!documentControlNo.value) return
  showDocsPane.value = !showDocsPane.value
}

function onSupportingDocCountsUpdated({ defaultCategoryCount }) {
  pdsDocsCount.value = Number.isFinite(defaultCategoryCount) ? defaultCategoryCount : 0
}

const formattedName = computed(() => {
  const p = personalInfo.value
  if (!p) return '-'
  const firstMiddle = [p.firstname, p.middlename].filter(Boolean).join(' ')
  const full = [p.surname, firstMiddle].filter(Boolean).join(', ')
  return full || '-'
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
    showDocsPane.value = false
    pdsDocsCount.value = null
    if (newId) {
      loadPdsRecord(newId)
    }
  },
  { immediate: true },
)

watch(documentControlNo, () => {
  pdsDocsCount.value = null
  supportingDocsPaneRef.value?.resetToDefaultCategory?.()
})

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

function printPDS() {
  if (!can('employeesPDS', 'print')) return

  const targetId = recordId.value || pdsStore.currentPds?.id
  if (!targetId) return

  localStorage.setItem('print_pds_id', String(targetId))
  sessionStorage.setItem('print_pds_id', String(targetId))
  const printRoute = router.resolve({ path: '/printpds' })
  window.open(printRoute.href, '_blank')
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

.pds-view-container--with-docs {
  max-width: 1860px;
}

.pds-workspace-layout {
  gap: 14px;
}

.pds-main-column {
  min-width: 0;
  max-width: 1440px;
}

.pds-docs-aside {
  width: 390px;
  flex-shrink: 0;
  position: sticky;
  top: 60px;
  height: calc(100vh - 76px);
  min-height: 540px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: #f8fafc;
  overflow: hidden;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

@media (max-width: 1120px) {
  .pds-workspace-layout {
    flex-direction: column;
  }

  .pds-main-column {
    width: 100%;
  }

  .pds-docs-aside {
    position: static;
    width: 100%;
    height: 560px;
    min-height: 460px;
  }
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
