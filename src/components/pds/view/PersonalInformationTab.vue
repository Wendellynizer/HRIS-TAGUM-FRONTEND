<template>
  <div class="personal-info-tab">
    <!-- Section 1: Basic Identity -->
    <div class="section-block q-mb-lg">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="badge" size="18px" color="primary" />
        <div class="section-title">Basic Information</div>
      </div>
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-4">
          <EditabledTextField
            v-model="personalInfo.surname"
            label="SURNAME"
            field-name="surname"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditabledTextField
            v-model="personalInfo.firstname"
            label="FIRST NAME"
            field-name="firstname"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-md-4">
          <EditabledTextField
            v-model="personalInfo.middlename"
            label="MIDDLE NAME"
            field-name="middlename"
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
        <div class="col-12 col-sm-6 col-md-3">
          <EditabledTextField
            v-model="personalInfo.birthdate"
            label="DATE OF BIRTH"
            field-name="birthdate"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <EditabledTextField
            v-model="personalInfo.birth_place"
            label="PLACE OF BIRTH"
            field-name="birth_place"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <div class="data-field">
            <span class="field-label">SEX</span>
            <p class="field-value">{{ personalInfo.sex || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <div class="data-field">
            <span class="field-label">CIVIL STATUS</span>
            <p class="field-value">{{ personalInfo.civil_status || '-' }}</p>
          </div>
        </div>

        <div class="col-12 col-sm-6 col-md-3">
          <div class="data-field">
            <span class="field-label">GENDER PREFERENCE</span>
            <p class="field-value">{{ personalInfo.personal_addt?.gender || '-' }}</p>
          </div>
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <EditabledTextField
            v-model="personalInfo.heights"
            type="number"
            suffix="m"
            step="0.01"
            min="0"
            label="HEIGHT (m)"
            field-name="heights"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <EditabledTextField
            v-model="personalInfo.weights"
            type="number"
            suffix="kg"
            step="0.1"
            min="0"
            label="WEIGHT (kg)"
            field-name="weights"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-3">
          <div class="data-field">
            <span class="field-label">BLOOD TYPE</span>
            <p class="field-value">{{ personalInfo.blood_type || '-' }}</p>
          </div>
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 3: Contact Details -->
    <div class="section-block q-mb-lg">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="contacts" size="18px" color="primary" />
        <div class="section-title">Contact</div>
      </div>
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.personal_addt.mobile_no"
            label="MOBILE NO."
            field-name="personal_addt.mobile_no"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.tel_no"
            label="TELEPHONE NUMBER"
            field-name="tel_no"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-sm-12 col-md-4">
          <EditabledTextField
            v-model="personalInfo.personal_addt.email_add"
            label="EMAIL ADDRESS"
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
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="account_balance" size="18px" color="primary" />
        <div class="section-title">Government ID</div>
      </div>
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.gsis_no"
            label="GSIS ID NO."
            field-name="gsis_no"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.pagibig_no"
            label="PAG-IBIG ID NO."
            field-name="pagibig_no"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.phealth_no"
            label="PHILHEALTH ID NO."
            field-name="phealth_no"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.sss_no"
            label="SSS NO."
            field-name="sss_no"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.tin_no"
            label="TIN NO."
            field-name="tin_no"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
        <div class="col-12 col-sm-6 col-md-4">
          <EditabledTextField
            v-model="personalInfo.control_no"
            label="AGENCY EMPLOYEE NO."
            field-name="control_no"
            :record-id="recordId"
            :save-handler="updateField"
            mono
          />
        </div>
      </div>
    </div>

    <q-separator class="q-my-md divider-soft" />

    <!-- Section 5: Citizenship & Religion -->
    <div class="section-block">
      <div class="section-header row items-center q-gutter-xs q-mb-sm">
        <q-icon name="public" size="18px" color="primary" />
        <div class="section-title">Citizenship & Affiliation</div>
      </div>
      <div class="row q-col-gutter-md">
        <div class="col-12 col-md-6">
          <div class="data-field">
            <span class="field-label">CITIZENSHIP</span>
            <p class="field-value">
              {{ personalInfo.citizenship || '-' }}
              <q-chip
                v-if="
                  personalInfo.citizenship === 'FILIPINO' &&
                  personalInfo.personal_addt?.citizenship_status
                "
                dense
                size="sm"
                color="green-1"
                text-color="primary"
                class="q-ml-sm text-weight-medium"
              >
                {{
                  personalInfo.personal_addt?.citizenship_status === 'byBirth'
                    ? 'By Birth'
                    : 'By Naturalization'
                }}
              </q-chip>
            </p>
          </div>
        </div>
        <div
          v-if="
            personalInfo.citizenship === 'DUAL CITIZENSHIP' ||
            (personalInfo.citizenship === 'FILIPINO' &&
              personalInfo.personal_addt?.citizenship_status === 'byNaturalization')
          "
          class="col-12 col-md-6"
        >
          <EditabledTextField
            v-model="personalInfo.personal_addt.birth_country"
            label="COUNTRY"
            field-name="personal_addt.birth_country"
            :record-id="recordId"
            :save-handler="updateField"
          />
        </div>
        <div class="col-12 col-md-6">
          <div class="data-field">
            <span class="field-label">RELIGIOUS SECTOR</span>
            <p class="field-value">{{ personalInfo.religion || '-' }}</p>
          </div>
        </div>
        <div
          v-if="personalInfo.religion === 'OTHER RELIGIOUS AFFILIATIONS'"
          class="col-12 col-md-6"
        >
          <EditabledTextField
            :model-value="customReligion"
            label="SPECIFIED AFFILIATION"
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
import EditabledTextField from '@/components/common/EditabledTextField.vue'
import pdsService from '@/services/pdsService'

defineProps({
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
/* Section Headings */
.section-title {
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: #176b2c;
}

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
  text-transform: uppercase;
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
