<template>
  <div v-if="modelValue && modelValue.personal_addt" class="step-other-info q-gutter-y-md">
    <!-- Declaration Questions 34 to 40 Card -->
    <q-card class="card questions-card" flat bordered>
      <q-card-section class="q-gutter-y-lg q-pt-md">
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
                <q-radio v-model="modelValue.q1" val="YES" label="Yes" dense :disable="readonly" />
                <q-radio v-model="modelValue.q1" val="NO" label="No" dense :disable="readonly" />
              </div>
            </div>

            <div class="q-mt-md">
              <div class="text-body2 text-grey-9">
                b. within the fourth degree (for Local Government Unit - Career Employees)?
              </div>
              <div class="row q-gutter-md q-my-sm items-center">
                <q-radio v-model="modelValue.q11" val="YES" label="Yes" dense :disable="readonly" />
                <q-radio v-model="modelValue.q11" val="NO" label="No" dense :disable="readonly" />
              </div>
              <div v-if="modelValue.q11 === 'YES'" class="q-mt-sm">
                <q-input
                  v-model="modelValue.r1"
                  outlined
                  dense
                  placeholder="If Yes, give details"
                  class="conditional-input"
                  :readonly="readonly"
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
            <q-radio v-model="modelValue.q2" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q2" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q2 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r2"
              outlined
              dense
              placeholder="If Yes, give details"
              class="conditional-input"
              :readonly="readonly"
            />
          </div>

          <div class="text-body2 text-dark q-mt-md q-mb-xs">
            b. Have you been criminally charged before any court?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q22" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q22" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q22 === 'YES'" class="row q-col-gutter-sm q-mt-sm">
            <div class="col-12 col-sm-6">
              <q-input
                v-model="modelValue.personal_addt.date_filed"
                type="date"
                label="Date Filed"
                outlined
                dense
                class="conditional-input"
                :readonly="readonly"
              />
            </div>
            <div class="col-12 col-sm-6">
              <q-input
                v-model="modelValue.r11"
                outlined
                dense
                placeholder="Status of Case/s"
                class="conditional-input"
                :readonly="readonly"
              />
            </div>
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
            <q-radio v-model="modelValue.q3" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q3" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q3 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r3"
              outlined
              dense
              placeholder="If Yes, give details"
              class="conditional-input"
              :readonly="readonly"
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
            <q-radio v-model="modelValue.q4" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q4" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q4 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r4"
              outlined
              dense
              placeholder="If Yes, give details"
              class="conditional-input"
              :readonly="readonly"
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
            <q-radio v-model="modelValue.q5" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q5" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q5 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r5"
              outlined
              dense
              placeholder="If Yes, give details"
              class="conditional-input"
              :readonly="readonly"
            />
          </div>

          <div class="text-body2 text-dark q-mt-md q-mb-xs">
            b. Have you resigned from the government service during the three (3)-month period
            before the last election to promote/actively campaign for a national or local candidate?
          </div>
          <div class="row q-gutter-md q-my-sm items-center">
            <q-radio v-model="modelValue.q6" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q6" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q6 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r6"
              outlined
              dense
              placeholder="If Yes, give details"
              class="conditional-input"
              :readonly="readonly"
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
            <q-radio v-model="modelValue.q7" val="YES" label="Yes" dense :disable="readonly" />
            <q-radio v-model="modelValue.q7" val="NO" label="No" dense :disable="readonly" />
          </div>
          <div v-if="modelValue.q7 === 'YES'" class="q-mt-sm">
            <q-input
              v-model="modelValue.r7"
              outlined
              dense
              placeholder="If Yes, give details"
              class="conditional-input"
              :readonly="readonly"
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
              <q-radio
                v-model="modelValue.personal_addt.ip"
                val="YES"
                label="Yes"
                dense
                :disable="readonly"
              />
              <q-radio
                v-model="modelValue.personal_addt.ip"
                val="NO"
                label="No"
                dense
                :disable="readonly"
              />
            </div>
            <div v-if="modelValue.personal_addt.ip === 'YES'" class="q-mt-sm">
              <q-select
                v-model="modelValue.personal_addt.ipr"
                :options="indigenousOptions"
                label="Indigenous Group / People"
                outlined
                dense
                use-input
                hide-selected
                fill-input
                input-debounce="0"
                new-value-mode="add-unique"
                class="conditional-input"
                :readonly="readonly"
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
              <q-radio
                v-model="modelValue.personal_addt.pwd"
                val="YES"
                label="Yes"
                dense
                :disable="readonly"
              />
              <q-radio
                v-model="modelValue.personal_addt.pwd"
                val="NO"
                label="No"
                dense
                :disable="readonly"
              />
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
                  :disable="readonly"
                />
                <q-checkbox
                  v-model="modelValue.pwd.chronic"
                  true-value="1"
                  false-value="0"
                  label="Disability Caused by Chronic Illness"
                  dense
                  :disable="readonly"
                />
                <q-checkbox
                  v-model="modelValue.pwd.learning"
                  true-value="1"
                  false-value="0"
                  label="Learning Disability"
                  dense
                  :disable="readonly"
                />
              </div>
              <div class="row q-gutter-x-lg q-gutter-y-sm items-center">
                <q-checkbox
                  v-model="modelValue.pwd.mental"
                  true-value="1"
                  false-value="0"
                  label="Mental Disability"
                  dense
                  :disable="readonly"
                />
                <q-checkbox
                  v-model="modelValue.pwd.visual"
                  true-value="1"
                  false-value="0"
                  label="Visual Disability"
                  dense
                  :disable="readonly"
                />
                <q-checkbox
                  v-model="modelValue.pwd.orthopedic"
                  true-value="1"
                  false-value="0"
                  label="Orthopedic Disability"
                  dense
                  :disable="readonly"
                />
                <q-checkbox
                  v-model="modelValue.pwd.communication"
                  true-value="1"
                  false-value="0"
                  label="Communication Disability"
                  dense
                  :disable="readonly"
                />
              </div>
            </div>
          </div>

          <!-- 40.c -->
          <div class="q-mt-md">
            <div class="text-body2 text-grey-9">c. Are you a solo parent?</div>
            <div class="row q-gutter-md q-my-sm items-center">
              <q-radio
                v-model="modelValue.personal_addt.solo_p"
                val="YES"
                label="Yes"
                dense
                :disable="readonly"
              />
              <q-radio
                v-model="modelValue.personal_addt.solo_p"
                val="NO"
                label="No"
                dense
                :disable="readonly"
              />
            </div>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- References Section -->
    <q-card class="card" flat bordered>
      <q-card-section class="row items-center justify-between q-py-sm">
        <div>
          <div class="text-subtitle1 text-weight-bold text-uppercase">REFERENCES</div>
          <div class="text-caption text-grey-7">
            Person not related by consanguinity or affinity to applicant / appointee
          </div>
        </div>
        <q-btn
          v-if="!readonly"
          unelevated
          outline
          dense
          color="primary"
          label="ADD"
          class="q-px-md"
          @click="refDialog.open"
        />
      </q-card-section>

      <q-separator />

      <q-table
        flat
        :rows="modelValue.references || []"
        :columns="refColumns"
        row-key="name"
        hide-pagination
        no-data-label="NO DATA AVAILABLE"
      >
        <template #no-data="{ message }">
          <div class="full-width row flex-center q-gutter-sm text-grey-7 q-py-md">
            <span>{{ message }}</span>
          </div>
        </template>
        <template #body-cell-actions="cellProps">
          <q-td :props="cellProps" class="text-right q-gutter-x-xs">
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="edit"
              color="primary"
              @click="refDialog.editItem(cellProps.rowIndex)"
            />
            <q-btn
              v-if="!readonly"
              flat
              round
              dense
              icon="delete"
              color="negative"
              @click="refDialog.removeItem(cellProps.rowIndex)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>

    <!-- Picture Section -->
    <q-card class="card" flat bordered>
      <q-card-section class="q-py-sm">
        <div class="text-subtitle1 text-weight-bold text-uppercase">Picture</div>
      </q-card-section>
      <q-separator />
      <q-card-section>
        <div>
          <q-btn
            v-if="!readonly"
            unelevated
            outline
            dense
            color="primary"
            label="CHANGE PDS PICTURE"
            class="q-px-sm q-mb-sm font-weight-bold"
            @click="triggerPhotoUpload"
          />
          <input
            ref="photoInput"
            type="file"
            accept="image/*"
            style="display: none"
            @change="onPhotoSelected"
          />

          <div class="pds-photo-box flex flex-center relative-position">
            <img
              v-if="modelValue.profile_pic"
              :src="modelValue.profile_pic"
              alt="PDS Photo"
              class="pds-photo-img"
            />
            <div v-else class="text-center text-grey-5 q-pa-sm">
              <q-icon name="account_box" size="56px" />
              <div class="text-caption text-grey-6 text-weight-medium">No Photo</div>
            </div>

            <!-- Remove Photo Button -->
            <q-btn
              v-if="modelValue.profile_pic && !readonly"
              round
              dense
              color="negative"
              icon="close"
              size="xs"
              class="absolute-top-right q-ma-xs"
              @click="removePhoto"
            >
              <q-tooltip>Remove Picture</q-tooltip>
            </q-btn>
          </div>
        </div>
      </q-card-section>
    </q-card>

    <!-- Add / Edit Reference Dialog -->
    <q-dialog persistent v-model="refDialog.isOpen">
      <q-card style="min-width: 500px">
        <q-form @submit="refDialog.saveItem">
          <q-card-section class="row items-center justify-between">
            <div class="text-h6">{{ refDialog.isEditing ? 'Edit Reference' : 'Add Reference' }}</div>
            <q-btn v-close-popup icon="close" flat round dense />
          </q-card-section>

          <q-separator />

          <q-card-section class="row q-col-gutter-sm">
            <div class="col-12">
              <q-input
                v-model="refDialog.form.name"
                label="Full Name"
                outlined
                dense
                hide-bottom-space
                :rules="[(val) => !!val || VALIDATION_ERROR_MESSAGE]"
              />
            </div>
            <div class="col-12">
              <q-input v-model="refDialog.form.address" label="Address" outlined dense />
            </div>
            <div class="col-12">
              <q-input v-model="refDialog.form.tel_no" label="Contact Number" outlined dense />
            </div>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn v-close-popup flat label="Cancel" color="grey-7" />
            <q-btn
              unelevated
              color="primary"
              :label="refDialog.isEditing ? 'Update' : 'Add'"
              type="submit"
            />
          </q-card-actions>
        </q-form>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup>
import { useSelectFilter } from '@/composables/useSelectFilter'
import { useFormTableDialog } from '@/composables/useFormTableDialog'
import { refColumns } from '@/constants/columns'
import { INDIGENOUS_OPTIONS } from '@/constants/pdsOptions'
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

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
  ;['ip', 'pwd', 'solo_p'].forEach((key) => {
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

// References logic via useFormTableDialog
const refDialog = useFormTableDialog(
  () => ({ name: '', address: '', tel_no: '' }),
  () => (props.modelValue.references ||= []),
)

// Photo logic
const photoInput = ref(null)

function triggerPhotoUpload() {
  if (photoInput.value) {
    photoInput.value.click()
  }
}

function onPhotoSelected(e) {
  const file = e.target?.files?.[0]
  if (!file) return

  props.modelValue._photoFile = file

  const reader = new FileReader()
  reader.onload = (event) => {
    props.modelValue.profile_pic = event.target?.result || ''
  }
  reader.readAsDataURL(file)
}

function removePhoto() {
  props.modelValue.profile_pic = ''
  props.modelValue._photoFile = null
  if (photoInput.value) {
    photoInput.value.value = ''
  }
}
</script>

<style scoped>
.questions-card {
  background: #ffffff;
}

.conditional-input {
  background: #f8fafc;
  border-radius: 4px;
}

.pds-photo-box {
  width: 150px;
  height: 180px;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;
  background: #f8fafc;
  overflow: hidden;
}

.pds-photo-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
