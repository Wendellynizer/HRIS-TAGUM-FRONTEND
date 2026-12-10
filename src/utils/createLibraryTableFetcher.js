function paginateRows(rows, params) {
  const sortBy = params.sort_by ?? params.sortBy
  const sortDirection = params.sort_direction ?? params.sortByDirection
  const sortedRows = sortBy
    ? [...rows].sort((left, right) => {
        const result = String(left?.[sortBy] ?? '').localeCompare(
          String(right?.[sortBy] ?? ''),
          undefined,
          { numeric: true, sensitivity: 'base' },
        )
        return sortDirection === 'desc' ? -result : result
      })
    : rows
  const perPage = Math.max(1, Number(params.per_page ?? params.perPage) || 10)
  const total = sortedRows.length
  const lastPage = Math.max(1, Math.ceil(total / perPage))
  const currentPage = Math.min(Math.max(1, Number(params.page) || 1), lastPage)
  const start = (currentPage - 1) * perPage

  return {
    data: sortedRows.slice(start, start + perPage),
    from: total ? start + 1 : 0,
    to: Math.min(start + perPage, total),
    total,
    last_page: lastPage,
    current_page: currentPage,
    per_page: perPage,
  }
}

export function createLibraryTableFetcher({
  fetchPage,
  fetchAll,
  mapRow,
  filterRows,
  shouldFilter,
}) {
  let cachedRows = null
  let forceReload = false

  async function fetchData(params) {
    if (shouldFilter(params)) {
      if (!cachedRows) {
        cachedRows = (await fetchAll(forceReload)).map(mapRow)
        forceReload = false
      }
      return paginateRows(filterRows(cachedRows, params), params)
    }

    const response = await fetchPage(params)
    const payload = response.data
    const rows = Array.isArray(payload) ? payload : (payload?.data ?? [])
    return Array.isArray(payload)
      ? { data: rows.map(mapRow), total: rows.length }
      : { ...payload, data: rows.map(mapRow) }
  }

  fetchData.invalidate = () => {
    cachedRows = null
    forceReload = true
  }

  return fetchData
}
