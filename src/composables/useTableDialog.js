import { ref } from 'vue'

/**
 * Composable to manage modal dialogs for list-based sub-tables in PDS
 * @param {Function} getDefaults - Function returning default draft form state
 * @param {Function} getTargetArray - Function returning the target array to push to/splice from
 * @param {Function} [onBeforeAdd] - Optional transform hook before item is pushed
 */
export function useTableDialog(getDefaults, getTargetArray, onBeforeAdd = null) {
  const isOpen = ref(false)
  const form = ref(getDefaults())

  function open() {
    form.value = getDefaults()
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
    form.value = getDefaults()
  }

  function addItem() {
    const list = getTargetArray()
    let payload = { ...form.value }

    if (onBeforeAdd) {
      payload = onBeforeAdd(payload, list ? list.length : 0)
    }

    if (list) {
      list.push(payload)
    }
    close()
  }

  function removeItem(index) {
    const list = getTargetArray()
    if (list && index >= 0 && index < list.length) {
      list.splice(index, 1)
    }
  }

  return {
    isOpen,
    form,
    open,
    close,
    addItem,
    removeItem,
  }
}
