<template>
  <div class="inline-field-container">
    <!-- Display Mode -->
    <div
      v-if="!isEditing"
      class="inline-input-wrapper inline-display"
      :class="{ 'cursor-pointer': !isDisabled }"
      @click="startEditing"
    >
      <span class="field-label">{{ label }}</span>

      <div class="value-row row items-center no-wrap">
        <slot name="display">
          <p class="field-value" :class="valueClass">
            {{ displayValue }}
          </p>
        </slot>
        <q-btn
          v-if="!isDisabled"
          flat
          round
          dense
          icon="edit"
          size="sm"
          color="grey-7"
          class="edit-hover-btn q-ml-xs"
          @click.stop="startEditing"
        >
          <q-tooltip anchor="top middle" self="bottom middle">Edit</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Edit Mode -->
    <div v-else class="inline-input-wrapper" :style="{ maxWidth: maxWidth }">
      <span class="field-label">{{ label }}</span>

      <slot
        name="edit"
        :draft-value="draftValue"
        :update-draft-value="updateDraftValue"
        :saving="saving"
        :handle-save="handleSave"
        :cancel-editing="cancelEditing"
        :handle-blur="handleBlur"
      ></slot>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount, inject, computed } from 'vue'
import { useQuasar } from 'quasar'
import { useInlineField } from '@/composables/useInlineField'

const props = defineProps({
  modelValue: {
    type: [String, Number, Object],
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  fieldName: {
    type: String,
    default: '',
  },
  recordId: {
    type: [String, Number],
    default: null,
  },
  valueClass: {
    type: [String, Array, Object],
    default: '',
  },
  displayValue: {
    type: [String, Number],
    default: '',
  },
  disable: {
    type: Boolean,
    default: false,
  },
  maxWidth: {
    type: String,
    default: '100%',
  },
  saveHandler: {
    type: Function,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save', 'start-edit'])

const $q = useQuasar()
const isEditing = ref(false)
const draftValue = ref(null)
const saving = ref(false)

const instanceId = Symbol('inline-field')
const { setActive, clearActive } = useInlineField(instanceId)
let cancelledWhileSaving = false

function cancelEditing() {
  if (saving.value) {
    cancelledWhileSaving = true
    return
  }
  draftValue.value = null
  isEditing.value = false
  clearActive()
}

function updateDraftValue(val) {
  draftValue.value = val
}

const pdsCanEdit = inject('pdsCanEdit', { value: true })
const isDisabled = computed(() => props.disable || !pdsCanEdit.value)

function startEditing() {
  if (isDisabled.value || saving.value) return
  cancelledWhileSaving = false
  setActive(cancelEditing)
  draftValue.value = props.modelValue
  isEditing.value = true
  emit('start-edit')
}

function handleBlur() {
  if (!isEditing.value) return
  handleSave()
}

onBeforeUnmount(() => {
  clearActive()
})

async function saveFieldEndpoint(payload) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, data: payload })
    }, 300)
  })
}

async function handleSave() {
  if (saving.value) return
  const valueToSave = draftValue.value
  if (valueToSave === props.modelValue) {
    isEditing.value = false
    clearActive()
    return
  }

  cancelledWhileSaving = false
  saving.value = true
  const savePayload = {
    recordId: props.recordId,
    fieldName: props.fieldName,
    value: valueToSave,
  }

  try {
    if (typeof props.saveHandler === 'function') {
      await props.saveHandler(valueToSave, savePayload)
    } else {
      await saveFieldEndpoint(savePayload)
    }
    emit('update:modelValue', valueToSave)
    emit('save', savePayload)
    draftValue.value = null
    isEditing.value = false
    clearActive()
    $q.notify({
      type: 'positive',
      message: `${props.label || 'Field'} updated successfully`,
      position: 'top',
      timeout: 1500,
    })
  } catch (error) {
    console.error('Failed to save field:', error)
    if (cancelledWhileSaving) {
      draftValue.value = null
      isEditing.value = false
      clearActive()
    }
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Failed to update field',
      position: 'top',
    })
  } finally {
    saving.value = false
    cancelledWhileSaving = false
  }
}
</script>

<style scoped>
.inline-field-container {
  position: relative;
  width: 100%;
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

.inline-input-wrapper {
  width: 100%;
  padding: 2px 4px;
  display: flex;
  flex-direction: column;
}

.inline-input-wrapper :deep(.q-field) {
  margin-bottom: 0 !important;
}

.inline-input-wrapper :deep(.q-field__bottom) {
  display: none !important;
}

.inline-input-wrapper :deep(.q-field__control) {
  background: #ffffff;
  min-height: 32px !important;
  height: 32px !important;
  padding: 0 6px !important;
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.inline-input-wrapper :deep(.q-field__control-container) {
  height: 100%;
  display: flex;
  align-items: center;
}

.inline-input-wrapper :deep(.q-field__native) {
  font-size: 13.5px;
  font-weight: 500;
  color: #1f2937;
  letter-spacing: normal;
  min-height: auto !important;
  height: 100% !important;
  padding: 0 !important;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.inline-input-wrapper :deep(.q-field__append) {
  min-height: auto !important;
  height: 100% !important;
  padding-left: 4px;
  display: flex;
  align-items: center;
}

.inline-input-wrapper :deep(.q-field__suffix) {
  font-size: 12px;
  font-weight: 500;
  color: #1f2937;
  letter-spacing: normal;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.inline-input-wrapper :deep(.action-btn) {
  transition: transform 0.15s ease;
}

.inline-input-wrapper :deep(.action-btn:hover) {
  transform: scale(1.1);
}
</style>
