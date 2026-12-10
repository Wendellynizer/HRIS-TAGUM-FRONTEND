import { ref, watch, onMounted, onUnmounted } from 'vue'

/**
 * Composable for managing server-side paginated tables with Quasar components.
 *
 * @param {Function} fetchData - Async function to fetch data. Receives query params: { page, per_page, search, sort_by, sort_direction, ...extraParams }
 * @param {Object} [options={}] - Configuration options
 * @param {Object} [options.initialPagination={}] - Initial pagination state
 * @param {string} [options.initialSearch=''] - Initial search string
 * @param {number} [options.debounce=400] - Debounce delay for search in milliseconds
 * @param {boolean} [options.immediate=true] - Whether to fetch records immediately on mounted
 * @param {Function} [options.transformParams] - Optional hook to transform outgoing query parameters
 * @param {Function} [options.transformResponse] - Optional hook to transform incoming API response
 * @param {Function} [options.onSuccess] - Callback when fetch succeeds
 * @param {Function} [options.onError] - Callback when fetch fails
 */
export function usePaginatedTable(fetchData, options = {}) {
  const {
    initialPagination = {},
    initialSearch = '',
    debounce = 400,
    immediate = true,
    transformParams = null,
    transformResponse = null,
    onSuccess = null,
    onError = null,
  } = options

  const searchQuery = ref(initialSearch)
  const loading = ref(false)
  const error = ref(null)

  const records = ref({
    data: [],
    from: 0,
    to: 0,
    total: 0,
    last_page: 1,
    current_page: 1,
    per_page: initialPagination.rowsPerPage ?? 5,
  })

  const pagination = ref({
    sortBy: initialPagination.sortBy ?? 'name',
    descending: initialPagination.descending ?? false,
    page: initialPagination.page ?? 1,
    rowsPerPage: initialPagination.rowsPerPage ?? 5,
    rowsNumber: initialPagination.rowsNumber ?? 0,
  })

  let searchTimeout = null

  /**
   * Fetch paginated records from the server
   * @param {Object} [extraParams={}] - Optional additional parameters to merge into the request
   */
  async function fetchRecords(extraParams = {}) {
    loading.value = true
    error.value = null

    try {
      let params = {
        page: pagination.value.page,
        per_page: pagination.value.rowsPerPage,
        search: searchQuery.value?.trim() || undefined,
        sort_by: pagination.value.sortBy || undefined,
        sort_direction: pagination.value.descending ? 'desc' : 'asc',
        ...extraParams,
      }

      if (typeof transformParams === 'function') {
        params = transformParams(params)
      }

      const response = await fetchData(params)

      const resData =
        typeof transformResponse === 'function'
          ? transformResponse(response)
          : response?.data?.data &&
              Array.isArray(response?.data?.data) &&
              response?.data?.total !== undefined
            ? response.data
            : Array.isArray(response?.data) && response?.total !== undefined
              ? response
              : response?.data || response

      const dataList = Array.isArray(resData?.data)
        ? resData.data
        : Array.isArray(resData)
          ? resData
          : []

      const currentPage =
        Number(resData?.current_page ?? resData?.meta?.current_page) ||
        Number(resData?.currentPage ?? resData?.meta?.currentPage) ||
        Number(pagination.value.page) ||
        1
      const perPage =
        Number(resData?.per_page ?? resData?.meta?.per_page) ||
        Number(resData?.perPage ?? resData?.meta?.perPage) ||
        Number(pagination.value.rowsPerPage) ||
        5
      const total =
        Number(resData?.total ?? resData?.meta?.total) ||
        (Array.isArray(resData) ? resData.length : 0)
      const lastPage =
        Number(resData?.last_page ?? resData?.meta?.last_page) ||
        (total > 0 ? Math.ceil(total / perPage) : 1)
      const from =
        Number(resData?.from ?? resData?.meta?.from) ||
        (total > 0 ? (currentPage - 1) * perPage + 1 : 0)
      const to = Number(resData?.to ?? resData?.meta?.to) || Math.min(currentPage * perPage, total)

      records.value = {
        ...(typeof resData === 'object' && resData !== null ? resData : {}),
        data: dataList,
        from,
        to,
        total,
        last_page: lastPage,
        current_page: currentPage,
        per_page: perPage,
      }

      pagination.value.page = currentPage
      pagination.value.rowsPerPage = perPage
      pagination.value.rowsNumber = total

      if (typeof onSuccess === 'function') {
        onSuccess(records.value, response)
      }

      return response
    } catch (err) {
      error.value = err
      console.error('Failed to fetch paginated data:', err)
      if (typeof onError === 'function') {
        onError(err)
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Quasar table request handler for server-side pagination / sorting
   * @param {Object} props - Quasar request props ({ pagination, filter, getCellValue })
   */
  function onRequest(props) {
    if (props?.pagination) {
      const { page, rowsPerPage, sortBy, descending } = props.pagination
      pagination.value.page = page
      pagination.value.rowsPerPage = rowsPerPage
      pagination.value.sortBy = sortBy
      pagination.value.descending = descending
    }
    return fetchRecords()
  }

  /**
   * Handler for custom page changes
   * @param {number} newPage
   */
  function onPageChange(newPage) {
    pagination.value.page = newPage
    return fetchRecords()
  }

  /**
   * Handler for rows per page changes
   * @param {number} newRowsPerPage
   */
  function onRowsPerPageChange(newRowsPerPage) {
    pagination.value.rowsPerPage = newRowsPerPage
    pagination.value.page = 1
    return fetchRecords()
  }

  /**
   * Reset pagination and search query to initial defaults
   */
  function reset() {
    searchQuery.value = initialSearch
    pagination.value = {
      sortBy: initialPagination.sortBy ?? 'name',
      descending: initialPagination.descending ?? false,
      page: initialPagination.page ?? 1,
      rowsPerPage: initialPagination.rowsPerPage ?? 5,
      rowsNumber: 0,
    }
    return fetchRecords()
  }

  // Watch for search query input changes and trigger debounced fetch
  watch(searchQuery, (newVal, oldVal) => {
    if (newVal === oldVal) return
    if (searchTimeout) clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      pagination.value.page = 1
      fetchRecords()
    }, debounce)
  })

  if (immediate) {
    onMounted(() => {
      fetchRecords()
    })
  }

  onUnmounted(() => {
    if (searchTimeout) clearTimeout(searchTimeout)
  })

  return {
    records,
    pagination,
    searchQuery,
    loading,
    error,
    fetchRecords,
    onRequest,
    onPageChange,
    onRowsPerPageChange,
    reset,
  }
}

// Convenient alias
export { usePaginatedTable as usePagination }
