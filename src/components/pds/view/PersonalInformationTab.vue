<template>
  <div class="personal-info-tab">
    <!-- Section 1: Basic Identity -->
    <div class="section-block q-mb-lg">
      <PDSSectionTitle title="Basic Information" icon="badge" />

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <EditableTextField
            v-model="personalInfo.surname"
            label="Surname"
            field-name="surname"
            required
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            v-model="personalInfo.firstname"
            label="First Name"
            field-name="firstname"
            required
          />
        </div>
        <div class="col-12 col-md-4">
          <EditableTextField
            v-model="personalInfo.middlename"
            label="Middle Name"
            field-name="middlename"
          />
        </div>
        <div
          v-if="personalInfo.civil_status === 'MARRIED' && personalInfo.sex === 'FEMALE'"
          class="col-12 col-md-4"
        >
          <EditableTextField
            v-model="personalInfo.maidenname"
            label="Maiden Name"
            field-name="maidenname"
            required
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 2: Demographic & Vital Statistics -->
    <div class="section-block q-mb-lg">
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-4">
          <EditableDateField
            v-model="personalInfo.birthdate"
            label="Date of Birth"
            field-name="birthdate"
            required
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.birth_place"
            label="Place of Birth"
            field-name="birth_place"
            required
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableSelectField
            v-model="personalInfo.sex"
            label="Sex"
            field-name="sex"
            :options="SEX_OPTIONS"
            :max-width="SELECT_MAX_WIDTH"
            required
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableSelectField
            v-model="personalInfo.civil_status"
            label="Civil Status"
            field-name="civil_status"
            :options="CIVIL_STATUS_OPTIONS"
            :max-width="SELECT_MAX_WIDTH"
            required
          />
        </div>

        <div class="col-12 col-sm-6 col-md-4">
          <EditableSelectField
            v-model="personalInfo.personal_addt.gender"
            label="Gender Preference"
            field-name="personal_addt.gender"
            :options="GENDER_PREFERENCE_OPTIONS"
            :max-width="SELECT_MAX_WIDTH"
            required
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.heights"
            type="number"
            suffix="m"
            step="0.01"
            min="0"
            label="Height (m)"
            field-name="heights"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.weights"
            type="number"
            suffix="kg"
            step="0.1"
            min="0"
            label="Weight (kg)"
            field-name="weights"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableSelectField
            v-model="personalInfo.blood_type"
            label="Blood Type"
            field-name="blood_type"
            :options="BLOOD_TYPE_OPTIONS"
            :max-width="SELECT_MAX_WIDTH"
            required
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
          <EditableTextField
            v-model="personalInfo.personal_addt.mobile_no"
            label="Mobile No."
            field-name="personal_addt.mobile_no"
            mask="###########"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.tel_no"
            label="Telephone Number"
            field-name="tel_no"
            mask="###############"
          />
        </div>
        <div class="col-12 col-sm-12 col-md-4">
          <EditableTextField
            v-model="personalInfo.personal_addt.email_add"
            type="email"
            label="Email Address"
            field-name="personal_addt.email_add"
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
          <EditableTextField
            v-model="personalInfo.gsis_no"
            label="GSIS No."
            field-name="gsis_no"
            mask="####################"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.pagibig_no"
            label="PAG-IBIG No."
            field-name="pagibig_no"
            mask="####################"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.phealth_no"
            label="PhilHealth No."
            field-name="phealth_no"
            mask="####################"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.sss_no"
            label="SSS No."
            field-name="sss_no"
            mask="####################"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.tin_no"
            label="TIN No."
            field-name="tin_no"
            mask="###-###-###-#####"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.personal_addt.philsys_no"
            label="PhilSys No."
            field-name="personal_addt.philsys_no"
            mask="####-####-####-####"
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
      <div class="row q-col-gutter-md q-mb-md">
        <div class="col-12 col-sm-6 col-md-4">
          <EditableSelectField
            v-model="personalInfo.citizenship"
            label="Citizenship"
            field-name="citizenship"
            :options="CITIZENSHIP_OPTIONS"
            :max-width="SELECT_MAX_WIDTH"
          />
        </div>
        <div v-if="isDualCitizenship" class="col-12 col-sm-6 col-md-4">
          <EditableSelectField
            v-model="personalInfo.personal_addt.citizenship_status"
            label="Citizenship Status"
            field-name="personal_addt.citizenship_status"
            :options="CITIZENSHIP_STATUS_OPTIONS"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            :max-width="SELECT_MAX_WIDTH"
            required
          />
        </div>
        <div v-if="isDualCitizenship" class="col-12 col-sm-6 col-md-4">
          <EditableTextField
            v-model="personalInfo.personal_addt.birth_country"
            label="Please Indicate Country"
            field-name="personal_addt.birth_country"
            :required="isCountryRequired"
          />
        </div>
      </div>

      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <EditableSelectField
            v-model="personalInfo.religion"
            label="Religious Sector"
            field-name="religion"
            :options="RELIGION_OPTIONS"
            :max-width="RELIGION_SELECT_MAX_WIDTH"
            required
          />
        </div>
        <div v-if="isOtherReligion" class="col-12 col-md-6">
          <EditableTextField
            :model-value="customReligion"
            label="Specified Affiliation"
            field-name="custom_religion"
            required
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'
import PDSSectionTitle from '@/components/pds/PDSSectionTitle.vue'
import EditableTextField from '@/components/common/EditableTextField.vue'
import EditableDateField from '@/components/common/EditableDateField.vue'
import EditableSelectField from '@/components/common/EditableSelectField.vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import {
  SEX_OPTIONS,
  CIVIL_STATUS_OPTIONS,
  GENDER_PREFERENCE_OPTIONS,
  BLOOD_TYPE_OPTIONS,
  CITIZENSHIP_OPTIONS,
  RELIGION_OPTIONS,
} from '@/constants/pdsOptions'

const SELECT_MAX_WIDTH = '220px'
const RELIGION_SELECT_MAX_WIDTH = '360px'
const CITIZENSHIP_STATUS_OPTIONS = [
  { label: 'By Birth', value: 'byBirth' },
  { label: 'By Naturalization', value: 'byNaturalization' },
]

const props = defineProps({
  personalInfo: {
    type: Object,
    required: true,
  },
  customReligion: {
    type: String,
    default: '',
  },
})

const draft = inject(EDITABLE_DRAFT_KEY, null)

const isDualCitizenship = computed(() => {
  const citizenship = draft
    ? draft.getValue('citizenship', props.personalInfo?.citizenship)
    : props.personalInfo?.citizenship
  return citizenship === 'DUAL CITIZENSHIP'
})

const isCountryRequired = computed(() => {
  if (!isDualCitizenship.value) return false
  const status = draft
    ? draft.getValue(
        'personal_addt.citizenship_status',
        props.personalInfo?.personal_addt?.citizenship_status,
      )
    : props.personalInfo?.personal_addt?.citizenship_status
  return status === 'byBirth' || status === 'byNaturalization'
})

const isOtherReligion = computed(() => {
  const religion = draft
    ? draft.getValue('religion', props.personalInfo?.religion)
    : props.personalInfo?.religion
  return religion === 'OTHER RELIGIOUS AFFILIATIONS'
})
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
