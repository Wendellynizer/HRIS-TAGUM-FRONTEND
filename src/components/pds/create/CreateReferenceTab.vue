<template>
  <q-form ref="innerForm" @submit.prevent>
    <div v-if="modelValue" class="step-reference q-gutter-y-lg">
      <!-- References Section -->
      <div>
        <PDSSectionTitle
          title="References"
          subtitle="Persons not related to you by consanguinity or affinity."
          icon="assignment_ind"
        />

        <AppFormListCard
          v-model="modelValue.references"
          :new-item-factory="createReference"
          :item-title="getReferenceTitle"
          add-label="Add Reference"
        >
          <template #item="{ item: ref }">
            <q-input
              v-model="ref.name"
              label="Full Name"
              class="upper-field q-mb-md"
              outlined
              dense
              hide-bottom-space
              @update:model-value="(val) => (ref.name = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Required']"
            />

            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="ref.address"
                  label="Address"
                  class="upper-field"
                  outlined
                  dense
                  hide-bottom-space
                  @update:model-value="(val) => (ref.address = val ? val.toUpperCase() : val)"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="ref.tel_no"
                  label="Contact Number"
                  outlined
                  dense
                  hide-bottom-space
                />
              </div>
            </div>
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

const innerForm = ref(null)
defineExpose({ validate: () => innerForm.value?.validate() })

function getReferenceTitle(refItem, index) {
  return refItem?.name || `Reference ${index + 1}`
}

function createReference() {
  return {
    name: '',
    address: '',
    tel_no: '',
  }
}
</script>

<style scoped></style>
