import { defineStore } from 'pinia'
import { ref } from 'vue'
import reportService from '@/services/reportService'

export const useReportsStore = defineStore('reports', () => {
  const schema = ref(null)
  const loading = ref(false)
  const error = ref(null)
  let fetchPromise = null

  async function fetchSchema({ force = false } = {}) {
    if (schema.value && !force) {
      return schema.value
    }

    if (fetchPromise) {
      return fetchPromise
    }

    fetchPromise = (async () => {
      loading.value = true
      error.value = null
      try {
        const res = await reportService.getSchema()
        schema.value = res.data?.data || res.data
        return schema.value
      } catch (err) {
        error.value = err
        console.error('Failed to prefetch report schema:', err)
        return null
      } finally {
        loading.value = false
      }
    })()

    try {
      return await fetchPromise
    } finally {
      fetchPromise = null
    }
  }

  function reset() {
    schema.value = null
    loading.value = false
    error.value = null
    fetchPromise = null
  }

  return {
    schema,
    loading,
    error,
    fetchSchema,
    reset,
  }
})
