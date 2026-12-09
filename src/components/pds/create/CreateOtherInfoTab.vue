<template>
  <q-form ref="innerForm" @submit.prevent>
    <div v-if="modelValue && modelValue.personal_addt" class="step-other-info q-gutter-y-md">
      <div class="q-gutter-y-lg q-pt-md">
        <!-- Question 34 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            34. Are you related by consanguinity or affinity to the appointing or recommending
            authority, or to the chief of bureau or office or to the person who has immediate
            supervision over you in the Office, Bureau or Department where you will be appointed,
          </div>

          <div class="q-pl-sm q-gutter-y-sm q-mt-xs">
            <div>
              <div class="text-body2 text-grey-9">a. within the third degree?</div>
              <div class="row q-gutter-md q-my-sm items-center">
                <q-radio v-model="modelValue.q1" val="YES" label="Yes" dense />
                <q-radio v-model="modelValue.q1" val="NO" label="No" dense />
              </div>
            </div>

            <div class="q-mt-md">
              <div class="text-body2 text-grey-9">
                b. within the fourth degree (for Local Government Unit - Career Employees)?
              </div>
              <div class="row q-gutter-md q-my-sm items-center">
                <q-radio v-model="modelValue.q11" val="YES" label="Yes" dense />
                <q-radio v-model="modelValue.q11" val="NO" label="No" dense />
              </div>

              <div v-if="modelValue.q11 === 'YES'" class="q-mt-sm">
                <q-input
                  v-model="modelValue.r11"
                  outlined
                  dense
                  autofocus
                  placeholder="If YES, give details"
                  class="conditional-input upper-field"
                  @update:model-value="(val) => (modelValue.r11 = val ? val.toUpperCase() : val)"
                  :rules="[(val) => !!val || 'Field is required']"
                />
              </div>
            </div>
          </div>
        </div>

        <q-separator />

        <!-- Question 35 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            35. a. Have you ever been found guilty of any administrative offense?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q4" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.q4" val="NO" label="No" dense />
          </div>
          <div v-if="modelValue.q4 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r4"
              outlined
              dense
              autofocus
              placeholder="If YES, give details"
              class="conditional-input upper-field"
              @update:model-value="(val) => (modelValue.r4 = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Field is required']"
            />
          </div>

          <div class="text-body2 text-dark q-mt-md q-mb-xs">
            b. Have you been criminally charged before any court?
          </div>

          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q7" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.q7" val="NO" label="No" dense />
          </div>

          <div v-if="modelValue.q7 === 'YES'" class="row q-col-gutter-sm q-mt-sm">
            <div class="col-12">
              <q-input
                v-model="modelValue.r7"
                outlined
                dense
                autofocus
                placeholder="If YES, give details"
                class="conditional-input upper-field"
                @update:model-value="(val) => (modelValue.r7 = val ? val.toUpperCase() : val)"
                hide-bottom-space
                :rules="[(val) => !!val || 'Field is required']"
              />
            </div>

            <div class="col-12 col-sm-6">
              <q-input
                v-model="modelValue.personal_addt.date_filed"
                type="date"
                label="Date Filed"
                outlined
                dense
                class="conditional-input"
              />
            </div>

            <!-- <div class="col-12 col-sm-6">
              <q-input
                v-model="modelValue.r11"
                outlined
                dense
                placeholder="Status of Case/s"
                class="conditional-input"
              />
            </div> -->
          </div>
        </div>

        <q-separator />

        <!-- Question 36 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            36. Have you ever been convicted of any crime or violation of any law, decree, ordinance
            or regulation by any court or tribunal?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q3" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.q3" val="NO" label="No" dense />
          </div>
          <div v-if="modelValue.q3 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r3"
              outlined
              dense
              autofocus
              placeholder="If YES, give details"
              class="conditional-input upper-field"
              @update:model-value="(val) => (modelValue.r3 = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Field is required']"
            />
          </div>
        </div>

        <q-separator />

        <!-- Question 37 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            37. Have you ever been separated from the service in any of the following modes:
            resignation, retirement, dropped from the rolls, dismissal, termination, end of term,
            finished contract or phased out (abolition) in the public or private sector?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q5" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.q5" val="NO" label="No" dense />
          </div>
          <div v-if="modelValue.q5 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r5"
              outlined
              dense
              autofocus
              placeholder="If YES, give details"
              class="conditional-input upper-field"
              @update:model-value="(val) => (modelValue.r5 = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Field is required']"
            />
          </div>
        </div>

        <q-separator />

        <!-- Question 38 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            38. a. Have you ever been a candidate in a national or local election held within the
            last year (except Barangay election)?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q6" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.q6" val="NO" label="No" dense />
          </div>
          <div v-if="modelValue.q6 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r6"
              outlined
              dense
              autofocus
              placeholder="If YES, give details"
              class="conditional-input upper-field"
              @update:model-value="(val) => (modelValue.r6 = val ? val.toUpperCase() : val)"
              :rules="[(val) => !!val || 'Field is required']"
            />
          </div>

          <div class="text-body2 text-dark q-mt-md q-mb-xs">
            b. Have you resigned from the government service during the three (3)-month period
            before the last election to promote/actively campaign for a national or local candidate?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.personal_addt.local" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.personal_addt.local" val="NO" label="No" dense />
          </div>
          <div v-if="modelValue.personal_addt.local === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.personal_addt.localdetails"
              outlined
              dense
              autofocus
              placeholder="If YES, give details"
              class="conditional-input upper-field"
              @update:model-value="
                (val) => (modelValue.personal_addt.localdetails = val ? val.toUpperCase() : val)
              "
              :rules="[(val) => !!val || 'Field is required']"
            />
          </div>
        </div>

        <q-separator />

        <!-- Question 39 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            39. Have you acquired the status of an immigrant or permanent resident of another
            country?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.personal_addt.country" val="YES" label="Yes" dense />
            <q-radio v-model="modelValue.personal_addt.country" val="NO" label="No" dense />
          </div>
          <div v-if="modelValue.personal_addt.country === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.personal_addt.countrydetails"
              outlined
              dense
              autofocus
              placeholder="If YES, give details"
              class="conditional-input upper-field"
              @update:model-value="
                (val) => (modelValue.personal_addt.countrydetails = val ? val.toUpperCase() : val)
              "
              :rules="[(val) => !!val || 'Field is required']"
            />
          </div>
        </div>

        <q-separator />

        <!-- Question 40 -->
        <div class="question-block">
          <div class="text-body2 text-dark q-mb-xs">
            40. Pursuant to: (a) Indigenous People's Act (RA 8371); (b) Magna Carta for Disabled
            Persons (RA 7277); and (c) Solo Parents Welfare Act of 2000 (RA 8972), please answer the
            following items:
          </div>

          <!-- 40.a -->
          <div class="q-mt-md">
            <div class="text-body2 text-grey-9">a. Are you a member of any indigenous group?</div>
            <div class="row q-gutter-md q-my-sm items-center">
              <q-radio v-model="modelValue.personal_addt.ip" val="YES" label="Yes" dense />
              <q-radio v-model="modelValue.personal_addt.ip" val="NO" label="No" dense />
            </div>
            <div v-if="modelValue.personal_addt.ip === 'YES'" class="q-mt-sm">
              <q-select
                v-model="modelValue.personal_addt.ipr"
                :options="indigenousOptions"
                label="Indigenous Group / People"
                outlined
                dense
                autofocus
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                class="conditional-input"
                @filter="filterIndigenous"
              >
                <template #no-option>
                  <q-item>
                    <q-item-section class="text-grey">
                      Press enter to add custom indigenous group
                    </q-item-section>
                  </q-item>
                </template>
              </q-select>
            </div>
          </div>

          <!-- 40.b -->
          <div class="q-mt-md">
            <div class="text-body2 text-grey-9">b. Are you a person with disability?</div>
            <div class="row q-gutter-md q-my-sm items-center">
              <q-radio v-model="modelValue.personal_addt.pwd" val="YES" label="Yes" dense />
              <q-radio v-model="modelValue.personal_addt.pwd" val="NO" label="No" dense />
            </div>
            <div v-if="modelValue.personal_addt.pwd === 'YES'" class="q-mt-sm q-pl-xs">
              <div class="text-body2 text-grey-9 q-mb-sm">Types of Disabilities:</div>
              <div class="row q-gutter-x-lg q-gutter-y-sm items-center q-mb-sm">
                <q-checkbox
                  v-model="modelValue.pwd.psychosocial"
                  true-value="1"
                  false-value="0"
                  label="Psychosocial Disability"
                  dense
                />
                <q-checkbox
                  v-model="modelValue.pwd.chronic"
                  true-value="1"
                  false-value="0"
                  label="Disability Caused by Chronic Illness"
                  dense
                />
                <q-checkbox
                  v-model="modelValue.pwd.learning"
                  true-value="1"
                  false-value="0"
                  label="Learning Disability"
                  dense
                />
              </div>
              <div class="row q-gutter-x-lg q-gutter-y-sm items-center">
                <q-checkbox
                  v-model="modelValue.pwd.mental"
                  true-value="1"
                  false-value="0"
                  label="Mental Disability"
                  dense
                />
                <q-checkbox
                  v-model="modelValue.pwd.visual"
                  true-value="1"
                  false-value="0"
                  label="Visual Disability"
                  dense
                />
                <q-checkbox
                  v-model="modelValue.pwd.orthopedic"
                  true-value="1"
                  false-value="0"
                  label="Orthopedic Disability"
                  dense
                />
                <q-checkbox
                  v-model="modelValue.pwd.communication"
                  true-value="1"
                  false-value="0"
                  label="Communication Disability"
                  dense
                />
              </div>
            </div>
          </div>

          <!-- 40.c -->
          <div class="q-mt-md">
            <div class="text-body2 text-grey-9">c. Are you a solo parent?</div>
            <div class="row q-gutter-md q-my-sm items-center">
              <q-radio v-model="modelValue.personal_addt.solo_p" val="YES" label="Yes" dense />
              <q-radio v-model="modelValue.personal_addt.solo_p" val="NO" label="No" dense />
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-form>
</template>

<script setup>
import { useSelectFilter } from '@/composables/useSelectFilter'
import { INDIGENOUS_OPTIONS } from '@/constants/pdsOptions'
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
})

defineExpose({ validate: () => innerForm.value?.validate() })

const innerForm = ref(null)
// Ensure pwd object is initialized
if (!props.modelValue.pwd) {
  props.modelValue.pwd = {
    chronic: '0',
    psychosocial: '0',
    orthopedic: '0',
    communication: '0',
    learning: '0',
    mental: '0',
    visual: '0',
  }
}

// Ensure declaration questions are not null
const DECLARATION_KEYS = ['q1', 'q11', 'q2', 'q22', 'q3', 'q4', 'q5', 'q6', 'q7']
DECLARATION_KEYS.forEach((key) => {
  if (
    props.modelValue[key] === null ||
    props.modelValue[key] === undefined ||
    props.modelValue[key] === ''
  ) {
    props.modelValue[key] = 'NO'
  }
})

if (props.modelValue.personal_addt) {
  ;['ip', 'pwd', 'solo_p', 'local', 'country'].forEach((key) => {
    if (
      props.modelValue.personal_addt[key] === null ||
      props.modelValue.personal_addt[key] === undefined ||
      props.modelValue.personal_addt[key] === ''
    ) {
      props.modelValue.personal_addt[key] = 'NO'
    }
  })
}

// Reset disability flags if PWD question changed to NO
watch(
  () => props.modelValue.personal_addt?.pwd,
  (val) => {
    if (val === 'NO' && props.modelValue.pwd) {
      Object.keys(props.modelValue.pwd).forEach((k) => {
        props.modelValue.pwd[k] = '0'
      })
    }
  },
)

// Indigenous options
const allIndigenous = ref(INDIGENOUS_OPTIONS)
const { filteredOptions: indigenousOptions, filter: filterIndigenous } = useSelectFilter(
  allIndigenous,
  (item) => item,
)
</script>

<style scoped>
.questions-card {
  background: #ffffff;
}

.conditional-input {
  background: #f8fafc;
  border-radius: 4px;
}
</style>
