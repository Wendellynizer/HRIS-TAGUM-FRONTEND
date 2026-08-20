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
      <q-card-section class="col q-pa-none stepper-container">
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
import { mockFullPdsData, createEmptyPdsData } from '@/dummy/pdsData.js'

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

const isCreate = computed(() => props.mode === 'create')
const isEdit = computed(() => props.mode === 'edit')
const isView = computed(() => props.mode === 'view')
const isEditable = computed(() => isCreate.value || isEdit.value)

const model = ref(props.modelValue)
const pdsData = ref(createEmptyPdsData())

function initData() {
  if (props.mode === 'create') {
    pdsData.value = createEmptyPdsData()
  } else {
    pdsData.value = JSON.parse(JSON.stringify(mockFullPdsData))
  }
}

watch(
  () => props.modelValue,
  (val) => {
    model.value = val
    if (val) {
      step.value = 1
      initData()
    }
  },
  { immediate: true },
)

watch(
  () => props.mode,
  () => {
    if (model.value) {
      initData()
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
