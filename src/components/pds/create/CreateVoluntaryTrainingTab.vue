<template>
  <q-form ref="formRef" @submit.prevent>
    <div v-if="modelValue" class="q-gutter-y-lg">
      <!-- Voluntary Work (NGO) -->
      <div>
        <PDSSectionTitle
          title="Civic / Non-Government / People / Voluntary Organization/s"
          subtitle="Write the organization's full name and address."
          icon="volunteer_activism"
        />

        <AppFormListCard
          v-model="modelValue.ngo"
          :new-item-factory="createNgo"
          :item-title="getNgoTitle"
          add-label="Add Voluntary Work"
        >
          <template #item="{ item: ngo }">
            <q-input
              v-model="ngo.org_name"
              label="Name & Address of Organization"
              class="upper-field q-mb-md"
              outlined
              dense
              hide-bottom-space
              @update:model-value="(val) => (ngo.org_name = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Required']"
            />

            <div class="row q-col-gutter-sm q-mb-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="ngo.date_from"
                  type="date"
                  label="Date From"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="ngo.date_to"
                  type="date"
                  label="Date To"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
            </div>

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-4">
                <q-input
                  v-model.number="ngo.no_hours"
                  type="number"
                  label="Number of Hours"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
              <div class="col-12 col-sm-8">
                <q-input
                  v-model="ngo.org_position"
                  label="Position / Nature of Work"
                  class="upper-field"
                  outlined
                  dense
                  hide-bottom-space
                  @update:model-value="(val) => (ngo.org_position = val ? val.toUpperCase() : val)"
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
            </div>
          </template>
        </AppFormListCard>
      </div>

      <q-separator />

      <!-- Learning and Development (Trainings) -->
      <div>
        <PDSSectionTitle
          title="Learning and Development (L&D) Interventions / Training Programs Attended"
          subtitle='Write titles and sponsors in full (e.g. "Civil Service Commission", not "CSC"). Printed most recent first.'
          icon="model_training"
        />

        <AppFormListCard
          v-model="modelValue.trainings"
          :new-item-factory="createTraining"
          :item-title="getTrainingTitle"
          add-label="Add Training"
        >
          <template #item="{ item: training }">
            <q-input
              v-model="training.training_name"
              label="Title of Learning and Development Interventions/Training Programs"
              class="upper-field q-mb-md"
              outlined
              dense
              hide-bottom-space
              @update:model-value="
                (val) => (training.training_name = val ? val.toUpperCase() : val)
              "
              :rules="[(val) => !!val || 'Required']"
            />

            <div class="row q-col-gutter-sm q-mb-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="training.date_from"
                  type="date"
                  label="Date From"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="training.date_to"
                  type="date"
                  label="Date To"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
            </div>

            <div class="row q-col-gutter-sm q-mb-md">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model.number="training.num_hours"
                  type="number"
                  label="Number of Hours"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="training.type"
                  label="Type of L&D (Managerial/Supervisory/Technical/etc)"
                  class="upper-field"
                  outlined
                  dense
                  hide-bottom-space
                  @update:model-value="(val) => (training.type = val ? val.toUpperCase() : val)"
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
            </div>

            <q-input
              v-model="training.conductor"
              label="Conducted / Sponsored By"
              class="upper-field"
              outlined
              dense
              hide-bottom-space
              @update:model-value="(val) => (training.conductor = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Required']"
            />
          </template>
        </AppFormListCard>
      </div>
    </div>
  </q-form>
</template>

<script setup>
import { ref } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import AppFormListCard from '@/components/common/AppFormListCard.vue'

defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

const formRef = ref(null)
defineExpose({ validate: () => formRef.value?.validate() })

function getNgoTitle(ngo, index) {
  return ngo?.org_name || `Voluntary Work ${index + 1}`
}

function createNgo() {
  return {
    org_name: '',
    date_from: '',
    date_to: '',
    no_hours: '',
    org_position: '',
  }
}

function getTrainingTitle(training, index) {
  return training?.training_name || `Training ${index + 1}`
}

function createTraining() {
  return {
    training_name: '',
    date_from: '',
    date_to: '',
    num_hours: '',
    type: '',
    conductor: '',
  }
}
</script>
