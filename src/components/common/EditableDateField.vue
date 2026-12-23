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
    @start-edit="$emit('start-edit')"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #display="{ value, hasError }">
      <p class="field-value" :class="[valueClass, { 'field-value--error': hasError }]">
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
        type="date"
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
import { date } from 'quasar'
import EditableFieldWrapper from './base/EditableFieldWrapper.vue'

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
    default: '220px',
  },
})

defineEmits(['update:modelValue', 'change', 'cancel', 'start-edit'])

function formatValue(val) {
  if (!val) return props.placeholder
  return date.formatDate(val, 'MMMM D, YYYY')
}

const displayValue = computed(() => formatValue(props.modelValue))
const originalDisplayValue = computed(() => formatValue(props.modelValue))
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
