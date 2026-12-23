import { reactive, computed, shallowRef, readonly, toValue } from 'vue'

export const EDITABLE_DRAFT_KEY = Symbol('editable-draft')

export function isEmptyValue(value) {
  return value == null || String(value).trim() === ''
}

export function isSameValue(a, b) {
  if (a === b) return true
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    return JSON.stringify(a) === JSON.stringify(b)
  }
  return String(a ?? '') === String(b ?? '')
}

export function useEditableDraft({ editing = false, disabled = false } = {}) {
  const changes = reactive(Object.create(null))
  const errors = reactive(Object.create(null))
  const activeField = shallowRef(null)

  const isEditing = computed(() => Boolean(toValue(editing)))
  const isDisabled = computed(() => Boolean(toValue(disabled)))
  const dirtyCount = computed(() => Object.keys(changes).length)
  const hasChanges = computed(() => dirtyCount.value > 0)
  const errorCount = computed(() => Object.keys(errors).length)
  const hasErrors = computed(() => errorCount.value > 0)

  function setChange(fieldName, newValue, originalValue) {
    if (isSameValue(newValue, originalValue)) {
      delete changes[fieldName]
    } else {
      changes[fieldName] = newValue
    }
  }

  function clearChange(fieldName) {
    delete changes[fieldName]
  }

  function setError(fieldName, message) {
    if (message) {
      errors[fieldName] = message
    } else {
      delete errors[fieldName]
    }
  }

  function clearError(fieldName) {
    delete errors[fieldName]
  }

  function isDirty(fieldName) {
    return fieldName in changes
  }

  function getValue(fieldName, fallback) {
    return isDirty(fieldName) ? changes[fieldName] : fallback
  }

  function setActiveField(fieldName) {
    activeField.value = fieldName
  }

  function clearActiveField(fieldName) {
    if (activeField.value === fieldName) {
      activeField.value = null
    }
  }

  function reset() {
    Object.keys(changes).forEach((key) => delete changes[key])
    Object.keys(errors).forEach((key) => delete errors[key])
    activeField.value = null
  }

  function getChangedPayload() {
    return { ...changes }
  }

  return {
    isEditing,
    isDisabled,
    changes: readonly(changes),
    errors: readonly(errors),
    activeField: readonly(activeField),
    dirtyCount,
    hasChanges,
    errorCount,
    hasErrors,
    setChange,
    clearChange,
    setError,
    clearError,
    isDirty,
    getValue,
    setActiveField,
    clearActiveField,
    reset,
    getChangedPayload,
  }
}
