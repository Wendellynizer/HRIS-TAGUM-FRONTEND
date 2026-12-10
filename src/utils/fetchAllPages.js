const PER_PAGE = 100

export async function fetchAllPages(fetcher, cacheKey, { force = false } = {}) {
  if (!force) {
    try {
      const cached = sessionStorage.getItem(cacheKey)
      if (cached) return JSON.parse(cached)
    } catch {
      // ignore bad cache
    }
  }

  const first = await fetcher({ page: 1, per_page: PER_PAGE })
  const payload = first.data
  const rows = [...(payload.data ?? payload)]
  const last = payload.meta?.last_page ?? payload.last_page ?? 1

  if (last > 1) {
    const rest = await Promise.all(
      Array.from({ length: last - 1 }, (_, i) => fetcher({ page: i + 2, per_page: PER_PAGE })),
    )
    rest.forEach((r) => rows.push(...(r.data.data ?? r.data)))
  }

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(rows))
  } catch {
    // storage full or unavailable, ignore
  }
  return rows
}
