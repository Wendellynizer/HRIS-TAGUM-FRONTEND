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
    :value-class="[valueClass, { 'font-mono': mono }]"
    :model-value="modelValue"
    @change="$emit('change', $event)"
    @cancel="$emit('cancel', $event)"
    @start-edit="$emit('start-edit')"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #display="{ value, hasError }">
      <p
        class="field-value"
        :class="[valueClass, { 'font-mono': mono, 'field-value--error': hasError }]"
      >
        {{ formatValue(value) }}
      </p>
    </template>

    <template
      #edit="{
        draftValue,
        updateDraftValue,
        cancelChange,
        handleBlur,
        handleFocus,
        hasError,
        disable: isFieldDisabled,
      }"
    >
      <q-input
        :model-value="draftValue"
        :type="type"
        :mask="mask"
        :step="type === 'number' ? step : undefined"
        :min="type === 'number' ? min : undefined"
        :suffix="suffix || undefined"
        :error="hasError"
        :disable="isFieldDisabled"
        :class="[valueClass, { 'font-mono': mono }]"
        dense
        outlined
        hide-bottom-space
        autofocus
        @update:model-value="(val) => handleUpdate(val, updateDraftValue)"
        @keydown="handleKeydown($event, cancelChange)"
        @focus="handleFocus"
        @blur="handleBlur"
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
      </q-input>
    </template>
  </EditableFieldWrapper>
</template>

<script setup>
import { computed } from 'vue'
import EditableFieldWrapper from './base/EditableFieldWrapper.vue'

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
  type: {
    type: String,
    default: 'text',
    validator: (value) => ['text', 'number', 'email'].includes(value),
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
  uppercase: {
    type: Boolean,
    default: null,
  },
  suffix: {
    type: String,
    default: '',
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
    default: '100%',
  },
  mask: {
    type: String,
    default: undefined,
  },
})

defineEmits(['update:modelValue', 'change', 'cancel', 'start-edit'])

const shouldUppercase = computed(() => {
  if (props.uppercase !== null) return props.uppercase
  return props.type === 'text'
})

function formatValue(val) {
  if (val === null || val === undefined || val === '') {
    return props.placeholder
  }
  return props.suffix ? `${val} ${props.suffix}` : val
}

const displayValue = computed(() => formatValue(props.modelValue))
const originalDisplayValue = computed(() => formatValue(props.modelValue))

function handleUpdate(val, updateDraftValue) {
  if (shouldUppercase.value && typeof val === 'string') {
    updateDraftValue(val.toUpperCase())
    return
  }
  updateDraftValue(val)
}

function handleKeydown(event, cancelChange) {
  if (props.type === 'number' && (event.key === 'e' || event.key === 'E')) {
    event.preventDefault()
    return
  }
  if (event.key === 'Escape') {
    event.preventDefault()
    cancelChange()
  }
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

.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}

.cancel-btn:hover {
  color: var(--q-negative) !important;
}
</style>
