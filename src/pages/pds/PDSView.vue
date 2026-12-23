<template>
  <div class="q-pa-sm">
    <q-btn
      v-if="!loading"
      flat
      dense
      no-caps
      color="grey-8"
      icon="arrow_back"
      label="Back"
      padding="xs 0"
      class="q-mb-xs"
      @click="goBack"
    />

    <div class="pds-view-container" :class="{ 'pds-view-container--with-docs': showDocsPane }">
      <PDSLoadingState v-if="loading" :dense="showDocsPane" />

      <div v-else class="pds-workspace-layout row no-wrap items-start">
        <div class="pds-main-column col">
          <PDSHeader
            :personal-info="personalInfo"
            :can-edit="canEdit"
            :can-print="canPrint"
            :uploading-avatar="uploadingAvatar"
            :is-editing="isEditing"
            :saving="saving"
            :has-changes="hasChanges"
            :has-errors="hasErrors"
            :show-docs-pane="showDocsPane"
            :docs-count="pdsDocsCount"
            @toggle-docs="toggleDocsPane"
            @edit="editPDS"
            @cancel="cancelChanges"
            @save="saveChanges"
            @print="printPDS"
            @photo-selected="onPhotoSelected"
          />

          <PDSBody
            v-model="currentTab"
            :record-id="recordId"
            :personal-info="personalInfo"
            :dense="showDocsPane"
            :sticky-top="isEditing ? '160px' : '60px'"
            @refresh="loadPdsRecord(recordId)"
          />
        </div>

        <Transition name="docs-pane">
          <aside
            v-if="documentControlNo"
            v-show="showDocsPane"
            class="pds-docs-aside column no-wrap"
          >
            <div class="pds-docs-aside-inner column no-wrap col">
              <EmployeeSupportingDocsPane
                ref="supportingDocsPaneRef"
                :control-no="documentControlNo"
                default-category-key="pds"
                class="col"
                @close="showDocsPane = false"
                @counts-updated="onSupportingDocCountsUpdated"
              />
            </div>
          </aside>
        </Transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, computed, watch, provide, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { useQuasar } from 'quasar'

import { usePdsStore } from '@/stores/pdsStore'
import { useLookupStore } from '@/stores/lookupStore'
import pdsService from '@/services/pdsService'
import { usePermissions } from '@/composables/usePermissions'
import { useEditableDraft, EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { createBasePDS } from '@/models/pds'
import { PERMISSIONS, PERMISSION_ACTIONS } from '@/constants/permissions'

import PDSLoadingState from '@/components/pds/view/PDSLoadingState.vue'
import PDSHeader from '@/components/pds/view/PDSHeader.vue'
import PDSBody from '@/components/pds/view/PDSBody.vue'
import EmployeeSupportingDocsPane from '@/components/employee/EmployeeSupportingDocsPane.vue'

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

const currentTab = shallowRef('personalInfo')
const showDocsPane = shallowRef(false)
const pdsDocsCount = shallowRef(null)
const supportingDocsPaneRef = ref(null)

const isEditing = shallowRef(false)
const saving = shallowRef(false)
const uploadingAvatar = shallowRef(false)

const canEdit = computed(() => can(PERMISSIONS.EMPLOYEE_PDS, PERMISSION_ACTIONS.EDIT))
const canPrint = computed(() => can(PERMISSIONS.EMPLOYEE_PDS, PERMISSION_ACTIONS.PRINT))
const recordId = computed(() => props.id || route.params.id || route.query.id)
const personalInfo = computed(() => pdsStore.currentPds || createBasePDS())
const loading = computed(() => pdsStore.loading)
const documentControlNo = computed(() => String(personalInfo.value?.control_no ?? '').trim())

const draft = useEditableDraft({
  editing: isEditing,
  disabled: () => saving.value || loading.value,
})
const { hasChanges, hasErrors } = draft
provide('pdsCanEdit', canEdit)
provide(EDITABLE_DRAFT_KEY, draft)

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

function buildNestedPayload(flatChanges) {
  const payload = {}
  Object.entries(flatChanges).forEach(([key, value]) => {
    const parts = key.split('.')
    let target = payload
    for (let i = 0; i < parts.length - 1; i++) {
      target[parts[i]] ??= {}
      target = target[parts[i]]
    }
    target[parts[parts.length - 1]] = value
  })

  if ('citizenship' in payload && payload.citizenship !== 'DUAL CITIZENSHIP') {
    payload.personal_addt = {
      ...(payload.personal_addt || {}),
      citizenship_status: null,
      birth_country: null,
    }
  }

  if ('custom_religion' in payload) {
    if ((payload.religion ?? personalInfo.value?.religion) === 'OTHER RELIGIOUS AFFILIATIONS') {
      payload.religion = payload.custom_religion
    }
    delete payload.custom_religion
  }

  return payload
}

function applyPayload(target, payload) {
  Object.entries(payload).forEach(([key, value]) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      target[key] ??= {}
      applyPayload(target[key], value)
    } else {
      target[key] = value
    }
  })
}

function confirmDiscardChanges(
  message = 'You have unsaved PDS changes. Are you sure you want to leave?',
) {
  if (!hasChanges.value) return Promise.resolve(true)

  return new Promise((resolve) => {
    $q.dialog({
      title: 'Unsaved Changes',
      message,
      cancel: true,
      persistent: true,
    })
      .onOk(() => resolve(true))
      .onCancel(() => resolve(false))
      .onDismiss(() => resolve(false))
  })
}

function handleBeforeUnload(event) {
  if (!hasChanges.value) return
  event.preventDefault()
  event.returnValue = ''
}

onBeforeRouteLeave(async () => {
  const confirmed = await confirmDiscardChanges()
  if (!confirmed) return false
  draft.reset()
  isEditing.value = false
  return true
})

onMounted(() => {
  window.addEventListener('beforeunload', handleBeforeUnload)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
})

function editPDS() {
  isEditing.value = true
}

async function cancelChanges() {
  const confirmed = await confirmDiscardChanges(
    'You have unsaved PDS changes. Are you sure you want to discard them?',
  )
  if (!confirmed) return
  draft.reset()
  isEditing.value = false
}

async function saveChanges() {
  if (saving.value || !recordId.value) return
  if (hasErrors.value) {
    $q.notify({
      type: 'negative',
      message: 'Please fill in all required fields',
      position: 'top',
    })
    return
  }
  if (!hasChanges.value) return

  saving.value = true
  try {
    const payload = buildNestedPayload(draft.getChangedPayload())
    await pdsService.update(recordId.value, payload)
    if (personalInfo.value) {
      applyPayload(personalInfo.value, payload)
    }
    draft.reset()
    isEditing.value = false
    $q.notify({
      type: 'positive',
      message: 'Changes saved successfully',
      position: 'top',
      timeout: 1500,
    })
  } catch (error) {
    console.error('Failed to save PDS changes:', error)
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Failed to save changes',
      position: 'top',
    })
  } finally {
    saving.value = false
  }
}

async function onPhotoSelected(file) {
  if (!file || !recordId.value) return

  uploadingAvatar.value = true
  try {
    const formData = new FormData()
    formData.append('profile_pic', file)

    const response = await pdsService.uploadPhoto(recordId.value, formData)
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

function toggleDocsPane() {
  if (!documentControlNo.value) return
  showDocsPane.value = !showDocsPane.value
}

function onSupportingDocCountsUpdated({ defaultCategoryCount }) {
  pdsDocsCount.value = Number.isFinite(defaultCategoryCount) ? defaultCategoryCount : 0
}

function printPDS() {
  if (!canPrint.value) return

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
  transition: max-width 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.pds-view-container--with-docs {
  max-width: 1860px;
}

.pds-workspace-layout {
  overflow-x: clip;
}

.pds-main-column {
  min-width: 0;
  max-width: 1440px;
}

.pds-docs-aside {
  width: 390px;
  margin-left: 14px;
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

.pds-docs-aside-inner {
  width: 388px;
  height: 100%;
  min-height: 0;
}

.docs-pane-enter-active,
.docs-pane-leave-active {
  transition:
    width 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    margin-left 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease,
    transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.2s ease;
}

.docs-pane-enter-from,
.docs-pane-leave-to {
  width: 0;
  margin-left: 0;
  opacity: 0;
  transform: translateX(16px);
  border-color: transparent;
}

@media (max-width: 1120px) {
  .pds-workspace-layout {
    flex-direction: column;
    gap: 14px;
  }

  .pds-main-column {
    width: 100%;
  }

  .pds-docs-aside {
    position: static;
    width: 100%;
    margin-left: 0;
    height: 560px;
    min-height: 0;
  }

  .pds-docs-aside-inner {
    width: 100%;
  }

  .docs-pane-enter-active,
  .docs-pane-leave-active {
    transition:
      height 0.28s cubic-bezier(0.22, 1, 0.36, 1),
      opacity 0.2s ease,
      transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
      border-color 0.2s ease;
  }

  .docs-pane-enter-from,
  .docs-pane-leave-to {
    width: 100%;
    height: 0;
    opacity: 0;
    transform: translateY(-10px);
    border-color: transparent;
  }
}
</style>
