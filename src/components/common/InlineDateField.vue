<template>
  <div class="inline-text-field-container">
    <!-- Display Mode -->
    <div
      v-if="!isEditing"
      class="inline-input-wrapper inline-display"
      :class="{ 'cursor-pointer': !disable }"
      @click="startEditing"
    >
      <span class="field-label">{{ label }}</span>
      <div class="value-row row items-center no-wrap">
        <p class="field-value" :class="[valueClass]">
          {{ displayValue }}
        </p>
        <q-btn
          v-if="!disable"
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
      <q-input
        ref="inputRef"
        v-model="draftValue"
        type="date"
        dense
        outlined
        hide-bottom-space
        :disable="saving"
        :class="[valueClass]"
        class="inline-q-input"
        @keydown.enter.prevent="handleSave"
        @keydown.esc.prevent="cancelEditing"
        @blur="handleBlur"
      >
        <!-- Append: Action Buttons -->
        <template #append>
          <div class="row items-center no-wrap q-gutter-xs q-pl-xs">
            <q-btn
              flat
              round
              dense
              icon="check"
              size="sm"
              color="positive"
              :loading="saving"
              class="action-btn"
              @mousedown.prevent
              @click.stop="handleSave"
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
              :disable="saving"
              class="action-btn"
              @mousedown.prevent
              @click.stop="cancelEditing"
            >
              <q-tooltip>Cancel</q-tooltip>
            </q-btn>
          </div>
        </template>
      </q-input>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onBeforeUnmount } from 'vue'
import { useQuasar, date } from 'quasar'
import { useInlineField } from '@/composables/useInlineField'

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '-',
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
    type: String,
    default: '',
  },
  disable: {
    type: Boolean,
    default: false,
  },
  maxWidth: {
    type: String,
    default: '220px',
  },
  saveHandler: {
    type: Function,
    default: null, // async (value, { recordId, fieldName }) => Promise
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

const $q = useQuasar()
const isEditing = ref(false)
const draftValue = ref('')
const saving = ref(false)
const inputRef = ref(null)

// Unique instance key
const instanceId = Symbol('inline-date-field')
const { setActive, clearActive } = useInlineField(instanceId)
let cancelledWhileSaving = false

const displayValue = computed(() => {
  if (!props.modelValue) {
    return props.placeholder
  }
  return date.formatDate(props.modelValue, 'MMMM D, YYYY')
})

function cancelEditing() {
  if (saving.value) {
    cancelledWhileSaving = true
    return
  }
  draftValue.value = ''
  isEditing.value = false
  clearActive()
}

function startEditing() {
  if (props.disable || saving.value) return

  cancelledWhileSaving = false
  setActive(cancelEditing)

  draftValue.value = props.modelValue ?? ''
  isEditing.value = true

  nextTick(() => {
    inputRef.value?.focus()
  })
}

function handleBlur() {
  if (!isEditing.value) return
  handleSave()
}

onBeforeUnmount(() => {
  clearActive()
})

/**
 * Fallback placeholder function if no saveHandler passed
 */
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

  // If value has not changed, just exit edit mode
  if (valueToSave === (props.modelValue ?? '')) {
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
    draftValue.value = ''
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
      draftValue.value = ''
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
.inline-text-field-container {
  position: relative;
  width: 100%;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.5px;
  color: #64748b;
  margin-bottom: 3px;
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

/* Edit button transition */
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

.inline-q-input {
  margin-bottom: 0 !important;
}

.inline-q-input :deep(.q-field__bottom) {
  display: none !important;
}

.inline-q-input :deep(.q-field__control) {
  background: #ffffff;
  min-height: 32px !important;
  height: 32px !important;
  padding: 0 6px !important;
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.inline-q-input :deep(.q-field__control-container) {
  height: 100%;
  display: flex;
  align-items: center;
}

.inline-q-input :deep(.q-field__native) {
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

.inline-q-input :deep(.q-field__append) {
  min-height: auto !important;
  height: 100% !important;
  padding-left: 4px;
  display: flex;
  align-items: center;
}

.inline-q-input :deep(.q-field__suffix) {
  font-size: 12px;
  font-weight: 500;
  color: #1f2937;
  letter-spacing: normal;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.action-btn {
  transition: transform 0.15s ease;
}

.action-btn:hover {
  transform: scale(1.1);
}
</style>
