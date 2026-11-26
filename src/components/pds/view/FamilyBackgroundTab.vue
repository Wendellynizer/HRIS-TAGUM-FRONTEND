<template>
  <div class="family-background-tab">
    <!-- Spouse Information -->
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Spouse Information" icon="favorite" />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.spouse_surname"
            label="Spouse's Surname"
            field-name="spouse_surname"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>

        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.spouse_firstname"
            label="Spouse's First Name"
            field-name="personal_addt.spouse_firstname"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>

        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.spouse_middlename"
            label="Spouse's Middle Name"
            field-name="personal_addt.spouse_middlename"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>

        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.spouse_occupation"
            label="Occupation"
            field-name="spouse_occupation"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.spouse_employer"
            label="Employer / Business Name"
            field-name="personal_addt.spouse_employer"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>

        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.spouse_employer_address"
            label="Business Address"
            field-name="personal_addt.spouse_employer_address"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>

        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.spouse_telephone_no"
            label="Telephone Number"
            field-name="personal_addt.spouse_telephone_no"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
            mono
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Parents Information -->
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Parents Information" icon="diversity_1" />

      <!-- Father -->
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.father_name"
            label="Father's Surname"
            field-name="father_name"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.father_firstname"
            label="Father's First Name"
            field-name="personal_addt.father_firstname"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.father_middlename"
            label="Father's Middle Name"
            field-name="personal_addt.father_middlename"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
      </div>

      <!-- Mother -->
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.maidenname"
            label="Mother's Maiden Surname"
            field-name="maidenname"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.mother_firstname"
            label="Mother's First Name"
            field-name="personal_addt.mother_firstname"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="familyInfo.personal_addt.mother_middlename"
            label="Mother's Middle Name"
            field-name="personal_addt.mother_middlename"
            :record-id="recordId"
            :save-handler="handleFieldUpdate"
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <ChildrenTable
      :children="familyInfo.children || []"
      @update:children="familyInfo.children = $event"
      :recordId="recordId"
    />
  </div>
</template>

<script setup>
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import InlineTextField from '@/components/common/InlineTextField.vue'
import pdsService from '@/services/pdsService'
import ChildrenTable from '@/components/pds/tables/ChildrenTable.vue'

defineProps({
  familyInfo: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
})

async function handleFieldUpdate(val, { recordId, fieldName }) {
  if (!recordId) return

  let payload = {}
  if (fieldName.includes('.')) {
    const [parent, child] = fieldName.split('.')
    payload[parent] = { [child]: val }
  } else {
    payload[fieldName] = val
  }

  return await pdsService.update(recordId, payload)
}
</script>

<style scoped>
.divider-soft {
  background-color: #e5e7eb;
}

/* Tables */
:deep(.clean-view-table) {
  background: transparent;
  border: 1px solid #edf2f7;
  border-radius: 4px;
}

:deep(.clean-view-table thead tr th) {
  background: #f8fafc;
  color: #64748b;
  font-weight: 600;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 10px 16px;
}

:deep(.clean-view-table tbody tr td) {
  padding: 10px 16px;
  font-size: 13.5px;
}
</style>
