import { ref } from 'vue'

/**
 * Composable to manage Quasar QSelect search/filter logic
 * @param {import('vue').Ref<Array>} sourceListRef - Ref containing the full list of options
 * @param {string|Function} [searchProp='description'] - Property name or function to extract search string
 */
export function useSelectFilter(sourceListRef, searchProp = 'description') {
  const filteredOptions = ref([])

  function filter(val, update) {
    const list = sourceListRef.value || []

    if (!val || val === '') {
      update(() => {
        filteredOptions.value = list
      })
      return
    }

    update(() => {
      const needle = val.toLowerCase()
      filteredOptions.value = list.filter((item) => {
        const targetStr =
          typeof searchProp === 'function'
            ? searchProp(item)
            : typeof item === 'object' && item !== null
              ? item[searchProp] || ''
              : String(item || '')
        return targetStr.toLowerCase().includes(needle)
      })
    })
  }

  return {
    filteredOptions,
    filter,
  }
}
