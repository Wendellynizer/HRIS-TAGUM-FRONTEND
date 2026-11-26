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
              <InlineSelectField
                v-model="otherInfo.q1"
                label="a. Within the third degree?"
                field-name="q1"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :max-width="SELECT_MAX_WIDTH"
                :save-handler="updateField"
                :value-class="
                  otherInfo.q1 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
                "
              />
            </div>

            <div class="col-12 col-md-6">
              <OtherInfoQuestionGroup
                v-model="otherInfo.q11"
                label="b. Within the fourth degree (for LGU Career Employees)?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="() => ({ detail: otherInfo.r11 || '' })"
                :save-handler="
                  (answer, details) =>
                    saveTextQuestion({
                      answerKey: 'q11',
                      answer,
                      payloadDetailKey: 'r1',
                      localDetailKey: 'r11',
                      detailValue: details.detail,
                    })
                "
              >
                <template #display-details>
                  <span class="field-label">Details</span>
                  <div class="value-row">
                    <p class="field-value">{{ otherInfo.r11 || '-' }}</p>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving, handleSave }">
                  <span class="field-label">Details</span>
                  <q-input
                    :model-value="draftDetails.detail"
                    dense
                    outlined
                    hide-bottom-space
                    :disable="saving"
                    @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                    @keydown.enter.prevent="handleSave"
                  />
                </template>
              </OtherInfoQuestionGroup>
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Q35 -->
        <div class="q-item-view">
          <div class="q-title">35. Administrative & Criminal Inquiries:</div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <OtherInfoQuestionGroup
                v-model="otherInfo.q4"
                label="a. Have you ever been found guilty of any administrative offense?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="() => ({ detail: otherInfo.r4 || '' })"
                :save-handler="
                  (answer, details) =>
                    saveTextQuestion({
                      answerKey: 'q4',
                      answer,
                      payloadDetailKey: 'r2',
                      localDetailKey: 'r4',
                      detailValue: details.detail,
                    })
                "
              >
                <template #display-details>
                  <span class="field-label">Details</span>
                  <div class="value-row">
                    <p class="field-value">{{ otherInfo.r4 || '-' }}</p>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving, handleSave }">
                  <span class="field-label">Details</span>
                  <q-input
                    :model-value="draftDetails.detail"
                    dense
                    outlined
                    hide-bottom-space
                    :disable="saving"
                    @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                    @keydown.enter.prevent="handleSave"
                  />
                </template>
              </OtherInfoQuestionGroup>
            </div>

            <div class="col-12 col-md-6">
              <OtherInfoQuestionGroup
                v-model="otherInfo.q7"
                label="b. Have you been criminally charged before any court?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="
                  () => ({
                    status: otherInfo.r7 || '',
                    dateFiled: otherInfo.personal_addt?.date_filed || '',
                  })
                "
                :save-handler="saveCriminalChargeQuestion"
              >
                <template #display-details>
                  <div class="row q-col-gutter-sm">
                    <div class="col-12 col-sm-6">
                      <span class="field-label">Status</span>
                      <div class="value-row">
                        <p class="field-value">{{ otherInfo.r7 || '-' }}</p>
                      </div>
                    </div>
                    <div class="col-12 col-sm-6">
                      <span class="field-label">Date Filed</span>
                      <div class="value-row">
                        <p class="field-value">
                          {{ formatDateDisplay(otherInfo.personal_addt?.date_filed) }}
                        </p>
                      </div>
                    </div>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving, handleSave }">
                  <div class="row q-col-gutter-sm">
                    <div class="col-12 col-sm-6">
                      <span class="field-label">Status</span>
                      <q-input
                        :model-value="draftDetails.status"
                        dense
                        outlined
                        hide-bottom-space
                        :disable="saving"
                        @update:model-value="(val) => (draftDetails.status = toUpper(val))"
                        @keydown.enter.prevent="handleSave"
                      />
                    </div>
                    <div class="col-12 col-sm-6">
                      <span class="field-label">Date Filed</span>
                      <q-input
                        v-model="draftDetails.dateFiled"
                        type="date"
                        dense
                        outlined
                        hide-bottom-space
                        :disable="saving"
                        @keydown.enter.prevent="handleSave"
                      />
                    </div>
                  </div>
                </template>
              </OtherInfoQuestionGroup>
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
            <OtherInfoQuestionGroup
              v-model="otherInfo.q3"
              label="Answer"
              :max-width="FIELD_MAX_WIDTH"
              :select-max-width="SELECT_MAX_WIDTH"
              :init-draft="() => ({ detail: otherInfo.r3 || '' })"
              :save-handler="
                (answer, details) =>
                  saveTextQuestion({
                    answerKey: 'q3',
                    answer,
                    payloadDetailKey: 'r3',
                    localDetailKey: 'r3',
                    detailValue: details.detail,
                  })
              "
            >
              <template #display-details>
                <span class="field-label">Details</span>
                <div class="value-row">
                  <p class="field-value">{{ otherInfo.r3 || '-' }}</p>
                </div>
              </template>
              <template #edit-details="{ draftDetails, saving, handleSave }">
                <span class="field-label">Details</span>
                <q-input
                  :model-value="draftDetails.detail"
                  dense
                  outlined
                  hide-bottom-space
                  :disable="saving"
                  @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                  @keydown.enter.prevent="handleSave"
                />
              </template>
            </OtherInfoQuestionGroup>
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
            <OtherInfoQuestionGroup
              v-model="otherInfo.q5"
              label="Answer"
              :max-width="FIELD_MAX_WIDTH"
              :select-max-width="SELECT_MAX_WIDTH"
              :init-draft="() => ({ detail: otherInfo.r5 || '' })"
              :save-handler="
                (answer, details) =>
                  saveTextQuestion({
                    answerKey: 'q5',
                    answer,
                    payloadDetailKey: 'r5',
                    localDetailKey: 'r5',
                    detailValue: details.detail,
                  })
              "
            >
              <template #display-details>
                <span class="field-label">Details</span>
                <div class="value-row">
                  <p class="field-value">{{ otherInfo.r5 || '-' }}</p>
                </div>
              </template>
              <template #edit-details="{ draftDetails, saving, handleSave }">
                <span class="field-label">Details</span>
                <q-input
                  :model-value="draftDetails.detail"
                  dense
                  outlined
                  hide-bottom-space
                  :disable="saving"
                  @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                  @keydown.enter.prevent="handleSave"
                />
              </template>
            </OtherInfoQuestionGroup>
          </div>
        </div>

        <q-separator />

        <!-- Q38 -->
        <div class="q-item-view">
          <div class="q-title">38. Election & Campaign Inquiries:</div>
          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <OtherInfoQuestionGroup
                v-model="otherInfo.q6"
                label="a. Candidate in any national or local election in the last year?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="() => ({ detail: otherInfo.r6 || '' })"
                :save-handler="
                  (answer, details) =>
                    saveTextQuestion({
                      answerKey: 'q6',
                      answer,
                      payloadDetailKey: 'r6',
                      localDetailKey: 'r6',
                      detailValue: details.detail,
                    })
                "
              >
                <template #display-details>
                  <span class="field-label">Details</span>
                  <div class="value-row">
                    <p class="field-value">{{ otherInfo.r6 || '-' }}</p>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving, handleSave }">
                  <span class="field-label">Details</span>
                  <q-input
                    :model-value="draftDetails.detail"
                    dense
                    outlined
                    hide-bottom-space
                    :disable="saving"
                    @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                    @keydown.enter.prevent="handleSave"
                  />
                </template>
              </OtherInfoQuestionGroup>
            </div>

            <div class="col-12 col-md-6">
              <OtherInfoQuestionGroup
                v-model="otherInfo.personal_addt.local"
                label="b. Have you resigned from the government service during the three (3)-month period before the last election to promote/actively campaign for a national or local candidate?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="() => ({ detail: otherInfo.personal_addt?.localdetails || '' })"
                :save-handler="
                  (answer, details) =>
                    savePersonalAddtQuestion({
                      answerKey: 'local',
                      answer,
                      detailKey: 'localdetails',
                      detailValue: details.detail,
                    })
                "
              >
                <template #display-details>
                  <span class="field-label">Details</span>
                  <div class="value-row">
                    <p class="field-value">{{ otherInfo.personal_addt?.localdetails || '-' }}</p>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving, handleSave }">
                  <span class="field-label">Details</span>
                  <q-input
                    :model-value="draftDetails.detail"
                    dense
                    outlined
                    hide-bottom-space
                    :disable="saving"
                    @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                    @keydown.enter.prevent="handleSave"
                  />
                </template>
              </OtherInfoQuestionGroup>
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
            <OtherInfoQuestionGroup
              v-model="otherInfo.personal_addt.country"
              label="Answer"
              :max-width="FIELD_MAX_WIDTH"
              :select-max-width="SELECT_MAX_WIDTH"
              :options="[
                { label: 'YES', value: '1' },
                { label: 'NO', value: '0' },
              ]"
              emit-value
              map-options
              yes-value="1"
              :init-draft="() => ({ detail: otherInfo.personal_addt?.countrydetails || '' })"
              :save-handler="
                (answer, details) =>
                  savePersonalAddtQuestion({
                    answerKey: 'country',
                    answer,
                    detailKey: 'countrydetails',
                    detailValue: details.detail,
                    yesValue: '1',
                  })
              "
            >
              <template #display-details>
                <span class="field-label">Country</span>
                <div class="value-row">
                  <p class="field-value">{{ otherInfo.personal_addt?.countrydetails || '-' }}</p>
                </div>
              </template>
              <template #edit-details="{ draftDetails, saving, handleSave }">
                <span class="field-label">Country</span>
                <q-input
                  :model-value="draftDetails.detail"
                  dense
                  outlined
                  hide-bottom-space
                  :disable="saving"
                  @update:model-value="(val) => (draftDetails.detail = toUpper(val))"
                  @keydown.enter.prevent="handleSave"
                />
              </template>
            </OtherInfoQuestionGroup>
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
              <OtherInfoQuestionGroup
                v-model="otherInfo.personal_addt.ip"
                label="a. Indigenous Group Member?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="() => ({ detail: otherInfo.personal_addt?.ipr || '' })"
                :save-handler="
                  (answer, details) =>
                    savePersonalAddtQuestion({
                      answerKey: 'ip',
                      answer,
                      detailKey: 'ipr',
                      detailValue: details.detail,
                    })
                "
              >
                <template #display-details>
                  <span class="field-label">Indigenous Group</span>
                  <div class="value-row">
                    <p class="field-value">{{ otherInfo.personal_addt?.ipr || '-' }}</p>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving }">
                  <span class="field-label">Indigenous Group</span>
                  <q-select
                    v-model="draftDetails.detail"
                    :options="INDIGENOUS_OPTIONS"
                    dense
                    outlined
                    hide-bottom-space
                    :disable="saving"
                  />
                </template>
              </OtherInfoQuestionGroup>
            </div>

            <div class="col-12 col-md-4">
              <OtherInfoQuestionGroup
                v-model="otherInfo.personal_addt.pwd"
                label="b. Person with Disability (PWD)?"
                :max-width="FIELD_MAX_WIDTH"
                :select-max-width="SELECT_MAX_WIDTH"
                :init-draft="initPwdDraft"
                :save-handler="savePwdQuestion"
              >
                <template #display-details>
                  <span class="field-label">Types of Disabilities:</span>
                  <div class="value-row q-pt-xs" v-if="selectedPwdTypesList.length">
                    <div class="row q-col-gutter-xs items-stretch">
                      <div
                        v-for="(type, idx) in selectedPwdTypesList"
                        :key="idx"
                        class="col-12 col-sm-6 col-md-12 col-xl-6 flex items-center"
                      >
                        <div class="row no-wrap items-start">
                          <span class="text-body2 text-grey-9" style="line-height: 1.2">{{
                            type
                          }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-else class="value-row">
                    <p class="field-value">-</p>
                  </div>
                </template>
                <template #edit-details="{ draftDetails, saving }">
                  <span class="field-label">Types of Disabilities:</span>
                  <div class="q-mt-xs q-pl-xs">
                    <div class="row q-col-gutter-xs items-stretch">
                      <div
                        v-for="field in PWD_FIELDS"
                        :key="field.key"
                        class="col-12 col-sm-6 col-md-12 col-xl-6"
                      >
                        <q-checkbox
                          v-model="draftDetails[field.key]"
                          true-value="1"
                          false-value="0"
                          :label="field.label"
                          dense
                          :disable="saving"
                          class="full-height"
                        />
                      </div>
                    </div>
                  </div>
                </template>
              </OtherInfoQuestionGroup>
            </div>

            <div class="col-12 col-md-4">
              <InlineSelectField
                v-model="otherInfo.personal_addt.solo_p"
                label="c. Solo Parent?"
                field-name="personal_addt.solo_p"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :max-width="SELECT_MAX_WIDTH"
                :save-handler="updateField"
                :value-class="
                  otherInfo.personal_addt?.solo_p === 'YES'
                    ? 'text-positive text-weight-bold'
                    : 'text-negative'
                "
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { date } from 'quasar'
import InlineSelectField from '@/components/common/InlineSelectField.vue'
import OtherInfoQuestionGroup from '@/components/pds/view/OtherInfoQuestionGroup.vue'
import pdsService from '@/services/pdsService'
import { YES_NO_OPTIONS, INDIGENOUS_OPTIONS } from '@/constants/pdsOptions'

const props = defineProps({
  recordId: {
    type: [String, Number],
    default: null,
  },
  otherInfo: {
    type: Object,
    required: true,
  },
})

const SELECT_MAX_WIDTH = '220px'
const FIELD_MAX_WIDTH = '300px'

const PWD_FIELDS = [
  { key: 'psychosocial', label: 'Psychosocial Disability' },
  { key: 'chronic', label: 'Disability Caused by Chronic Illness' },
  { key: 'learning', label: 'Learning Disability' },
  { key: 'mental', label: 'Mental Disability' },
  { key: 'visual', label: 'Visual Disability' },
  { key: 'orthopedic', label: 'Orthopedic Disability' },
  { key: 'communication', label: 'Communication Disability' },
]

function toUpper(val) {
  return typeof val === 'string' ? val.toUpperCase() : val
}

function formatDateDisplay(val) {
  if (!val) return '-'
  return date.formatDate(val, 'MMMM D, YYYY')
}

function buildPayload(val, fieldName) {
  if (fieldName.includes('.')) {
    const [parent, child] = fieldName.split('.')
    return { [parent]: { [child]: val } }
  }
  return { [fieldName]: val }
}

async function updateField(val, { recordId, fieldName }) {
  if (!recordId) return
  return await pdsService.update(recordId, buildPayload(val, fieldName))
}

async function commitUpdate(payload) {
  if (!props.recordId) return
  return await pdsService.update(props.recordId, payload)
}

async function saveTextQuestion({
  answerKey,
  answer,
  payloadDetailKey,
  localDetailKey,
  detailValue,
}) {
  const normalizedDetail = answer === 'YES' ? detailValue || '' : ''
  const payload = {
    [answerKey]: answer,
    [payloadDetailKey]: normalizedDetail,
  }
  await commitUpdate(payload)

  props.otherInfo[answerKey] = answer
  props.otherInfo[localDetailKey] = normalizedDetail
  if (payloadDetailKey !== localDetailKey && payloadDetailKey in props.otherInfo) {
    props.otherInfo[payloadDetailKey] = normalizedDetail
  }
}

async function saveCriminalChargeQuestion(answer, details) {
  const isYes = answer === 'YES'
  const status = isYes ? details.status || '' : ''
  const dateFiled = isYes ? details.dateFiled || '' : ''
  const payload = {
    q7: answer,
    r7: status,
    personal_addt: {
      date_filed: dateFiled,
    },
  }
  await commitUpdate(payload)

  props.otherInfo.q7 = answer
  props.otherInfo.r7 = status
  if (!props.otherInfo.personal_addt) props.otherInfo.personal_addt = {}
  props.otherInfo.personal_addt.date_filed = dateFiled
}

async function savePersonalAddtQuestion({
  answerKey,
  answer,
  detailKey,
  detailValue,
  yesValue = 'YES',
}) {
  const isYes = String(answer) === String(yesValue)
  const normalizedDetail = isYes ? detailValue || '' : ''
  const payload = {
    personal_addt: {
      [answerKey]: answer,
      [detailKey]: normalizedDetail,
    },
  }
  await commitUpdate(payload)

  if (!props.otherInfo.personal_addt) props.otherInfo.personal_addt = {}
  props.otherInfo.personal_addt[answerKey] = answer
  props.otherInfo.personal_addt[detailKey] = normalizedDetail
}

function initPwdDraft() {
  const draft = {}
  PWD_FIELDS.forEach((field) => {
    draft[field.key] = props.otherInfo.pwd?.[field.key] === '1' ? '1' : '0'
  })
  return draft
}

const selectedPwdTypesList = computed(() => {
  const pwd = props.otherInfo.pwd
  if (!pwd) return []
  return PWD_FIELDS.filter((f) => pwd[f.key] === '1').map((f) => f.label)
})

async function savePwdQuestion(answer, details) {
  const isYes = answer === 'YES'
  const pwdPayload = {}
  PWD_FIELDS.forEach((field) => {
    pwdPayload[field.key] = isYes && details[field.key] === '1' ? '1' : '0'
  })

  const payload = {
    personal_addt: { pwd: answer },
    pwd: pwdPayload,
  }
  await commitUpdate(payload)

  if (!props.otherInfo.personal_addt) props.otherInfo.personal_addt = {}
  props.otherInfo.personal_addt.pwd = answer
  props.otherInfo.pwd = { ...pwdPayload }
}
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
</style>
