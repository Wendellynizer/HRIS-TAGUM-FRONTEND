<template>
  <div class="other-info-tab">
    <div class="section-block q-mb-xl">
      <div class="questions-list q-gutter-y-md">
        <!-- Q34 -->
        <div class="q-item-view">
          <div class="q-title">
            34. Are you related by consanguinity or affinity to the appointing or recommending
            authority, or to the chief of bureau or office or to the person who has immediate
            supervision over you in the Office, Bureau or Department where you will be apppointed,
          </div>

          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <EditableSelectField
                :model-value="otherInfo.q1"
                label="a. Within the third degree?"
                field-name="q1"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('q1')"
              />
            </div>

            <div class="col-12 col-md-6">
              <EditableSelectField
                :model-value="otherInfo.q11"
                label="b. Within the fourth degree (for LGU Career Employees)?"
                field-name="q11"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('q11')"
                @change="({ value }) => clearIfNotYes(value, ['r11'])"
              />
              <div v-if="isYes('q11')" class="q-mt-xs" :style="{ maxWidth: FIELD_MAX_WIDTH }">
                <EditableTextField
                  :model-value="otherInfo.r11"
                  label="Details"
                  field-name="r11"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q35 -->
        <div class="q-item-view">
          <div class="q-title">35. Administrative & Criminal Inquiries:</div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <EditableSelectField
                :model-value="otherInfo.q4"
                label="a. Have you ever been found guilty of any administrative offense?"
                field-name="q4"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('q4')"
                @change="({ value }) => clearIfNotYes(value, ['r4'])"
              />
              <div v-if="isYes('q4')" class="q-mt-xs" :style="{ maxWidth: FIELD_MAX_WIDTH }">
                <EditableTextField
                  :model-value="otherInfo.r4"
                  label="Details"
                  field-name="r4"
                  required
                />
              </div>
            </div>

            <div class="col-12 col-md-6">
              <EditableSelectField
                :model-value="otherInfo.q7"
                label="b. Have you been criminally charged before any court?"
                field-name="q7"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('q7')"
                @change="({ value }) => clearIfNotYes(value, ['r7', 'personal_addt.date_filed'])"
              />
              <div v-if="isYes('q7')" class="row q-col-gutter-sm q-mt-xs">
                <div class="col-12 col-sm-6">
                  <EditableTextField
                    :model-value="otherInfo.r7"
                    label="Status"
                    field-name="r7"
                    required
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <EditableDateField
                    :model-value="otherInfo.personal_addt?.date_filed"
                    label="Date Filed"
                    field-name="personal_addt.date_filed"
                    max-width="100%"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q36 -->
        <div class="q-item-view">
          <div class="q-title">
            36. Have you ever been convicted of any crime or violation of any law, decree, ordinance
            or regulation?
          </div>
          <div class="q-mt-xs q-pl-md">
            <EditableSelectField
              :model-value="otherInfo.q3"
              label="Answer"
              field-name="q3"
              :options="YES_NO_OPTIONS"
              :max-width="SELECT_MAX_WIDTH"
              :value-class="yesNoClass('q3')"
              @change="({ value }) => clearIfNotYes(value, ['r3'])"
            />
            <div v-if="isYes('q3')" class="q-mt-xs" :style="{ maxWidth: FIELD_MAX_WIDTH }">
              <EditableTextField
                :model-value="otherInfo.r3"
                label="Details"
                field-name="r3"
                required
              />
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q37 -->
        <div class="q-item-view">
          <div class="q-title">
            37. Have you ever been separated from the service (resignation, dismissal, dropped,
            phased out, etc.)?
          </div>
          <div class="q-mt-xs q-pl-md">
            <EditableSelectField
              :model-value="otherInfo.q5"
              label="Answer"
              field-name="q5"
              :options="YES_NO_OPTIONS"
              :max-width="SELECT_MAX_WIDTH"
              :value-class="yesNoClass('q5')"
              @change="({ value }) => clearIfNotYes(value, ['r5'])"
            />
            <div v-if="isYes('q5')" class="q-mt-xs" :style="{ maxWidth: FIELD_MAX_WIDTH }">
              <EditableTextField
                :model-value="otherInfo.r5"
                label="Details"
                field-name="r5"
                required
              />
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q38 -->
        <div class="q-item-view">
          <div class="q-title">38. Election & Campaign Inquiries:</div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <EditableSelectField
                :model-value="otherInfo.q6"
                label="a. Candidate in any national or local election in the last year?"
                field-name="q6"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('q6')"
                @change="({ value }) => clearIfNotYes(value, ['r6'])"
              />
              <div v-if="isYes('q6')" class="q-mt-xs" :style="{ maxWidth: FIELD_MAX_WIDTH }">
                <EditableTextField
                  :model-value="otherInfo.r6"
                  label="Details"
                  field-name="r6"
                  required
                />
              </div>
            </div>

            <div class="col-12 col-md-6">
              <EditableSelectField
                :model-value="toBinaryValue(otherInfo.personal_addt?.local)"
                label="b. Have you resigned from the government service during the three (3)-month period before the last election to promote/actively campaign for a national or local candidate?"
                field-name="personal_addt.local"
                :options="BINARY_YES_NO_OPTIONS"
                option-label="label"
                option-value="value"
                emit-value
                map-options
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('personal_addt.local', '1')"
                @change="({ value }) => clearIfNotYes(value, ['personal_addt.localdetails'], '1')"
              />
              <div
                v-if="isYes('personal_addt.local', '1')"
                class="q-mt-xs"
                :style="{ maxWidth: FIELD_MAX_WIDTH }"
              >
                <EditableTextField
                  :model-value="otherInfo.personal_addt?.localdetails"
                  label="Details"
                  field-name="personal_addt.localdetails"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q39 -->
        <div class="q-item-view">
          <div class="q-title">
            39. Have you acquired the status of an immigrant or permanent resident of another
            country?
          </div>
          <div class="q-mt-xs q-pl-md">
            <EditableSelectField
              :model-value="toBinaryValue(otherInfo.personal_addt?.country)"
              label="Answer"
              field-name="personal_addt.country"
              :options="BINARY_YES_NO_OPTIONS"
              option-label="label"
              option-value="value"
              emit-value
              map-options
              :max-width="SELECT_MAX_WIDTH"
              :value-class="yesNoClass('personal_addt.country', '1')"
              @change="({ value }) => clearIfNotYes(value, ['personal_addt.countrydetails'], '1')"
            />
            <div
              v-if="isYes('personal_addt.country', '1')"
              class="q-mt-xs"
              :style="{ maxWidth: FIELD_MAX_WIDTH }"
            >
              <EditableTextField
                :model-value="otherInfo.personal_addt?.countrydetails"
                label="Country"
                field-name="personal_addt.countrydetails"
                required
              />
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q40 -->
        <div class="q-item-view">
          <div class="q-title">
            40. Statutory Welfare & Protections (RA 8371 / RA 7277 / RA 8972):
          </div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-4">
              <EditableSelectField
                :model-value="otherInfo.personal_addt?.ip"
                label="a. Indigenous Group Member?"
                field-name="personal_addt.ip"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('personal_addt.ip')"
                @change="({ value }) => clearIfNotYes(value, ['personal_addt.ipr'])"
              />
              <div
                v-if="isYes('personal_addt.ip')"
                class="q-mt-xs"
                :style="{ maxWidth: FIELD_MAX_WIDTH }"
              >
                <EditableSelectField
                  :model-value="otherInfo.personal_addt?.ipr"
                  label="Indigenous Group"
                  field-name="personal_addt.ipr"
                  :options="INDIGENOUS_OPTIONS"
                  :max-width="FIELD_MAX_WIDTH"
                  required
                />
              </div>
            </div>

            <div class="col-12 col-md-4">
              <EditableSelectField
                :model-value="otherInfo.personal_addt?.pwd"
                label="b. Person with Disability (PWD)?"
                field-name="personal_addt.pwd"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('personal_addt.pwd')"
                @change="({ value }) => onPwdAnswerChange(value)"
              />

              <div v-if="isYes('personal_addt.pwd')" class="q-mt-xs">
                <div class="row items-center no-wrap q-gutter-xs">
                  <span class="field-label">Types of Disabilities:</span>
                  <span v-if="isEditing" class="required-mark" title="Required">*</span>
                </div>
                <div
                  v-if="isEditing"
                  class="q-mt-xs q-pa-xs rounded-borders"
                  :class="{ 'pwd-error': hasPwdError }"
                >
                  <div class="row q-col-gutter-xs items-stretch">
                    <div
                      v-for="field in PWD_FIELDS"
                      :key="field.key"
                      class="col-12 col-sm-6 col-md-12 col-xl-6"
                    >
                      <q-checkbox
                        :model-value="getPwdValue(field.key)"
                        true-value="1"
                        false-value="0"
                        :label="field.label"
                        dense
                        :disable="isDisabled"
                        class="full-height"
                        @update:model-value="(val) => setPwdValue(field.key, val)"
                      />
                    </div>
                  </div>
                </div>
                <div v-else-if="selectedPwdTypesList.length" class="value-row q-pt-xs">
                  <div class="row q-col-gutter-xs items-stretch">
                    <div
                      v-for="(type, idx) in selectedPwdTypesList"
                      :key="idx"
                      class="col-12 col-sm-6 col-md-12 col-xl-6 flex items-center"
                    >
                      <span class="text-body2 text-grey-9" style="line-height: 1.2">
                        {{ type }}
                      </span>
                    </div>
                  </div>
                </div>
                <div v-else class="value-row">
                  <p class="field-value">-</p>
                </div>

                <div class="q-mt-xs" :style="{ maxWidth: FIELD_MAX_WIDTH }">
                  <EditableTextField
                    :model-value="otherInfo.personal_addt?.pwd_id"
                    label="PWD ID No."
                    field-name="personal_addt.pwd_id"
                    mask="##-####-###-#######"
                    mono
                    required
                  />
                </div>
              </div>
            </div>

            <div class="col-12 col-md-4">
              <EditableSelectField
                :model-value="otherInfo.personal_addt?.solo_p"
                label="c. Solo Parent?"
                field-name="personal_addt.solo_p"
                :options="YES_NO_OPTIONS"
                :max-width="SELECT_MAX_WIDTH"
                :value-class="yesNoClass('personal_addt.solo_p')"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, watch, onBeforeUnmount } from 'vue'
import EditableTextField from '@/components/common/EditableTextField.vue'
import EditableDateField from '@/components/common/EditableDateField.vue'
import EditableSelectField from '@/components/common/EditableSelectField.vue'
import { EDITABLE_DRAFT_KEY } from '@/composables/useEditableDraft'
import { YES_NO_OPTIONS, INDIGENOUS_OPTIONS } from '@/constants/pdsOptions'

const props = defineProps({
  otherInfo: {
    type: Object,
    required: true,
  },
})

const SELECT_MAX_WIDTH = '220px'
const FIELD_MAX_WIDTH = '360px'
const BINARY_YES_NO_OPTIONS = [
  { label: 'YES', value: '1' },
  { label: 'NO', value: '0' },
]

function toBinaryValue(val) {
  if (val === 1 || val === '1' || val === 'YES' || val === true) return '1'
  if (val === 0 || val === '0' || val === 'NO' || val === false) return '0'
  return ''
}

const PWD_FIELDS = [
  { key: 'psychosocial', label: 'Psychosocial Disability' },
  { key: 'chronic', label: 'Disability Caused by Chronic Illness' },
  { key: 'learning', label: 'Learning Disability' },
  { key: 'mental', label: 'Mental Disability' },
  { key: 'visual', label: 'Visual Disability' },
  { key: 'orthopedic', label: 'Orthopedic Disability' },
  { key: 'communication', label: 'Communication Disability' },
]

const draft = inject(EDITABLE_DRAFT_KEY, null)
const isEditing = computed(() => Boolean(draft?.isEditing?.value))
const isDisabled = computed(() => Boolean(draft?.isDisabled?.value))

function getNestedValue(path) {
  return path.split('.').reduce((acc, part) => acc?.[part], props.otherInfo)
}

function getFieldValue(fieldName) {
  const rawOriginal = getNestedValue(fieldName)
  const original =
    fieldName === 'personal_addt.local' || fieldName === 'personal_addt.country'
      ? toBinaryValue(rawOriginal)
      : rawOriginal
  return draft ? draft.getValue(fieldName, original) : original
}

function isYes(fieldName, yesValue = 'YES') {
  return String(getFieldValue(fieldName) ?? '') === String(yesValue)
}

function yesNoClass(fieldName, yesValue = 'YES') {
  return isYes(fieldName, yesValue) ? 'text-positive text-weight-bold' : 'text-negative'
}

function clearIfNotYes(value, detailFields, yesValue = 'YES') {
  if (!draft || String(value ?? '') === String(yesValue)) return
  detailFields.forEach((fieldName) => {
    draft.setChange(fieldName, '', getNestedValue(fieldName) ?? '')
  })
}

function getPwdValue(key) {
  const original = props.otherInfo.pwd?.[key] === '1' ? '1' : '0'
  return draft ? draft.getValue(`pwd.${key}`, original) : original
}

function setPwdValue(key, val) {
  if (!draft || isDisabled.value) return
  const original = props.otherInfo.pwd?.[key] === '1' ? '1' : '0'
  draft.setChange(`pwd.${key}`, val, original)
}

function onPwdAnswerChange(value) {
  if (!draft || value === 'YES') return
  PWD_FIELDS.forEach((field) => {
    setPwdValue(field.key, '0')
  })
  draft.setChange('personal_addt.pwd_id', '', getNestedValue('personal_addt.pwd_id') ?? '')
}

const selectedPwdTypesList = computed(() =>
  PWD_FIELDS.filter((f) => getPwdValue(f.key) === '1').map((f) => f.label),
)

const hasPwdError = computed(
  () => isEditing.value && isYes('personal_addt.pwd') && selectedPwdTypesList.value.length === 0,
)

watch(
  hasPwdError,
  (invalid) => {
    if (!draft) return
    if (invalid) {
      draft.setError('pwd', 'Required')
    } else {
      draft.clearError('pwd')
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  draft?.clearError('pwd')
})
</script>

<style scoped>
.q-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.5px;
  color: #64748b;
  padding: 0 6px;
}

.value-row {
  min-height: 32px;
  padding: 0 6px;
}

.field-value {
  font-size: 13.5px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
  line-height: 32px;
  letter-spacing: normal;
  word-break: break-word;
}

.required-mark {
  font-size: 11px;
  font-weight: 600;
  color: var(--q-negative);
  line-height: 1;
}

.pwd-error {
  border: 1px solid var(--q-negative);
}
</style>
