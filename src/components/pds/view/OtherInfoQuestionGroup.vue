<template>
  <div class="inline-field-container">
    <!-- Display Mode -->
    <div
      v-if="!isEditing"
      class="inline-input-wrapper inline-display"
      :class="{ 'cursor-pointer': !isDisabled }"
      @click="startEditing(true)"
    >
      <span class="field-label">{{ label }}</span>

      <div class="value-row row items-center no-wrap">
        <p
          class="field-value"
          :class="isSavedYes ? 'text-positive text-weight-bold' : 'text-negative'"
        >
          {{ displayAnswer }}
        </p>
        <q-btn
          v-if="!isDisabled"
          flat
          round
          dense
          icon="edit"
          size="sm"
          color="grey-7"
          class="edit-hover-btn q-ml-xs"
          @click.stop="startEditing(true)"
        >
          <q-tooltip anchor="top middle" self="bottom middle">Edit</q-tooltip>
        </q-btn>
      </div>

      <div
        v-if="isSavedYes"
        class="q-mt-sm"
        :style="{ maxWidth: maxWidth }"
        @click.stop="startEditing(false)"
      >
        <slot name="display-details" />
      </div>
    </div>

    <!-- Edit Mode -->
    <div
      v-else
      ref="editContainerRef"
      class="inline-input-wrapper"
      @keydown.esc.prevent="cancelEditing"
      @focusout="onEditFocusOut"
    >
      <span class="field-label">{{ label }}</span>

      <q-select
        ref="selectRef"
        v-model="draftAnswer"
        :options="options"
        :option-label="optionLabel"
        :option-value="optionValue"
        :emit-value="emitValue"
        :map-options="mapOptions"
        dense
        outlined
        hide-bottom-space
        :disable="saving"
        :style="{ maxWidth: selectMaxWidth || maxWidth }"
        :class="isDraftYes ? 'text-positive text-weight-bold' : 'text-negative'"
        class="inline-q-select"
      >
        <template v-if="!isDraftYes" #append>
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

      <div v-if="isDraftYes" ref="detailsEditRef" class="q-mt-sm" :style="{ maxWidth: maxWidth }">
        <slot
          name="edit-details"
          :draft-details="draftDetails"
          :saving="saving"
          :handle-save="handleSave"
          :cancel-editing="cancelEditing"
        />

        <div class="row items-center justify-end q-gutter-xs q-mt-xs">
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
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, watch, onBeforeUnmount, inject } from 'vue'
import { useQuasar } from 'quasar'
import { useInlineField } from '@/composables/useInlineField'
import { YES_NO_OPTIONS } from '@/constants/pdsOptions'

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
  options: {
    type: Array,
    default: () => YES_NO_OPTIONS,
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
  yesValue: {
    type: [String, Number],
    default: 'YES',
  },
  disable: {
    type: Boolean,
    default: false,
  },
  maxWidth: {
    type: String,
    default: '100%',
  },
  selectMaxWidth: {
    type: String,
    default: null,
  },
  initDraft: {
    type: Function,
    required: true,
  },
  saveHandler: {
    type: Function,
    required: true,
  },
})

const $q = useQuasar()
const pdsCanEdit = inject('pdsCanEdit', { value: true })
const isDisabled = computed(() => props.disable || !pdsCanEdit.value)

const isEditing = ref(false)
const saving = ref(false)
const draftAnswer = ref('')
const draftDetails = ref({})
const initialSnapshot = ref('')
const editContainerRef = ref(null)
const detailsEditRef = ref(null)
const selectRef = ref(null)

const instanceId = Symbol('other-info-question-group')
const { setActive, clearActive } = useInlineField(instanceId)
let cancelledWhileSaving = false

function matchesYes(val) {
  if (val === null || val === undefined || val === '') return false
  return String(val) === String(props.yesValue)
}

const isSavedYes = computed(() => matchesYes(props.modelValue))
const isDraftYes = computed(() => matchesYes(draftAnswer.value))

const displayAnswer = computed(() => {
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
      return String(val) === String(props.modelValue)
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

function cloneDraft(val) {
  return JSON.parse(JSON.stringify(val ?? {}))
}

function focusFirstDetail() {
  const firstDetailInput = detailsEditRef.value?.querySelector(
    'input:not([disabled]), [tabindex]:not([tabindex="-1"]):not([aria-disabled="true"])',
  )
  if (firstDetailInput) {
    firstDetailInput.focus()
    return true
  }
  return false
}

function startEditing(focusSelect = false) {
  if (isDisabled.value || saving.value) return
  cancelledWhileSaving = false
  setActive(cancelEditing)

  const initialDetails = cloneDraft(props.initDraft())
  draftAnswer.value = props.modelValue ?? ''
  draftDetails.value = initialDetails
  initialSnapshot.value = JSON.stringify({
    answer: draftAnswer.value,
    details: initialDetails,
  })
  isEditing.value = true

  nextTick(() => {
    if (focusSelect) {
      selectRef.value?.focus()
    } else if (!focusFirstDetail()) {
      selectRef.value?.focus()
    }
  })
}

function cancelEditing() {
  if (saving.value) {
    cancelledWhileSaving = true
    return
  }
  draftAnswer.value = ''
  draftDetails.value = {}
  initialSnapshot.value = ''
  isEditing.value = false
  clearActive()
}

function onDocumentMouseDown(event) {
  if (!isEditing.value || saving.value) return
  const target = event.target
  if (editContainerRef.value?.contains(target)) return
  if (target?.closest?.('.q-menu, .q-dialog')) return
  handleSave()
}

function onEditFocusOut(event) {
  if (!isEditing.value || saving.value) return
  const nextTarget = event.relatedTarget
  // Null relatedTarget happens on non-focusable clicks (handled by mousedown) and native date pickers
  if (!nextTarget) return
  if (editContainerRef.value?.contains(nextTarget)) return
  if (nextTarget.closest?.('.q-menu, .q-dialog')) return
  handleSave()
}

watch(
  () => [isEditing.value, isDraftYes.value],
  ([nowEditing, nowYes], [wasEditing, wasYes]) => {
    if (wasEditing && nowEditing && !wasYes && nowYes) {
      nextTick(() => {
        focusFirstDetail()
      })
    }
  },
)

watch(isEditing, (editing) => {
  if (editing) {
    document.addEventListener('mousedown', onDocumentMouseDown, true)
  } else {
    document.removeEventListener('mousedown', onDocumentMouseDown, true)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onDocumentMouseDown, true)
  clearActive()
})

async function handleSave() {
  if (saving.value) return

  const currentSnapshot = JSON.stringify({
    answer: draftAnswer.value,
    details: draftDetails.value,
  })
  if (currentSnapshot === initialSnapshot.value) {
    draftAnswer.value = ''
    draftDetails.value = {}
    initialSnapshot.value = ''
    isEditing.value = false
    clearActive()
    return
  }

  cancelledWhileSaving = false
  saving.value = true

  try {
    await props.saveHandler(draftAnswer.value, cloneDraft(draftDetails.value))
    draftAnswer.value = ''
    draftDetails.value = {}
    initialSnapshot.value = ''
    isEditing.value = false
    clearActive()
    $q.notify({
      type: 'positive',
      message: `Field updated successfully`,
      position: 'top',
      timeout: 1500,
    })
  } catch (error) {
    console.error('Failed to save field:', error)
    if (cancelledWhileSaving) {
      draftAnswer.value = ''
      draftDetails.value = {}
      initialSnapshot.value = ''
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

.inline-input-wrapper :deep(.action-btn) {
  transition: transform 0.15s ease;
}

.inline-input-wrapper :deep(.action-btn:hover) {
  transform: scale(1.1);
}
</style>
