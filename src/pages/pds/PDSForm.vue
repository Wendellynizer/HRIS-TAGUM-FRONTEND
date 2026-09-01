<template>
  <q-dialog
    v-model="pdsStore.dialogOpen"
    :persistent="pdsStore.isCreate"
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
            <q-icon :name="pdsStore.isCreate ? 'person_add' : 'badge'" size="20px" />
          </q-avatar>
          <div>
            <div class="text-subtitle1 text-weight-bold text-white leading-tight">
              {{
                pdsStore.isCreate
                  ? 'Create Personal Data Sheet'
                  : pdsStore.isEdit
                    ? 'Edit Personal Data Sheet'
                    : 'Personal Data Sheet'
              }}
            </div>
          </div>
        </div>

        <div class="row items-center q-gutter-sm">
          <!-- Switch to Edit — View only -->
          <q-btn
            v-if="pdsStore.isView"
            unelevated
            outline
            color="white"
            icon="edit"
            label="Edit PDS"
            class="action-btn"
            size="sm"
            @click="pdsStore.switchToEdit()"
          />
          <q-btn flat round dense icon="close" color="white" @click="pdsStore.closeDialog()" />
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
          v-model="pdsStore.step"
          ref="stepper"
          color="primary"
          animated
          flat
          header-nav
          class="pds-stepper"
        >
          <!-- Step 1 -->
          <q-step :name="1" title="Personal Info" icon="person" :done="pdsStore.step > 1">
            <StepPersonalInfo
              v-if="pdsStore.currentPds"
              v-model="pdsStore.currentPds"
              :readonly="!pdsStore.isEditable"
            />
          </q-step>

          <!-- Step 2 -->
          <q-step
            :name="2"
            title="Family Background"
            icon="family_restroom"
            :done="pdsStore.step > 2"
          >
            <StepFamilyBackground
              v-if="pdsStore.currentPds"
              v-model="pdsStore.currentPds"
              :readonly="!pdsStore.isEditable"
            />
          </q-step>

          <!-- Step 3 -->
          <q-step :name="3" title="Education & Work" icon="school" :done="pdsStore.step > 3">
            <StepEducationWork v-model="pdsStore.currentPds" :readonly="!pdsStore.isEditable" />
          </q-step>

          <!-- Step 4 -->
          <q-step
            :name="4"
            title="Voluntary, Training & Skills"
            icon="volunteer_activism"
            :done="pdsStore.step > 4"
          >
            <StepVoluntaryLearning v-model="pdsStore.currentPds" :readonly="!pdsStore.isEditable" />
          </q-step>

          <!-- Step 5 -->
          <q-step
            :name="5"
            title="Other Info"
            icon="assignment_turned_in"
            :done="pdsStore.step === 5"
          >
            <StepOtherInfo v-model="pdsStore.currentPds" :readonly="!pdsStore.isEditable" />
          </q-step>

          <!-- Navigation -->
          <template #navigation>
            <q-stepper-navigation class="row justify-between items-center no-wrap nav-bar">
              <div>
                <q-btn
                  v-if="pdsStore.step > 1"
                  push
                  flat
                  color="grey-8"
                  icon="arrow_back"
                  label="Back"
                  size="md"
                  @click="pdsStore.prevStep()"
                />
              </div>

              <div class="row items-center q-gutter-sm no-wrap">
                <q-btn
                  v-if="pdsStore.step < 5"
                  push
                  unelevated
                  color="primary"
                  label="Next"
                  icon-right="arrow_forward"
                  size="md"
                  @click="pdsStore.nextStep()"
                />
                <!-- Save button on Step 5 for Create Mode -->
                <q-btn
                  v-if="pdsStore.step === 5 && pdsStore.isCreate"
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
                  v-if="pdsStore.step === 5 && pdsStore.isEdit"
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
import { useQuasar } from 'quasar'
import { usePdsStore } from '@/stores/pdsStore'

import StepPersonalInfo from '@/components/pds/StepPersonalInfo.vue'
import StepFamilyBackground from '@/components/pds/StepFamilyBackground.vue'
import StepEducationWork from '@/components/pds/StepEducationWork.vue'
import StepVoluntaryLearning from '@/components/pds/StepVoluntaryLearning.vue'
import StepOtherInfo from '@/components/pds/StepOtherInfo.vue'

const emit = defineEmits(['save'])

const $q = useQuasar()
const pdsStore = usePdsStore()

async function handleSave() {
  const isUpdating = pdsStore.isEdit

  try {
    const saved = await pdsStore.saveRecord()

    if (saved?.noChanges) {
      $q.notify({
        type: 'info',
        icon: 'info',
        message: 'No changes detected.',
        position: 'top',
        timeout: 2500,
      })
      pdsStore.switchToView()
      return
    }

    emit('save', saved)

    if (isUpdating) {
      if (pdsStore.selectedRecordId) {
        await pdsStore.fetchRecord(pdsStore.selectedRecordId)
      }

      pdsStore.switchToView()
    } else {
      pdsStore.closeDialog()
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
