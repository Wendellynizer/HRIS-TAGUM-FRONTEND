import { reactive } from 'vue'

/**
 * Composable to manage modal dialogs for list-based sub-tables in PDS
 * @param {Function} createDefaultItem - Function returning default draft form state
 * @param {Function} getTargetList - Function returning the target array to push to/splice from
 * @param {Function} [onBeforeAdd] - Optional transform hook before item is pushed
 */
function uppercaseFields(item) {
  if (!item || typeof item !== 'object') return item
  const result = { ...item }
  for (const [key, value] of Object.entries(result)) {
    if (typeof value === 'string') {
      result[key] = value.trim().toUpperCase()
    }
  }
  return result
}

export function useFormTableDialog(createDefaultItem, getTargetList, onBeforeAdd = null) {
  const dialog = reactive({
    isOpen: false,
    form: createDefaultItem(),

    open() {
      dialog.form = createDefaultItem()
      dialog.isOpen = true
    },

    close() {
      dialog.isOpen = false
      dialog.form = createDefaultItem()
    },

    addItem() {
      const list = getTargetList()
      let item = { ...dialog.form }

      if (onBeforeAdd) {
        item = onBeforeAdd(item, list ? list.length : 0)
      }

      item = uppercaseFields(item)

      if (list) {
        list.push(item)
      }
      dialog.close()
    },

    removeItem(index) {
      const list = getTargetList()
      if (list && index >= 0 && index < list.length) {
        list.splice(index, 1)
      }
    },
  })

  return dialog
}

// Backwards compatibility alias
export { useFormTableDialog as useTableDialog }
