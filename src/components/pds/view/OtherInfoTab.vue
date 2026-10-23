<template>
  <div class="other-info-tab">
    <div class="section-block q-mb-xl">
      <div class="questions-list q-gutter-y-md">
        <!-- Q34 -->
        <div class="q-item-view">
          <div class="q-title">
            34. Are you related by consanguinity or affinity to the appointing or recommending
            authority, or to the chief of bureau/office, or immediate supervisor:
          </div>

          <div class="row q-col-gutter-md q-mt-xs q-pl-md">
            <div class="col-12 col-md-6">
              <InlineSelectField
                v-model="otherInfo.q1"
                label="a. Within the third degree?"
                field-name="q1"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="updateField"
                :value-class="
                  otherInfo.q1 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
                "
              />
            </div>

            <div class="col-12 col-md-6">
              <InlineSelectField
                v-model="otherInfo.q11"
                label="b. Within the fourth degree (for LGU Career Employees)?"
                field-name="q11"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="(val, ctx) => updateQuestionWithDetails(val, ctx, 'r1')"
                :value-class="
                  otherInfo.q11 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
                "
              />

              <div v-if="otherInfo.q11 === 'YES'" class="q-mt-sm">
                <InlineTextField
                  v-model="otherInfo.r11"
                  label="Details"
                  field-name="r1"
                  :record-id="recordId"
                  :save-handler="updateField"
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
              <InlineSelectField
                v-model="otherInfo.q4"
                label="a. Have you ever been found guilty of any administrative offense?"
                field-name="q4"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="(val, ctx) => updateQuestionWithDetails(val, ctx, 'r4')"
                :value-class="
                  otherInfo.q4 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
                "
              />
              <div v-if="otherInfo.q4 === 'YES'" class="q-mt-sm">
                <InlineTextField
                  v-model="otherInfo.r4"
                  label="Details"
                  field-name="r2"
                  :record-id="recordId"
                  :save-handler="updateField"
                />
              </div>
            </div>

            <div class="col-12 col-md-6">
              <InlineSelectField
                v-model="otherInfo.q7"
                label="b. Have you been criminally charged before any court?"
                field-name="q7"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="
                  (val, ctx) =>
                    updateQuestionWithDetails(val, ctx, ['r7', 'personal_addt.date_filed'])
                "
                :value-class="
                  otherInfo.q7 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
                "
              />
              <div v-if="otherInfo.q7 === 'YES'" class="q-mt-sm row q-col-gutter-sm">
                <div class="col-12 col-sm-6">
                  <InlineTextField
                    v-model="otherInfo.r7"
                    label="Status"
                    field-name="r7"
                    :record-id="recordId"
                    :save-handler="updateField"
                  />
                </div>
                <div class="col-12 col-sm-6">
                  <InlineDateField
                    v-model="otherInfo.personal_addt.date_filed"
                    label="Date Filed"
                    field-name="personal_addt.date_filed"
                    :record-id="recordId"
                    :save-handler="updateField"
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
            <InlineSelectField
              v-model="otherInfo.q3"
              label="Answer"
              field-name="q3"
              :options="YES_NO_OPTIONS"
              :record-id="recordId"
              :save-handler="(val, ctx) => updateQuestionWithDetails(val, ctx, 'r3')"
              :value-class="
                otherInfo.q3 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
              "
            />
            <div v-if="otherInfo.q3 === 'YES'" class="q-mt-sm">
              <InlineTextField
                v-model="otherInfo.r3"
                label="Details"
                field-name="r3"
                :record-id="recordId"
                :save-handler="updateField"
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
            <InlineSelectField
              v-model="otherInfo.q5"
              label="Answer"
              field-name="q5"
              :options="YES_NO_OPTIONS"
              :record-id="recordId"
              :save-handler="(val, ctx) => updateQuestionWithDetails(val, ctx, 'r5')"
              :value-class="
                otherInfo.q5 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
              "
            />
            <div v-if="otherInfo.q5 === 'YES'" class="q-mt-sm">
              <InlineTextField
                v-model="otherInfo.r5"
                label="Details"
                field-name="r5"
                :record-id="recordId"
                :save-handler="updateField"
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
              <InlineSelectField
                v-model="otherInfo.q6"
                label="a. Candidate in any national or local election in the last year?"
                field-name="q6"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="(val, ctx) => updateQuestionWithDetails(val, ctx, 'r6')"
                :value-class="
                  otherInfo.q6 === 'YES' ? 'text-positive text-weight-bold' : 'text-negative'
                "
              />
              <div v-if="otherInfo.q6 === 'YES'" class="q-mt-sm">
                <InlineTextField
                  v-model="otherInfo.r6"
                  label="Details"
                  field-name="r6"
                  :record-id="recordId"
                  :save-handler="updateField"
                />
              </div>
            </div>

            <div class="col-12 col-md-6">
              <InlineSelectField
                v-model="otherInfo.personal_addt.local"
                label="b. Have you resigned from the government service during the three (3)-month period before the last election to promote/actively campaign for a national or local candidate?"
                field-name="personal_addt.local"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="
                  (val, ctx) => updateQuestionWithDetails(val, ctx, 'personal_addt.localdetails')
                "
                :value-class="
                  otherInfo.personal_addt?.local === 'YES'
                    ? 'text-positive text-weight-bold'
                    : 'text-negative'
                "
              />
              <div v-if="otherInfo.personal_addt?.local === 'YES'" class="q-mt-sm">
                <InlineTextField
                  v-model="otherInfo.personal_addt.localdetails"
                  label="Details"
                  field-name="personal_addt.localdetails"
                  :record-id="recordId"
                  :save-handler="updateField"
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
            <InlineSelectField
              v-model="otherInfo.personal_addt.country"
              label="Answer"
              field-name="personal_addt.country"
              :options="[
                { label: 'YES', value: '1' },
                { label: 'NO', value: '0' },
              ]"
              emit-value
              map-options
              :record-id="recordId"
              :save-handler="
                (val, ctx) => updateQuestionWithDetails(val, ctx, 'personal_addt.countrydetails')
              "
              :value-class="
                otherInfo.personal_addt.country == '1'
                  ? 'text-positive text-weight-bold'
                  : 'text-negative'
              "
            />
            <div v-if="otherInfo.personal_addt.country == '1'" class="q-mt-sm">
              <InlineTextField
                v-model="otherInfo.personal_addt.countrydetails"
                label="Country"
                field-name="personal_addt.countrydetails"
                :record-id="recordId"
                :save-handler="updateField"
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
              <InlineSelectField
                v-model="otherInfo.personal_addt.ip"
                label="a. Indigenous Group Member?"
                field-name="personal_addt.ip"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="
                  (val, ctx) => updateQuestionWithDetails(val, ctx, 'personal_addt.ipr')
                "
                :value-class="
                  otherInfo.personal_addt?.ip === 'YES'
                    ? 'text-positive text-weight-bold'
                    : 'text-negative'
                "
              />
              <div v-if="otherInfo.personal_addt?.ip === 'YES'" class="q-mt-sm">
                <InlineSelectField
                  v-model="otherInfo.personal_addt.ipr"
                  label="Indigenous Group"
                  field-name="personal_addt.ipr"
                  :options="INDIGENOUS_OPTIONS"
                  :record-id="recordId"
                  :save-handler="updateField"
                />
              </div>
            </div>

            <div class="col-12 col-md-4">
              <InlineSelectField
                v-model="otherInfo.personal_addt.pwd"
                label="b. Person with Disability (PWD)?"
                field-name="personal_addt.pwd"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
                :save-handler="updatePwdQuestion"
                :value-class="
                  otherInfo.personal_addt?.pwd === 'YES'
                    ? 'text-positive text-weight-bold'
                    : 'text-negative'
                "
              />
              <div v-if="otherInfo.personal_addt?.pwd === 'YES'" class="q-mt-sm q-pl-xs">
                <InlineFieldWrapper
                  label="Types of Disabilities:"
                  field-name="pwd"
                  :record-id="recordId"
                  :model-value="JSON.stringify(otherInfo.pwd)"
                  :display-value="displayPwdTypes"
                  :save-handler="savePwdGroup"
                  @start-edit="initDraftPwd"
                >
                  <template #display>
                    <div class="col q-pt-xs" v-if="selectedPwdTypesList.length">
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
                    <p v-else class="field-value col">-</p>
                  </template>
                  <template #edit="{ updateDraftValue, saving, handleSave, cancelEditing }">
                    <div class="q-mt-sm">
                      <div class="row q-col-gutter-xs items-stretch">
                        <div
                          v-for="field in PWD_FIELDS"
                          :key="field.key"
                          class="col-12 col-sm-6 col-md-12 col-xl-6"
                        >
                          <q-checkbox
                            v-model="draftPwd[field.key]"
                            true-value="1"
                            false-value="0"
                            :label="field.label"
                            dense
                            class="full-height"
                            @update:model-value="updateDraftValue(JSON.stringify(draftPwd))"
                          />
                        </div>
                        <div
                          class="col-12 col-sm-6 col-md-12 col-xl-6 row items-center justify-end q-gutter-x-sm"
                        >
                          <q-btn
                            flat
                            round
                            dense
                            icon="check"
                            size="sm"
                            color="positive"
                            :loading="saving"
                            @click.stop="handleSave"
                          />
                          <q-btn
                            flat
                            round
                            dense
                            icon="close"
                            size="sm"
                            color="negative"
                            :disable="saving"
                            @click.stop="cancelEditing"
                          />
                        </div>
                      </div>
                    </div>
                  </template>
                </InlineFieldWrapper>
              </div>
            </div>

            <div class="col-12 col-md-4">
              <InlineSelectField
                v-model="otherInfo.personal_addt.solo_p"
                label="c. Solo Parent?"
                field-name="personal_addt.solo_p"
                :options="YES_NO_OPTIONS"
                :record-id="recordId"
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
import { ref, computed } from 'vue'
import InlineSelectField from '@/components/common/InlineSelectField.vue'
import InlineTextField from '@/components/common/InlineTextField.vue'
import InlineDateField from '@/components/common/InlineDateField.vue'
import InlineFieldWrapper from '@/components/common/base/InlineFieldWrapper.vue'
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

const PWD_FIELDS = [
  { key: 'psychosocial', label: 'Psychosocial Disability' },
  { key: 'chronic', label: 'Disability Caused by Chronic Illness' },
  { key: 'learning', label: 'Learning Disability' },
  { key: 'mental', label: 'Mental Disability' },
  { key: 'visual', label: 'Visual Disability' },
  { key: 'orthopedic', label: 'Orthopedic Disability' },
  { key: 'communication', label: 'Communication Disability' },
]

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

async function updateQuestionWithDetails(val, { recordId, fieldName }, detailFields) {
  if (!recordId) return
  let payload = buildPayload(val, fieldName)

  if ((val === 'NO' || val === '0' || val === 0) && detailFields) {
    const fields = Array.isArray(detailFields) ? detailFields : [detailFields]
    fields.forEach((field) => {
      if (field.includes('.')) {
        const [parent, child] = field.split('.')
        payload[parent] = payload[parent] || {}
        payload[parent][child] = ''
        if (props.otherInfo[parent]) props.otherInfo[parent][child] = ''
      } else {
        payload[field] = ''
        props.otherInfo[field] = ''
      }
    })
  }

  return await pdsService.update(recordId, payload)
}

async function updatePwdQuestion(val, { recordId, fieldName }) {
  if (!recordId) return
  let payload = buildPayload(val, fieldName)

  if (val === 'NO') {
    payload.pwd = {}
    if (!props.otherInfo.pwd) props.otherInfo.pwd = {}

    PWD_FIELDS.forEach((field) => {
      payload.pwd[field.key] = '0'
      props.otherInfo.pwd[field.key] = '0'
    })
  }

  return await pdsService.update(recordId, payload)
}

const draftPwd = ref({})

function initDraftPwd() {
  draftPwd.value = { ...(props.otherInfo.pwd || {}) }
}

const selectedPwdTypesList = computed(() => {
  const pwd = props.otherInfo.pwd
  if (!pwd) return []
  return PWD_FIELDS.filter((f) => pwd[f.key] === '1').map((f) => f.label)
})

const displayPwdTypes = computed(() => {
  return selectedPwdTypesList.value.length ? selectedPwdTypesList.value.join(', ') : '-'
})

async function savePwdGroup(val, { recordId }) {
  if (!recordId) return

  const payload = {
    pwd: { ...draftPwd.value },
  }

  const result = await pdsService.update(recordId, payload)

  props.otherInfo.pwd = { ...draftPwd.value }

  return result
}
</script>

<style scoped>
.q-title {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.4;
}

.field-value {
  font-size: 14px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
}
</style>
