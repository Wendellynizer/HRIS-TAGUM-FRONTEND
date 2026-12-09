<template>
  <div class="personal-info-tab">
    <!-- Section 1: Basic Identity -->
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Basic Information" icon="badge" />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="personalInfo.surname"
            label="Surname"
            field-name="surname"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="personalInfo.firstname"
            label="First Name"
            field-name="firstname"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-md-4">
          <InlineTextField
            v-model="personalInfo.middlename"
            label="Middle Name"
            field-name="middlename"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div
          v-if="personalInfo.civil_status === 'MARRIED' && personalInfo.sex === 'FEMALE'"
          class="col-12 col-md-4"
        >
          <InlineTextField
            v-model="personalInfo.maidenname"
            label="Maiden Name"
            field-name="maidenname"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 2: Demographic & Vital Statistics -->
    <div class="section-block q-mb-lg">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-4">
          <InlineDateField
            v-model="personalInfo.birthdate"
            label="Date of Birth"
            field-name="birthdate"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.birth_place"
            label="Place of Birth"
            field-name="birth_place"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineSelectField
            v-model="personalInfo.sex"
            label="Sex"
            field-name="sex"
            :options="SEX_OPTIONS"
            :record-id="recordId"
            :max-width="SELECT_MAX_WIDTH"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineSelectField
            v-model="personalInfo.civil_status"
            label="Civil Status"
            field-name="civil_status"
            :options="CIVIL_STATUS_OPTIONS"
            :record-id="recordId"
            :max-width="SELECT_MAX_WIDTH"
            :save-handler="updateField"
          />
        </div>

        <div class="col-12 col-sm-6 col-md-4">
          <InlineSelectField
            v-model="personalInfo.personal_addt.gender"
            label="Gender Preference"
            field-name="personal_addt.gender"
            :options="GENDER_PREFERENCE_OPTIONS"
            :record-id="recordId"
            :max-width="SELECT_MAX_WIDTH"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.heights"
            type="number"
            suffix="m"
            step="0.01"
            min="0"
            label="Height (m)"
            field-name="heights"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.weights"
            type="number"
            suffix="kg"
            step="0.1"
            min="0"
            label="Weight (kg)"
            field-name="weights"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineSelectField
            v-model="personalInfo.blood_type"
            label="Blood Type"
            field-name="blood_type"
            :options="BLOOD_TYPE_OPTIONS"
            :record-id="recordId"
            :max-width="SELECT_MAX_WIDTH"
            :save-handler="updateField"
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 3: Contact Details -->
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Contact" icon="contacts" />
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.personal_addt.mobile_no"
            label="Mobile No."
            field-name="personal_addt.mobile_no"
            mask="###########"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.tel_no"
            label="Telephone Number"
            field-name="tel_no"
            mask="###############"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-12 col-md-4">
          <InlineTextField
            v-model="personalInfo.personal_addt.email_add"
            type="email"
            label="Email Address"
            field-name="personal_addt.email_add"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 4: Government IDs -->
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Government ID" icon="account_balance" />
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.gsis_no"
            label="GSIS No."
            field-name="gsis_no"
            mask="####################"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.pagibig_no"
            label="PAG-IBIG No."
            field-name="pagibig_no"
            mask="####################"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.phealth_no"
            label="PhilHealth No."
            field-name="phealth_no"
            mask="####################"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.sss_no"
            label="SSS No."
            field-name="sss_no"
            mask="####################"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.tin_no"
            label="TIN No."
            field-name="tin_no"
            mask="###-###-###-#####"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <InlineTextField
            v-model="personalInfo.personal_addt.philsys_no"
            label="PhilSys No."
            field-name="personal_addt.philsys_no"
            mask="####-####-####-####"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <div class="data-field">
            <span class="field-label">Agency Employee No.</span>
            <p class="field-value font-mono">{{ personalInfo.control_no || '-' }}</p>
          </div>
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 5: Citizenship & Religion -->
    <div class="section-block">
      <PDSSectionTitle title="Citizenship & Affiliation" icon="public" />
      <InlineCitizenshipField
        :model-value="personalInfo"
        :record-id="recordId"
        :select-max-width="SELECT_MAX_WIDTH"
        @update:model-value="(val) => Object.assign(personalInfo, val)"
        class="q-ml-sm"
      />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <InlineSelectField
            v-model="personalInfo.religion"
            label="Religious Sector"
            field-name="religion"
            :options="RELIGION_OPTIONS"
            :record-id="recordId"
            :max-width="RELIGION_SELECT_MAX_WIDTH"
            :save-handler="updateField"
          />
        </div>
        <div
          v-if="personalInfo.religion === 'OTHER RELIGIOUS AFFILIATIONS'"
          class="col-12 col-md-6"
        >
          <InlineTextField
            :model-value="customReligion"
            label="Specified Affiliation"
            field-name="religion"
            :record-id="recordId"
            :save-handler="updateField"
            @update:model-value="(val) => (personalInfo.religion = val)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import InlineTextField from '@/components/common/InlineTextField.vue'
import InlineDateField from '@/components/common/InlineDateField.vue'
import InlineSelectField from '@/components/common/InlineSelectField.vue'
import InlineCitizenshipField from '@/components/common/InlineCitizenshipField.vue'
import pdsService from '@/services/pdsService'
import {
  SEX_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
  BLOOD_TYPE_OPTIONS,
  RELIGION_OPTIONS,
} from '@/constants/pdsOptions'

const SELECT_MAX_WIDTH = '220px'
const RELIGION_SELECT_MAX_WIDTH = '360px'

const props = defineProps({
  recordId: {
    type: [String, Number],
    default: null,
  },
  personalInfo: {
    type: Object,
    required: true,
  },
  customReligion: {
    type: String,
    default: '',
  },
})

/**
 * Save handler for single-field PDS updates.
 * Supports top-level keys ('surname') and nested keys ('personal_addt.mobile_no').
 */
async function updateField(val, { recordId, fieldName }) {
  if (!recordId) return

  // Update local state immediately for instant UI feedback
  if (fieldName.includes('.')) {
    const [parent, child] = fieldName.split('.')
    if (!props.personalInfo[parent]) props.personalInfo[parent] = {}
    props.personalInfo[parent][child] = val
  } else {
    props.personalInfo[fieldName] = val
  }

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
