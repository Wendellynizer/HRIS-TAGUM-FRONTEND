import { reactive } from 'vue'

/**
 * Helper to uppercase all string values in an item except exclusions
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

/**
 * Composable to manage modal dialogs for list-based sub-tables in PDS
 * Supports both adding new items and editing existing items in-place.
 *
 * @param {Function} createDefaultItem - Function returning default draft form state
 * @param {Function} getTargetList - Function returning the target array to push to/update/splice
 * @param {Function} [onBeforeSave] - Optional transform hook before item is pushed or updated
 */
export function useFormTableDialog(
  createDefaultItem,
  getTargetList,
  onBeforeSave = null,
  onBeforeEdit = null,
) {
  const dialog = reactive({
    isOpen: false,
    editIndex: null,
    form: createDefaultItem(),

    get isEditing() {
      return dialog.editIndex !== null && dialog.editIndex >= 0
    },

    open() {
      dialog.editIndex = null
      dialog.form = createDefaultItem()
      dialog.isOpen = true
    },

    editItem(index) {
      const list = getTargetList()
      if (list && index >= 0 && index < list.length) {
        dialog.editIndex = index
        const raw = JSON.parse(JSON.stringify(list[index]))
        dialog.form = onBeforeEdit ? onBeforeEdit(raw) : raw
        dialog.isOpen = true
      }
    },

    close() {
      dialog.isOpen = false
      dialog.editIndex = null
      dialog.form = createDefaultItem()
    },

    saveItem() {
      const list = getTargetList()
      if (!list) {
        dialog.close()
        return
      }

      let item = { ...dialog.form }

      if (onBeforeSave) {
        item = onBeforeSave(item, dialog.isEditing ? dialog.editIndex : list.length)
      }

      item = uppercaseFields(item)

      if (dialog.isEditing) {
        // Update in-place while preserving non-form properties (like pmid/id)
        list[dialog.editIndex] = { ...list[dialog.editIndex], ...item }
      } else {
        list.push(item)
      }

      dialog.close()
    },

    // Alias for backward compatibility with existing @submit="dialog.addItem"
    addItem() {
      dialog.saveItem()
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
