<template>
  <div class="editable-field-container" :class="containerClasses">
    <!-- Display Mode (View Mode or Unopened Clean Field in Edit Mode) -->
    <div
      v-if="!isOpen"
      class="editable-input-wrapper editable-display"
      :class="{ 'cursor-pointer': isInteractive }"
      @click="startEditing"
    >
      <div class="label-row row items-end justify-between no-wrap">
        <div class="label-main row items-center no-wrap q-gutter-xs">
          <span class="field-label">{{ label }}</span>
          <span v-if="required && isEditingMode" class="required-mark" title="Required">*</span>
        </div>
        <span v-if="hintText" class="field-hint">{{ hintText }}</span>
      </div>

      <div class="value-row row items-center no-wrap">
        <slot name="display" :value="currentValue" :has-error="showError" :is-dirty="isDirty">
          <p class="field-value" :class="[valueClass, { 'field-value--error': showError }]">
            {{ displayValue }}
          </p>
        </slot>
        <q-btn
          v-if="isInteractive"
          flat
          round
          dense
          icon="edit"
          size="sm"
          color="grey-7"
          class="edit-hover-btn q-ml-xs"
          tabindex="-1"
          aria-hidden="true"
          @click.stop="startEditing"
        >
          <q-tooltip anchor="top middle" self="bottom middle">Edit</q-tooltip>
        </q-btn>
      </div>
    </div>

    <!-- Edit Input Mode (Focused or Dirty in Edit Mode) -->
    <div v-else class="editable-input-wrapper">
      <div class="label-row row items-end justify-between no-wrap">
        <div class="label-main row items-center no-wrap q-gutter-xs">
          <span class="field-label">{{ label }}</span>
          <span v-if="required" class="required-mark" title="Required">*</span>
        </div>
        <span v-if="hintText" class="field-hint">{{ hintText }}</span>
      </div>

      <div class="edit-control-slot" :style="{ maxWidth: maxWidth }">
        <slot
          name="edit"
          :draft-value="currentValue"
          :update-draft-value="updateDraftValue"
          :cancel-change="cancelChange"
          :handle-blur="handleBlur"
          :handle-focus="handleFocus"
          :set-popup-open="setPopupOpen"
          :is-dirty="isDirty"
          :has-error="showError"
          :disable="isFieldDisabled"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { shallowRef, computed, inject, watch, nextTick, onBeforeUnmount } from 'vue'
import { EDITABLE_DRAFT_KEY, isEmptyValue, isSameValue } from '@/composables/useEditableDraft'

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
  displayValue: {
    type: [String, Number],
    default: '',
  },
  originalDisplayValue: {
    type: [String, Number],
    default: '',
  },
  valueClass: {
    type: [String, Array, Object],
    default: '',
  },
  disable: {
    type: Boolean,
    default: false,
  },
  required: {
    type: Boolean,
    default: false,
  },
  requiredMessage: {
    type: String,
    default: 'Required',
  },
  maxWidth: {
    type: String,
    default: '100%',
  },
  /** Standalone edit-mode override when no EDITABLE_DRAFT_KEY context is provided */
  editing: {
    type: Boolean,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'change', 'cancel', 'start-edit'])

const draft = inject(EDITABLE_DRAFT_KEY, null)
const pdsCanEdit = inject('pdsCanEdit', null)
const instanceKey = Symbol('editable-field')
const fieldKey = computed(() => props.fieldName || instanceKey)

const isFocused = shallowRef(false)
const isPopupOpen = shallowRef(false)
const localDirty = shallowRef(false)
const localValue = shallowRef(props.modelValue)

const canEdit = computed(() => {
  if (pdsCanEdit !== null) return Boolean(pdsCanEdit.value)
  return true
})

const isFieldDisabled = computed(() => props.disable || Boolean(draft?.isDisabled?.value))

const isEditingMode = computed(() => {
  if (props.editing !== null) return props.editing
  return Boolean(draft?.isEditing?.value)
})

const isInteractive = computed(() => isEditingMode.value && canEdit.value && !isFieldDisabled.value)

const isDirty = computed(() => {
  if (draft && props.fieldName) {
    return draft.isDirty(props.fieldName)
  }
  return localDirty.value
})

const currentValue = computed(() => {
  if (draft && props.fieldName) {
    return draft.getValue(props.fieldName, props.modelValue)
  }
  return localDirty.value ? localValue.value : props.modelValue
})

const hasError = computed(() => props.required && isEmptyValue(currentValue.value))
const showError = computed(() => isEditingMode.value && hasError.value)
const isOpen = computed(
  () => isEditingMode.value && canEdit.value && (isFocused.value || isDirty.value),
)

const originalText = computed(() => {
  if (props.originalDisplayValue !== '' && props.originalDisplayValue !== null) {
    return props.originalDisplayValue
  }
  return isEmptyValue(props.modelValue) ? '-' : props.modelValue
})

const hintText = computed(() => {
  if (isEditingMode.value && isDirty.value && !showError.value) {
    return `was ${originalText.value}`
  }
  return ''
})

const containerClasses = computed(() => ({
  'editable-field--dirty': isEditingMode.value && isDirty.value && !showError.value,
  'editable-field--error': showError.value,
}))

function syncDraftError() {
  if (!draft || !props.fieldName) return
  if (isEditingMode.value && hasError.value) {
    draft.setError(props.fieldName, props.requiredMessage)
  } else {
    draft.clearError(props.fieldName)
  }
}

watch([isEditingMode, hasError, () => props.requiredMessage], syncDraftError, { immediate: true })

watch(isEditingMode, (active) => {
  if (!active) {
    isFocused.value = false
    isPopupOpen.value = false
    localDirty.value = false
    localValue.value = props.modelValue
  }
})

watch(
  () => props.modelValue,
  (val) => {
    if (!isDirty.value) {
      localValue.value = val
    }
  },
)

function startEditing() {
  if (!isInteractive.value) return
  isFocused.value = true
  draft?.setActiveField(fieldKey.value)
  emit('start-edit')
}

function handleFocus() {
  isFocused.value = true
  draft?.setActiveField(fieldKey.value)
}

function updateDraftValue(val) {
  if (isFieldDisabled.value) return
  if (draft && props.fieldName) {
    draft.setChange(props.fieldName, val, props.modelValue)
  } else if (isSameValue(val, props.modelValue)) {
    localDirty.value = false
    localValue.value = props.modelValue
  } else {
    localDirty.value = true
    localValue.value = val
  }

  const dirty = !isSameValue(val, props.modelValue)
  emit('change', {
    fieldName: props.fieldName,
    value: val,
    originalValue: props.modelValue,
    dirty,
  })
}

function cancelChange() {
  if (isFieldDisabled.value) return
  if (draft && props.fieldName) {
    draft.clearChange(props.fieldName)
    draft.clearActiveField(fieldKey.value)
  } else {
    localDirty.value = false
    localValue.value = props.modelValue
  }

  isFocused.value = false
  isPopupOpen.value = false
  emit('cancel', {
    fieldName: props.fieldName,
    originalValue: props.modelValue,
  })
}

function handleBlur() {
  if (isPopupOpen.value) return
  isFocused.value = false
  draft?.clearActiveField(fieldKey.value)
}

function setPopupOpen(open) {
  isPopupOpen.value = Boolean(open)
  if (!open) {
    nextTick(() => {
      if (!isPopupOpen.value && !isDirty.value) {
        isFocused.value = false
        draft?.clearActiveField(fieldKey.value)
      }
    })
  }
}

onBeforeUnmount(() => {
  if (draft && props.fieldName) {
    draft.clearError(props.fieldName)
    draft.clearActiveField(fieldKey.value)
  }
})
</script>

<style scoped>
.editable-field-container {
  position: relative;
  width: 100%;
}

.editable-input-wrapper {
  width: 100%;
  padding: 2px 4px;
  display: flex;
  flex-direction: column;
}

.label-row {
  padding: 0 6px;
  min-height: 16px;
  gap: 6px;
}

.label-main {
  flex: 1 1 auto;
  min-width: 0;
}

.edit-control-slot {
  width: 100%;
}

.field-label {
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.5px;
  color: #64748b;
  white-space: normal;
  line-height: 1.3;
}

.required-mark {
  font-size: 11px;
  font-weight: 600;
  color: var(--q-negative);
  line-height: 1;
  flex-shrink: 0;
}

.field-hint {
  font-size: 11px;
  color: #64748b;
  white-space: nowrap;
  flex-shrink: 0;
  line-height: 1.3;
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

.field-value--error {
  color: var(--q-negative);
}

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

.editable-input-wrapper :deep(.q-field) {
  margin-bottom: 0 !important;
}

.editable-input-wrapper :deep(.q-field__bottom) {
  display: none !important;
}

.editable-input-wrapper :deep(.q-field__control) {
  background: #ffffff;
  min-height: 32px !important;
  height: 32px !important;
  padding: 0 6px !important;
  border-radius: 4px;
  display: flex;
  align-items: center;
}

.editable-input-wrapper :deep(.q-field__control-container) {
  height: 100%;
  display: flex;
  align-items: center;
}

.editable-input-wrapper :deep(.q-field__native) {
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

.editable-input-wrapper :deep(.q-field__append) {
  min-height: auto !important;
  height: 100% !important;
  padding-left: 4px;
  display: flex;
  align-items: center;
}

.editable-input-wrapper :deep(.q-field__suffix) {
  font-size: 12px;
  font-weight: 500;
  color: #1f2937;
  letter-spacing: normal;
  line-height: 32px;
  display: flex;
  align-items: center;
}

.editable-field--dirty :deep(.q-field--outlined .q-field__control:before) {
  border-color: var(--q-warning);
}

.editable-field--dirty :deep(.q-field--outlined.q-field--focused .q-field__control:after) {
  border-color: var(--q-warning);
}

.editable-field--error :deep(.q-field--outlined .q-field__control:before),
.editable-field--error :deep(.q-field--outlined .q-field__control:hover:before),
.editable-field--error :deep(.q-field--outlined.q-field--focused .q-field__control:after) {
  border-color: var(--q-negative);
}

.editable-input-wrapper :deep(.action-btn) {
  transition: transform 0.15s ease;
}

.editable-input-wrapper :deep(.action-btn:hover) {
  transform: scale(1.1);
}
</style>
