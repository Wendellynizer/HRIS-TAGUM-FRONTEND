const PER_PAGE = 100
const inFlightRequests = new Map()

/**
 * Normalize legacy PMIS codes (inconsistent padding/casing) for reliable map lookups.
 */
export function normalizeLookupKey(value) {
  return String(value ?? '')
    .trim()
    .toUpperCase()
}

export function normalizeOffice(raw, fallbackCode = '') {
  if (!raw) return null
  if (typeof raw === 'string') {
    const code = String(fallbackCode ?? '').trim()
    const description = raw.trim()
    return code || description ? { id: null, office_code: code, description, abbr: '' } : null
  }
  const office_code = raw.office_code ?? raw.code ?? raw.Codes ?? fallbackCode ?? ''
  const description = raw.description ?? raw.Descriptions ?? raw.name ?? ''
  const abbr = raw.abbr ?? raw.Abbr ?? ''
  if (!office_code && !description && !abbr) return null
  return {
    id: raw.id ?? raw.PMID ?? null,
    office_code,
    description,
    abbr,
  }
}

export function normalizeDivision(raw, { officeCode = '', divisionCode = '' } = {}) {
  if (!raw) return null
  if (typeof raw === 'string') {
    const code = String(divisionCode ?? '').trim()
    const description = raw.trim()
    return code || description
      ? { id: null, office_code: officeCode, code, description, abbr: '' }
      : null
  }
  const office_code = raw.office_code ?? raw.OffCodes ?? officeCode ?? ''
  const code = raw.code ?? raw.division_code ?? raw.Codes ?? divisionCode ?? ''
  const description = raw.description ?? raw.Descriptions ?? raw.name ?? ''
  const abbr = raw.abbr ?? raw.Abbr ?? ''
  if (!code && !description && !abbr) return null
  return {
    id: raw.id ?? raw.PMID ?? null,
    office_code,
    code,
    description,
    abbr,
  }
}

export function normalizeSection(
  raw,
  { officeCode = '', divisionCode = '', sectionCode = '' } = {},
) {
  if (!raw) return null
  if (typeof raw === 'string') {
    const section_code = String(sectionCode ?? '').trim()
    const description = raw.trim()
    return section_code || description
      ? {
          id: null,
          office_code: officeCode,
          division_code: divisionCode,
          section_code,
          description,
          abbr: '',
        }
      : null
  }
  const office_code = raw.office_code ?? raw.OffCodes ?? officeCode ?? ''
  const division_code = raw.division_code ?? raw.DivCodes ?? divisionCode ?? ''
  const section_code = raw.section_code ?? raw.code ?? raw.Codes ?? sectionCode ?? ''
  const description = raw.description ?? raw.Descriptions ?? raw.name ?? ''
  const abbr = raw.abbr ?? raw.Abbr ?? ''
  if (!section_code && !description && !abbr) return null
  return {
    id: raw.id ?? raw.PMID ?? null,
    office_code,
    division_code,
    section_code,
    description,
    abbr,
  }
}

export function extractEmbeddedOffice(item) {
  return normalizeOffice(
    item?.office ??
      (item?.office_name || item?.office_description
        ? {
            office_code: item.office_code,
            description: item.office_description ?? item.office_name,
            abbr: item.office_abbr ?? '',
          }
        : null),
    item?.office_code,
  )
}

export function extractEmbeddedDivision(item) {
  return normalizeDivision(
    item?.division ??
      (item?.division_name || item?.division_description
        ? {
            office_code: item.office_code,
            code: item.division_code,
            description: item.division_description ?? item.division_name,
            abbr: item.division_abbr ?? '',
          }
        : null),
    { officeCode: item?.office_code, divisionCode: item?.division_code },
  )
}

export function extractEmbeddedSection(item) {
  return normalizeSection(
    item?.section ??
      (item?.section_name || item?.section_description
        ? {
            office_code: item.office_code,
            division_code: item.division_code,
            section_code: item.section_code,
            description: item.section_description ?? item.section_name,
            abbr: item.section_abbr ?? '',
          }
        : null),
    {
      officeCode: item?.office_code,
      divisionCode: item?.division_code,
      sectionCode: item?.section_code,
    },
  )
}

/**
 * Merge normalized lookup records into an existing list, deduplicating by key and sorting by label.
 */
export function mergeLookupRecords(existing, incoming, getKey, { replace = false } = {}) {
  const map = new Map(replace ? [] : existing.map((item) => [getKey(item), item]))
  for (const item of incoming) {
    if (!item) continue
    const key = getKey(item)
    if (!key || key.replace(/\|/g, '') === '') continue
    const prev = map.get(key)
    if (!prev || (!prev.description && item.description) || replace) {
      map.set(key, item)
    }
  }
  return Array.from(map.values()).sort((a, b) =>
    String(a.description || getKey(a)).localeCompare(
      String(b.description || getKey(b)),
      undefined,
      { numeric: true, sensitivity: 'base' },
    ),
  )
}

export function readLibraryCache(cacheKey) {
  if (!cacheKey) return null
  try {
    const cached = sessionStorage.getItem(cacheKey)
    if (!cached) return null
    const parsed = JSON.parse(cached)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function clearLibraryCache(cacheKey) {
  if (!cacheKey) return
  try {
    sessionStorage.removeItem(cacheKey)
  } catch {
    // ignore storage errors
  }
}

/**
 * Invalidate cache only when live data now includes embedded relations that the cached rows lacked.
 */
export function invalidateStaleCacheIfUpgraded(cacheKey, livePayload, hasEmbeddedFn) {
  const liveRows = Array.isArray(livePayload) ? livePayload : (livePayload?.data ?? [])
  if (!Array.isArray(liveRows) || liveRows.length === 0) return
  if (!liveRows.some(hasEmbeddedFn)) return

  const cached = readLibraryCache(cacheKey)
  if (cached && cached.length > 0 && !cached.some(hasEmbeddedFn)) {
    clearLibraryCache(cacheKey)
  }
}

export async function fetchAllLibraryPages(
  fetcher,
  cacheKey,
  { force = false, onFirstPayload = null } = {},
) {
  if (!force && cacheKey) {
    const cached = readLibraryCache(cacheKey)
    if (cached) return cached
  }

  if (!force && cacheKey && inFlightRequests.has(cacheKey)) {
    return inFlightRequests.get(cacheKey)
  }

  const requestPromise = (async () => {
    const first = await fetcher({ page: 1, per_page: PER_PAGE })
    const payload = first.data
    if (typeof onFirstPayload === 'function') {
      onFirstPayload(payload)
    }

    const rows = [...(payload.data ?? payload)]
    const last = payload.meta?.last_page ?? payload.last_page ?? 1

    if (last > 1) {
      const rest = await Promise.all(
        Array.from({ length: last - 1 }, (_, i) => fetcher({ page: i + 2, per_page: PER_PAGE })),
      )
      rest.forEach((r) => rows.push(...(r.data.data ?? r.data)))
    }

    if (cacheKey) {
      try {
        sessionStorage.setItem(cacheKey, JSON.stringify(rows))
      } catch {
        // storage full or unavailable, ignore
      }
    }
    return rows
  })()

  if (cacheKey) {
    inFlightRequests.set(cacheKey, requestPromise)
  }

  try {
    return await requestPromise
  } finally {
    if (cacheKey && inFlightRequests.get(cacheKey) === requestPromise) {
      inFlightRequests.delete(cacheKey)
    }
  }
}
