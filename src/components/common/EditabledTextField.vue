<template>
  <div class="editable-text-field-container">
    <!-- Display Mode -->
    <div
      v-if="!isEditing"
      class="data-field editable-display"
      :class="{ 'cursor-pointer': !disable }"
      @click="startEditing"
    >
      <span class="field-label">{{ label }}</span>
      <div class="value-row row items-center no-wrap">
        <p class="field-value" :class="[valueClass, { 'font-mono': mono }]">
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
    <div v-else class="editable-input-wrapper" :style="{ maxWidth: maxWidth }">
      <span class="field-label">{{ label }}</span>
      <q-input
        ref="inputRef"
        v-model="draftValue"
        :type="type"
        :step="type === 'number' ? step : undefined"
        :min="min"
        :suffix="suffix || undefined"
        dense
        outlined
        hide-bottom-space
        :disable="saving"
        :class="[valueClass, { 'font-mono': mono }]"
        class="editable-q-input"
        @keydown.enter.prevent="handleSave"
        @keydown.esc.prevent="cancelEditing"
      >
        <!-- Append: Action Buttons (Check and Close on right) -->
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

<script>
// Module-level state tracking active editor across all instances
let activeCancelFn = null
let activeFieldId = null
</script>

<script setup>
import { ref, computed, nextTick, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'

const props = defineProps({
  modelValue: {
    type: [String, Number],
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
  mono: {
    type: Boolean,
    default: false,
  },
  valueClass: {
    type: String,
    default: '',
  },
  disable: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    default: 'text', // 'text', 'number', etc.
  },
  suffix: {
    type: String,
    default: '', // e.g. 'm', 'kg'
  },
  step: {
    type: [String, Number],
    default: 'any',
  },
  min: {
    type: [String, Number],
    default: undefined,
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
const instanceId = Symbol('editable-field')

const displayValue = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined || props.modelValue === '') {
    return props.placeholder
  }
  return props.suffix ? `${props.modelValue} ${props.suffix}` : props.modelValue
})

function cancelEditing() {
  draftValue.value = ''
  isEditing.value = false
  if (activeFieldId === instanceId) {
    activeCancelFn = null
    activeFieldId = null
  }
}

function startEditing() {
  if (props.disable) return

  // Close previous field edit if another field is open
  if (activeCancelFn && activeFieldId !== instanceId) {
    activeCancelFn()
  }

  draftValue.value = props.modelValue ?? ''
  isEditing.value = true
  activeCancelFn = cancelEditing
  activeFieldId = instanceId

  nextTick(() => {
    inputRef.value?.focus()
  })
}

onBeforeUnmount(() => {
  if (activeFieldId === instanceId) {
    activeCancelFn = null
    activeFieldId = null
  }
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

  // If value has not changed, just exit edit mode
  if (draftValue.value === (props.modelValue ?? '')) {
    isEditing.value = false
    if (activeFieldId === instanceId) {
      activeCancelFn = null
      activeFieldId = null
    }
    return
  }

  saving.value = true
  const savePayload = {
    recordId: props.recordId,
    fieldName: props.fieldName,
    value: draftValue.value,
  }

  try {
    if (typeof props.saveHandler === 'function') {
      await props.saveHandler(draftValue.value, savePayload)
    } else {
      await saveFieldEndpoint(savePayload)
    }

    emit('update:modelValue', draftValue.value)
    emit('save', savePayload)
    isEditing.value = false
    if (activeFieldId === instanceId) {
      activeCancelFn = null
      activeFieldId = null
    }
    $q.notify({
      type: 'positive',
      message: `${props.label || 'Field'} updated successfully`,
      position: 'top',
      timeout: 1500,
    })
  } catch (error) {
    console.error('Failed to save field:', error)
    $q.notify({
      type: 'negative',
      message: error?.response?.data?.message || 'Failed to update field',
      position: 'top',
    })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.editable-text-field-container {
  position: relative;
  width: 100%;
}

.data-field {
  background: transparent;
  border: none;
  border-radius: 4px;
  padding: 2px 4px;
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

.value-row {
  min-height: 24px;
}

.field-value {
  font-size: 14.5px;
  font-weight: 500;
  color: #1f2937;
  margin: 0;
  line-height: 1.4;
  word-break: break-word;
}

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

/* Edit button transition */
.edit-hover-btn {
  opacity: 0;
  transform: translateX(-4px);
  transition:
    opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.editable-display:hover .edit-hover-btn {
  opacity: 1;
  transform: translateX(0);
}

.editable-input-wrapper {
  width: 100%;
  padding: 2px 4px;
  display: flex;
  flex-direction: column;
}

.editable-q-input {
  margin-bottom: 0 !important;
}

.editable-q-input :deep(.q-field__bottom) {
  display: none !important;
}

.editable-q-input :deep(.q-field__control) {
  background: #ffffff;
  min-height: 32px !important;
  height: 32px !important;
  padding: 0 6px !important;
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.editable-q-input :deep(.q-field__control-container) {
  height: 100%;
  display: flex;
  align-items: center;
}

.editable-q-input :deep(.q-field__native) {
  font-size: 13.5px;
  min-height: auto !important;
  height: 100% !important;
  padding: 0 !important;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.editable-q-input :deep(.q-field__append) {
  min-height: auto !important;
  height: 100% !important;
  padding-left: 4px;
  display: flex;
  align-items: center;
}

.editable-q-input :deep(.q-field__suffix) {
  font-size: 12px;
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
