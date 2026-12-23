<template>
  <EditableFieldWrapper
    :label="label"
    :field-name="fieldName"
    :disable="disable"
    :required="required"
    :required-message="requiredMessage"
    :editing="editing"
    :max-width="maxWidth"
    :display-value="displayValue"
    :original-display-value="originalDisplayValue"
    :value-class="valueClass"
    :model-value="modelValue"
    @change="$emit('change', $event)"
    @cancel="$emit('cancel', $event)"
    @start-edit="onStartEdit"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #display="{ value, hasError }">
      <p class="field-value" :class="[valueClass, { 'field-value--error': hasError }]">
        {{ formatDisplayValue(value) }}
      </p>
    </template>

    <template
      #edit="{
        draftValue,
        updateDraftValue,
        cancelChange,
        handleBlur,
        handleFocus,
        setPopupOpen,
        hasError,
        disable: isFieldDisabled,
      }"
    >
      <q-select
        ref="selectRef"
        :model-value="draftValue"
        :options="options"
        :option-label="optionLabel"
        :option-value="optionValue"
        :emit-value="emitValue"
        :map-options="mapOptions"
        :clearable="clearable"
        :error="hasError"
        :disable="isFieldDisabled"
        :class="valueClass"
        dense
        outlined
        hide-bottom-space
        autofocus
        @update:model-value="updateDraftValue"
        @keydown.esc.prevent="cancelChange"
        @focus="handleFocus"
        @blur="handleBlur"
        @popup-show="setPopupOpen(true)"
        @popup-hide="setPopupOpen(false)"
      >
        <template #append>
          <q-btn
            flat
            round
            dense
            icon="close"
            size="xs"
            color="grey-7"
            class="action-btn cancel-btn"
            aria-label="Cancel change"
            :disable="isFieldDisabled"
            @mousedown.prevent
            @click.stop="cancelChange"
          >
            <q-tooltip>Cancel change</q-tooltip>
          </q-btn>
        </template>
      </q-select>
    </template>
  </EditableFieldWrapper>
</template>

<script setup>
import { computed, nextTick, useTemplateRef } from 'vue'
import EditableFieldWrapper from './base/EditableFieldWrapper.vue'

const props = defineProps({
  modelValue: {
    type: [String, Number, Object],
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
  options: {
    type: Array,
    default: () => [],
  },
  optionLabel: {
    type: [String, Function],
    default: 'label',
  },
  optionValue: {
    type: [String, Function],
    default: 'value',
  },
  emitValue: {
    type: Boolean,
    default: false,
  },
  mapOptions: {
    type: Boolean,
    default: false,
  },
  clearable: {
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
  required: {
    type: Boolean,
    default: false,
  },
  requiredMessage: {
    type: String,
    default: 'Required',
  },
  editing: {
    type: Boolean,
    default: null,
  },
  maxWidth: {
    type: String,
    default: '100%',
  },
})

const emit = defineEmits(['update:modelValue', 'change', 'cancel', 'start-edit'])
const selectRef = useTemplateRef('selectRef')

function resolveOptionValue(option) {
  if (typeof props.optionValue === 'function') return props.optionValue(option)
  return typeof option === 'object' && option !== null ? option[props.optionValue] : option
}

function resolveOptionLabel(option) {
  if (typeof props.optionLabel === 'function') return props.optionLabel(option)
  return typeof option === 'object' && option !== null ? option[props.optionLabel] : option
}

function formatDisplayValue(val) {
  if (val === null || val === undefined || val === '') {
    return props.placeholder
  }

  if (typeof val === 'object') {
    return resolveOptionLabel(val)
  }

  if (props.mapOptions && props.options?.length) {
    const match = props.options.find((opt) => String(resolveOptionValue(opt)) === String(val))
    if (match !== undefined) {
      return resolveOptionLabel(match)
    }
  }

  return val
}

const displayValue = computed(() => formatDisplayValue(props.modelValue))
const originalDisplayValue = computed(() => formatDisplayValue(props.modelValue))

function onStartEdit() {
  emit('start-edit')
  nextTick(() => {
    selectRef.value?.focus()
    selectRef.value?.showPopup()
  })
}
</script>

<style scoped>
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

.cancel-btn:hover {
  color: var(--q-negative) !important;
}
</style>
