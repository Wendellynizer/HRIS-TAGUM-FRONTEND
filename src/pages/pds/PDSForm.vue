<template>
  <q-dialog
    v-model="dialogOpen"
    :persistent="isCreate"
    transition-show="scale"
    transition-hide="fade"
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
          </div>
        </div>

        <div class="row items-center q-gutter-sm">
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
            @click="switchToEdit"
          />
          <q-btn flat round dense icon="close" color="white" @click="closeDialog" />
        </div>
      </q-card-section>

      <!-- Multi step form body -->
      <q-card-section class="col q-pa-none stepper-container relative-position">
        <q-inner-loading
          :showing="pdsStore.loading"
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
              v-if="pdsStore.currentPds"
              v-model="pdsStore.currentPds"
              :readonly="!isEditable"
            />
          </q-step>

          <!-- Step 2 -->
          <q-step
            :name="2"
            title="Family Background"
            icon="family_restroom"
            :done="step > 2"
          >
            <StepFamilyBackground
              v-if="pdsStore.currentPds"
              v-model="pdsStore.currentPds"
              :readonly="!isEditable"
            />
          </q-step>

          <!-- Step 3 -->
          <q-step :name="3" title="Education & Work" icon="school" :done="step > 3">
            <StepEducationWork v-model="pdsStore.currentPds" :readonly="!isEditable" />
          </q-step>

          <!-- Step 4 -->
          <q-step
            :name="4"
            title="Voluntary, Training & Skills"
            icon="volunteer_activism"
            :done="step > 4"
          >
            <StepVoluntaryLearning v-model="pdsStore.currentPds" :readonly="!isEditable" />
          </q-step>

          <!-- Step 5 -->
          <q-step
            :name="5"
            title="Other Info"
            icon="assignment_turned_in"
            :done="step === 5"
          >
            <StepOtherInfo v-model="pdsStore.currentPds" :readonly="!isEditable" />
          </q-step>

          <!-- Navigation -->
          <template #navigation>
            <q-stepper-navigation class="row justify-between items-center no-wrap nav-bar">
              <div>
                <q-btn
                  v-if="step > 1"
                  push
                  flat
                  color="grey-8"
                  icon="arrow_back"
                  label="Back"
                  size="md"
                  @click="prevStep"
                />
              </div>

              <div class="row items-center q-gutter-sm no-wrap">
                <q-btn
                  v-if="step < 5"
                  push
                  unelevated
                  color="primary"
                  label="Next"
                  icon-right="arrow_forward"
                  size="md"
                  @click="nextStep"
                />
                <!-- Save button on Step 5 for Create Mode -->
                <q-btn
                  v-if="step === 5 && isCreate"
                  unelevated
                  push
                  color="primary"
                  icon="save"
                  label="Save"
                  size="md"
                  :loading="pdsStore.saving"
                  @click="handleSave"
                />
                <!-- Request for Update on Step 5 for Edit Mode -->
                <q-btn
                  v-if="step === 5 && isEdit"
                  unelevated
                  push
                  color="primary"
                  icon="update"
                  label="Update"
                  size="md"
                  :loading="pdsStore.saving"
                  @click="handleSave"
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
import { usePdsStore } from '@/stores/pdsStore'
import { useLookupStore } from '@/stores/lookupStore'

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
  recordId: {
    type: [Number, String],
    default: null,
  },
  initialMode: {
    type: String,
    default: 'view', // 'view' | 'edit' | 'create'
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

const $q = useQuasar()
const pdsStore = usePdsStore()
const lookupStore = useLookupStore()

const dialogOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const step = ref(1)
const mode = ref(props.initialMode)

const isCreate = computed(() => mode.value === 'create')
const isEdit = computed(() => mode.value === 'edit')
const isView = computed(() => mode.value === 'view')
const isEditable = computed(() => mode.value === 'create' || mode.value === 'edit')

watch(
  () => [props.modelValue, props.recordId, props.initialMode],
  async ([isOpen, id, initialMode]) => {
    if (isOpen) {
      step.value = 1
      mode.value = initialMode || 'view'
      if (initialMode === 'create' || !id) {
        pdsStore.resetCurrentPds()
      } else {
        await pdsStore.fetchRecord(id)
        if (pdsStore.currentPds?.personal_addt) {
          await lookupStore.populateAddressFields(pdsStore.currentPds.personal_addt)
        }
      }
    }
  },
  { immediate: true },
)

function nextStep() {
  if (step.value < 5) step.value++
}

function prevStep() {
  if (step.value > 1) step.value--
}

function switchToEdit() {
  mode.value = 'edit'
}

function closeDialog() {
  emit('update:modelValue', false)
}

async function handleSave() {
  const isUpdating = isEdit.value

  try {
    const saved = isCreate.value
      ? await pdsStore.createRecord()
      : await pdsStore.updateRecord(props.recordId)

    if (saved?.noChanges) {
      $q.notify({
        type: 'info',
        icon: 'info',
        message: 'No changes detected.',
        position: 'top',
        timeout: 2500,
      })
      mode.value = 'view'
      return
    }

    emit('save', saved)

    if (isUpdating) {
      if (props.recordId) {
        await pdsStore.fetchRecord(props.recordId)
      }
      mode.value = 'view'
    } else {
      closeDialog()
    }

    $q.notify({
      type: 'positive',
      icon: 'check_circle',
      message: 'PDS record saved successfully!',
      position: 'top',
      timeout: 3000,
    })
  } catch (error) {
    console.error('Failed to save PDS:', error)

    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Failed to save PDS record',
      position: 'top',
    })
  }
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
  border-radius: 4px;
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
