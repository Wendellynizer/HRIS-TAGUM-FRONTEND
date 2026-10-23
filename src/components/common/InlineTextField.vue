<template>
  <InlineFieldWrapper
    :label="label"
    :field-name="fieldName"
    :record-id="recordId"
    :disable="disable"
    :max-width="maxWidth"
    :display-value="displayValue"
    :value-class="[valueClass, { 'font-mono': mono }]"
    :model-value="modelValue"
    :save-handler="saveHandler"
    @save="$emit('save', $event)"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template
      #edit="{ draftValue, updateDraftValue, saving, handleSave, cancelEditing, handleBlur }"
    >
      <q-input
        :model-value="draftValue"
        @update:model-value="
          (val) => {
            if (type !== 'email' && typeof val === 'string') {
              updateDraftValue(val.toUpperCase())
            } else {
              updateDraftValue(val)
            }
          }
        "
        :type="type"
        :mask="mask"
        :step="type === 'number' ? step : undefined"
        :min="min"
        :suffix="suffix || undefined"
        dense
        outlined
        hide-bottom-space
        :disable="saving"
        :class="[valueClass, { 'font-mono': mono }]"
        class="inline-q-input"
        autofocus
        @keydown="
          type === 'number' && ($event.key === 'e' || $event.key === 'E') && $event.preventDefault()
        "
        @keydown.enter.prevent="handleSave"
        @keydown.esc.prevent="cancelEditing"
        @blur="handleBlur"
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
    </template>
  </InlineFieldWrapper>
</template>

<script setup>
import { computed } from 'vue'
import InlineFieldWrapper from './base/InlineFieldWrapper.vue'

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
  mask: {
    type: String,
    default: undefined,
  },
  saveHandler: {
    type: Function,
    default: null, // async (value, { recordId, fieldName }) => Promise
  },
})

// const emit = defineEmits(['update:modelValue', 'save'])

const displayValue = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined || props.modelValue === '') {
    return props.placeholder
  }
  return props.suffix ? `${props.modelValue} ${props.suffix}` : props.modelValue
})
</script>

<style scoped>
.font-mono {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  letter-spacing: 0.5px;
}
</style>
