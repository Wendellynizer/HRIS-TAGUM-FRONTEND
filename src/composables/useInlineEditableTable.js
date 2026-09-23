import { ref, computed } from 'vue'
import { useQuasar } from 'quasar'

export function useInlineEditableTable(options) {
  const {
    originalRows, // computed or ref array
    recordId, // computed or ref string
    updateApiMethod, // function e.g., pdsService.updateChildren
    successMessage = 'Records updated successfully.',
    errorMessage = 'Failed to update records.',
    createDefaultRow = () => ({}), // function returning default new row
    cleanPayload = (row) => row, // function to strip temp keys for API payload and comparison
  } = options

  const $q = useQuasar()

  const isEditing = ref(false)
  const saving = ref(false)
  const draftRows = ref([])
  const deletedIdList = ref([])
  let tempKeyCounter = 0

  // The view mode rows, adding a unique _key to each for v-for
  const displayRows = computed(() => {
    return (originalRows.value || []).map((row, idx) => ({
      ...row,
      _key: row.id || `view-${idx}`,
    }))
  })

  // Count active rows (taking draft or view mode into account)
  const activeRowCount = computed(() => {
    if (isEditing.value) {
      return draftRows.value.length
    }
    return originalRows.value?.length || 0
  })

  function startEditing() {
    if (!recordId.value) return

    deletedIdList.value = []

    // Deep clone original rows and add tracking metadata
    draftRows.value = (originalRows.value || []).map((row) => {
      const cloned = JSON.parse(JSON.stringify(row))
      return {
        ...cloned,
        _orig_snapshot: JSON.stringify(cleanPayload(cloned)), // store original clean state
        _key: cloned.id || `orig-${++tempKeyCounter}`,
      }
    })

    isEditing.value = true
  }

  function cancelEditing() {
    draftRows.value = []
    deletedIdList.value = []
    isEditing.value = false
  }

  function addRow() {
    draftRows.value.push({
      ...createDefaultRow(),
      _key: `new-${++tempKeyCounter}`,
      id: null,
    })
  }

  function removeRow(row) {
    if (row.id) {
      deletedIdList.value.push(row.id)
    }
    draftRows.value = draftRows.value.filter((item) => item._key !== row._key)
  }

  async function saveChanges() {
    if (saving.value) return

    const created = []
    const updated = []
    const deleted = [...deletedIdList.value]

    for (const item of draftRows.value) {
      const cleaned = cleanPayload(item)

      // Basic check: if row is completely empty based on developer's logic, skip
      if (!cleaned) continue

      if (!item.id) {
        created.push(cleaned)
      } else {
        const currentSnapshot = JSON.stringify(cleaned)
        if (currentSnapshot !== item._orig_snapshot) {
          cleaned.id = item.id // Ensure ID is present for updates
          updated.push(cleaned)
        }
      }
    }

    if (created.length === 0 && updated.length === 0 && deleted.length === 0) {
      isEditing.value = false
      return
    }

    const payload = { created, updated, deleted }
    saving.value = true

    try {
      const res = await updateApiMethod(recordId.value, payload)
      const resData = res?.data

      const updatedArray = resData?.data || resData

      isEditing.value = false
      deletedIdList.value = []
      draftRows.value = []

      $q.notify({
        type: 'positive',
        message: resData?.message || successMessage,
        position: 'top',
        timeout: 2000,
      })

      return { success: true, data: updatedArray }
    } catch (error) {
      console.error('Failed to update table:', error)
      $q.notify({
        type: 'negative',
        message: error?.response?.data?.message || errorMessage,
        position: 'top',
        timeout: 3000,
      })
      return { success: false, error }
    } finally {
      saving.value = false
    }
  }

  return {
    isEditing,
    saving,
    draftRows,
    displayRows,
    activeRowCount,
    startEditing,
    cancelEditing,
    addRow,
    removeRow,
    saveChanges,
  }
}
