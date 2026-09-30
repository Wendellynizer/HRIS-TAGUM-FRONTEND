<template>
  <q-form ref="innerForm" @submit.prevent>
    <div v-if="modelValue && modelValue.personal_addt" class="q-gutter-y-md">
      <div class="q-gutter-y-md">
        <!-- Spouse -->
        <div class="row q-col-gutter-sm">
          <PDSSectionTitle title="Spouse Information" icon="favorite" class="col-12" />
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.spouse_surname"
              label="Spouse's Surname"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.spouse_firstname"
              label="Spouse's Firstname"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.spouse_middlename"
              label="Spouse's Middlename"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
        </div>

        <!-- Spouse Details -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.spouse_occupation"
              label="Occupation"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.personal_addt.spouse_employer"
              label="Employer / Business Name"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.personal_addt.spouse_employer_address"
              label="Business Address"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-3">
            <q-input
              v-model="modelValue.personal_addt.spouse_telephone_no"
              label="Employer Tel/Mobile No."
              mask="###########"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
        </div>

        <q-separator />

        <!-- Father -->
        <div class="row q-col-gutter-sm">
          <PDSSectionTitle title="Family Information" icon="family_restroom" class="col-12" />
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.father_name"
              label="Father's Surname"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.father_firstname"
              label="Father's Firstname"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>

          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.father_middlename"
              label="Father's Middlename"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
        </div>

        <!-- Mother -->
        <div class="row q-col-gutter-sm">
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.mother_name"
              label="Mother's Maiden Surname"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.mother_firstname"
              label="Mother's Firstname"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
          <div class="col-12 col-md-4">
            <q-input
              v-model="modelValue.personal_addt.mother_middlename"
              label="Mother's Maiden Middlename"
              outlined
              dense
              class="pds-field upper-field"
            />
          </div>
        </div>
      </div>

      <q-separator />

      <!-- Children -->
      <div>
        <PDSSectionTitle
          title="Children Information"
          subtitle="List ALL children, with first name and surname."
          icon="child_care"
          class="col-12"
        />

        <AppFormListCard
          v-model="modelValue.children"
          :new-item-factory="createChild"
          :item-title="getChildTitle"
          add-label="Add Child"
        >
          <template #item="{ item: child }">
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="child.child_name"
                  label="First name and surname"
                  class="upper-field"
                  outlined
                  dense
                  hide-bottom-space
                  @update:model-value="(val) => (child.child_name = val ? val.toUpperCase() : val)"
                  :rules="[(val) => !!val || 'Required']"
                />
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="child.birthdate"
                  type="date"
                  label="Date of Birth"
                  outlined
                  dense
                  hide-bottom-space
                  :rules="[(val) => !!val || 'Required']"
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
const innerForm = ref(null)
defineExpose({ validate: () => innerForm.value?.validate() })
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import AppFormListCard from '@/components/common/AppFormListCard.vue'

defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

function createChild() {
  return { child_name: '', birthdate: '' }
}

function getChildTitle(child, index) {
  return child?.child_name || `Child ${index + 1}`
}
</script>

<style scoped>
.pds-field :deep(.q-field__control) {
  background: #f8fafc;
}
</style>
