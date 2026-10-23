<template>
  <InlineFieldWrapper
    :label="label"
    :field-name="fieldName"
    :record-id="recordId"
    :disable="disable"
    :max-width="maxWidth"
    :display-value="displayValue"
    :value-class="valueClass"
    :model-value="modelValue"
    :save-handler="saveHandler"
    @start-edit="onStartEdit"
    @save="$emit('save', $event)"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template
      #edit="{ draftValue, updateDraftValue, saving, handleSave, cancelEditing, handleBlur }"
    >
      <q-select
        ref="selectRef"
        :model-value="draftValue"
        @update:model-value="updateDraftValue"
        :options="options"
        :option-label="optionLabel"
        :option-value="optionValue"
        :emit-value="emitValue"
        :map-options="mapOptions"
        dense
        outlined
        hide-bottom-space
        :disable="saving"
        :class="valueClass"
        class="inline-q-select"
        autofocus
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
      </q-select>
    </template>
  </InlineFieldWrapper>
</template>

<script setup>
import { computed, ref, nextTick } from 'vue'
import InlineFieldWrapper from './base/InlineFieldWrapper.vue'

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
  recordId: {
    type: [String, Number],
    default: null,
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
    default: '100%',
  },
  saveHandler: {
    type: Function,
    default: null, // async (value, { recordId, fieldName }) => Promise
  },
})

// const emit = defineEmits(['update:modelValue', 'save'])
const selectRef = ref(null)

const displayValue = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined || props.modelValue === '') {
    return props.placeholder
  }

  if (props.mapOptions && props.options?.length) {
    const opt = props.options.find((o) => {
      const val =
        typeof props.optionValue === 'function'
          ? props.optionValue(o)
          : typeof o === 'object'
            ? o[props.optionValue]
            : o
      return val === props.modelValue
    })
    if (opt) {
      return typeof props.optionLabel === 'function'
        ? props.optionLabel(opt)
        : typeof opt === 'object'
          ? opt[props.optionLabel]
          : opt
    }
  }

  return props.modelValue
})

function onStartEdit() {
  nextTick(() => {
    selectRef.value?.focus()
    selectRef.value?.showPopup()
  })
}
</script>
