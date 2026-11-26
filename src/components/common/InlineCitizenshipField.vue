<template>
  <div>
    <!-- Display Mode -->
    <div
      v-if="!isEditingCitizenship"
      class="row q-col-gutter-md q-mb-md inline-display"
      :class="{ 'cursor-pointer': pdsCanEdit }"
      @click="pdsCanEdit && startEditCitizenship()"
    >
      <div class="col-12 col-sm-6 col-md-4">
        <div class="data-field">
          <span class="field-label">Citizenship</span>
          <div class="value-row row items-center no-wrap">
            <p class="field-value">
              {{ modelValue.citizenship || '-' }}
              <q-chip
                v-if="
                  modelValue.citizenship === 'DUAL CITIZENSHIP' &&
                  modelValue.personal_addt?.citizenship_status
                "
                dense
                size="sm"
                color="green-1"
                text-color="primary"
                class="q-ml-sm text-weight-medium"
              >
                {{
                  modelValue.personal_addt.citizenship_status === 'byBirth'
                    ? 'By Birth'
                    : 'By Naturalization'
                }}
              </q-chip>
            </p>
            <q-btn
              v-if="pdsCanEdit"
              flat
              round
              dense
              icon="edit"
              size="sm"
              color="grey-7"
              class="edit-hover-btn q-ml-xs"
            />
          </div>
        </div>
      </div>
      <div v-if="modelValue.citizenship === 'DUAL CITIZENSHIP'" class="col-12 col-sm-6 col-md-4">
        <div class="data-field">
          <span class="field-label">PLEASE INDICATE COUNTRY</span>
          <div class="value-row row items-center no-wrap">
            <p class="field-value">{{ modelValue.personal_addt?.birth_country || '-' }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Mode -->
    <div v-else class="row q-gutter-sm q-mb-md items-end">
      <div class="citizenship-select-col" :style="{ maxWidth: selectMaxWidth }">
        <div class="inline-input-wrapper">
          <span class="field-label">Citizenship</span>
          <q-select
            v-model="draftCitizenship.type"
            :options="CITIZENSHIP_OPTIONS"
            dense
            outlined
            hide-bottom-space
            class="custom-editable-input"
            @update:model-value="
              () => {
                draftCitizenship.status = ''
                draftCitizenship.country = ''
              }
            "
          />
        </div>
      </div>
      <div
        v-if="draftCitizenship.type === 'DUAL CITIZENSHIP'"
        class="citizenship-select-col"
        :style="{ maxWidth: selectMaxWidth }"
      >
        <div class="inline-input-wrapper">
          <span class="field-label">Citizenship Status</span>
          <q-select
            v-model="draftCitizenship.status"
            :options="[
              { label: 'By Birth', value: 'byBirth' },
              { label: 'By Naturalization', value: 'byNaturalization' },
            ]"
            option-label="label"
            option-value="value"
            emit-value
            map-options
            dense
            outlined
            hide-bottom-space
            class="custom-editable-input"
          />
        </div>
      </div>
      <div
        v-if="draftCitizenship.type === 'DUAL CITIZENSHIP'"
        class="citizenship-country-col"
        :style="{ maxWidth: countryMaxWidth }"
      >
        <div class="inline-input-wrapper">
          <span class="field-label">Please Indicate Country</span>
          <q-input
            :model-value="draftCitizenship.country"
            @update:model-value="
              (val) =>
                (draftCitizenship.country = typeof val === 'string' ? val.toUpperCase() : val)
            "
            dense
            outlined
            hide-bottom-space
            class="custom-editable-input"
          />
        </div>
      </div>
      <div class="col-auto row items-center no-wrap q-gutter-xs q-pb-xs">
        <q-btn
          flat
          round
          dense
          icon="check"
          size="sm"
          color="positive"
          @click="saveCitizenship"
          :loading="savingCitizenship"
        >
          <q-tooltip>Save</q-tooltip>
        </q-btn>
        <q-btn
          flat
          round
          dense
          icon="close"
          size="sm"
          color="negative"
          @click="cancelEditCitizenship"
          :disable="savingCitizenship"
        >
          <q-tooltip>Cancel</q-tooltip>
        </q-btn>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, inject } from 'vue'
import { useQuasar } from 'quasar'
import pdsService from '@/services/pdsService'
import { CITIZENSHIP_OPTIONS } from '@/constants/pdsOptions'
import { useInlineField } from '@/composables/useInlineField'

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
  selectMaxWidth: {
    type: String,
    default: '220px',
  },
  countryMaxWidth: {
    type: String,
    default: '300px',
  },
})

const emit = defineEmits(['update:modelValue'])

const $q = useQuasar()

const isEditingCitizenship = ref(false)
const draftCitizenship = ref({
  type: '',
  status: '',
  country: '',
})
const savingCitizenship = ref(false)

const instanceId = Symbol('inline-citizenship-field')
const { setActive, clearActive } = useInlineField(instanceId)

const pdsCanEdit = inject('pdsCanEdit', { value: true })

function startEditCitizenship() {
  if (!pdsCanEdit.value) return
  setActive(cancelEditCitizenship)
  draftCitizenship.value = {
    type: props.modelValue.citizenship || '',
    status: props.modelValue.personal_addt?.citizenship_status || '',
    country: props.modelValue.personal_addt?.birth_country || '',
  }
  isEditingCitizenship.value = true
}

function cancelEditCitizenship() {
  isEditingCitizenship.value = false
  clearActive()
}

onBeforeUnmount(() => {
  clearActive()
})

async function saveCitizenship() {
  savingCitizenship.value = true
  try {
    const payload = {
      citizenship: draftCitizenship.value.type,
      personal_addt: {
        citizenship_status:
          draftCitizenship.value.type === 'DUAL CITIZENSHIP' ? draftCitizenship.value.status : null,
        birth_country:
          draftCitizenship.value.type === 'DUAL CITIZENSHIP'
            ? draftCitizenship.value.country
            : null,
      },
    }

    if (props.recordId) {
      await pdsService.update(props.recordId, payload)
    }

    // Create new object reference to trigger reactivity if needed
    const updatedModel = {
      ...props.modelValue,
      citizenship: payload.citizenship,
      personal_addt: {
        ...(props.modelValue.personal_addt || {}),
        citizenship_status: payload.personal_addt.citizenship_status,
        birth_country: payload.personal_addt.birth_country,
      },
    }

    emit('update:modelValue', updatedModel)

    $q.notify({
      type: 'positive',
      message: 'Citizenship updated successfully',
      position: 'top',
      timeout: 1500,
    })
    isEditingCitizenship.value = false
    clearActive()
  } catch (err) {
    $q.notify({
      type: 'negative',
      message: err?.response?.data?.message || 'Failed to update citizenship',
      position: 'top',
    })
  } finally {
    savingCitizenship.value = false
  }
}
</script>

<style scoped>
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

/* Custom Editable Block Styles */
.citizenship-select-col,
.citizenship-country-col {
  width: 100%;
  flex: 1 1 220px;
}

.inline-input-wrapper {
  width: 100%;
  padding: 2px 4px;
  display: flex;
  flex-direction: column;
}

.custom-editable-input {
  margin-bottom: 0 !important;
}

.custom-editable-input :deep(.q-field__bottom) {
  display: none !important;
}

.custom-editable-input :deep(.q-field__control) {
  background: #ffffff;
  min-height: 32px !important;
  height: 32px !important;
  padding: 0 6px !important;
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.custom-editable-input :deep(.q-field__control-container) {
  height: 100%;
  display: flex;
  align-items: center;
}

.custom-editable-input :deep(.q-field__native) {
  font-size: 13.5px;
  min-height: auto !important;
  height: 100% !important;
  padding: 0 !important;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.edit-hover-btn {
  opacity: 0;
  transform: translateX(-4px);
  transition:
    opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.inline-display:hover .edit-hover-btn {
  opacity: 1;
  transform: translateX(0);
}
</style>
