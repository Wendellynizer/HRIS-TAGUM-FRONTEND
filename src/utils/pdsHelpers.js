import { createPDS } from '@/models/pds'

export const EXCLUDED_UPPERCASE_KEYS = new Set([
  'email',
  'email_add',
  'profile_pic',
  'path',
  'url',
  'password',
  'citizenship_status',
  'citizenshipStatus',
])

export const ARRAY_FIELDS_CONFIG = {
  children: { idKey: 'pmid' },
  education: { idKey: 'pmid' },
  civil_service: { idKey: 'pmid' },
  references: { idKey: 'pmid' },
  trainings: { idKey: 'pmid' },
  experience: { idKey: 'id' },
  ngo: { idKey: 'id' },
  non_academic: { idKey: 'id' },
  organization: { idKey: 'id' },
  skills_list: { idKey: 'id' },
}

export const DEFAULT_PWD_VALUES = {
  chronic: '0',
  psychosocial: '0',
  orthopedic: '0',
  communication: '0',
  learning: '0',
  mental: '0',
  visual: '0',
}

export const DECLARATION_QUESTION_KEYS = ['q1', 'q11', 'q2', 'q22', 'q3', 'q4', 'q5', 'q6', 'q7']

export const IGNORED_SCALAR_DIFF_KEYS = new Set([
  'id',
  'created_at',
  'updated_at',
  'deleted_at',
  'name',
  'personal_addt',
  'pwd',
  'profile_pic',
  '_photoFile',
  ...Object.keys(ARRAY_FIELDS_CONFIG),
])

/**
 * Creates a deep copy of a serializable object.
 */
export function cloneRecord(data) {
  return data ? JSON.parse(JSON.stringify(data)) : null
}

/**
 * Recursively converts string values in payload to uppercase,
 * preserving excluded keys like email and file paths.
 */
export function uppercasePayload(data, fieldKey = '') {
  if (typeof data === 'string') {
    return EXCLUDED_UPPERCASE_KEYS.has(fieldKey) ? data.trim() : data.trim().toUpperCase()
  }
  if (Array.isArray(data)) {
    return data.map((element) => uppercasePayload(element, fieldKey))
  }
  if (data !== null && typeof data === 'object') {
    return Object.fromEntries(
      Object.entries(data).map(([propertyKey, propertyValue]) => [
        propertyKey,
        uppercasePayload(propertyValue, propertyKey),
      ]),
    )
  }
  return data
}

/**
 * Extracts the item identifier checking target idKey, id, or pmid.
 */
export function extractItemId(item, defaultIdKey = 'id') {
  if (!item) return null
  const itemId = item[defaultIdKey] ?? item.id ?? item.pmid
  return itemId !== undefined && itemId !== null && itemId !== '' ? itemId : null
}

/**
 * Checks if an item in an array has modified values compared to original snapshot.
 */
export function isItemChanged(originalItem, currentItem) {
  if (!originalItem) return true
  const propertyKeys = new Set([...Object.keys(originalItem), ...Object.keys(currentItem || {})])

  for (const propertyKey of propertyKeys) {
    if (propertyKey === 'id' || propertyKey === 'pmid') continue
    const originalValue = originalItem[propertyKey] ?? ''
    const currentValue = currentItem?.[propertyKey] ?? ''
    if (String(originalValue).trim() !== String(currentValue).trim()) {
      return true
    }
  }
  return false
}

/**
 * Computes created, updated, and deleted diffs for a single array field.
 */
export function diffArrayCollection(originalList = [], currentList = [], idKey = 'id') {
  const created = []
  const updated = []
  const deleted = []

  for (const originalItem of originalList) {
    const originalItemId = extractItemId(originalItem, idKey)
    if (originalItemId !== null) {
      const existsInCurrent = currentList.some(
        (currentItem) => extractItemId(currentItem, idKey) === originalItemId,
      )
      if (!existsInCurrent) {
        deleted.push(originalItemId)
      }
    }
  }

  for (const currentItem of currentList) {
    const currentItemId = extractItemId(currentItem, idKey)
    if (currentItemId === null) {
      created.push(currentItem)
    } else {
      const matchingOriginal = originalList.find(
        (originalItem) => extractItemId(originalItem, idKey) === currentItemId,
      )
      if (!matchingOriginal || isItemChanged(matchingOriginal, currentItem)) {
        updated.push({
          ...currentItem,
          [idKey]: currentItemId,
        })
      }
    }
  }

  const diffResult = {}
  if (created.length > 0) diffResult.created = created
  if (updated.length > 0) diffResult.updated = updated
  if (deleted.length > 0) diffResult.deleted = deleted
  return diffResult
}

/**
 * Computes diffs across all registered array fields.
 */
export function diffArrayFields(originalRecord, currentRecord) {
  const arrayDiffs = {}
  for (const [fieldName, fieldConfig] of Object.entries(ARRAY_FIELDS_CONFIG)) {
    const originalList = Array.isArray(originalRecord[fieldName]) ? originalRecord[fieldName] : []
    const currentList = Array.isArray(currentRecord[fieldName]) ? currentRecord[fieldName] : []
    const collectionDiff = diffArrayCollection(originalList, currentList, fieldConfig.idKey)

    if (Object.keys(collectionDiff).length > 0) {
      arrayDiffs[fieldName] = collectionDiff
    }
  }
  return arrayDiffs
}

/**
 * Computes diff for personal_addt nested object.
 */
export function diffPersonalAdditional(originalRecord, currentRecord) {
  const originalAdditional = originalRecord.personal_addt || {}
  const currentAdditional = currentRecord.personal_addt || {}
  const additionalDiff = {}

  for (const propertyKey of Object.keys(currentAdditional)) {
    const originalValue = originalAdditional[propertyKey] ?? ''
    const currentValue = currentAdditional[propertyKey] ?? ''
    if (String(currentValue).trim() !== String(originalValue).trim()) {
      additionalDiff[propertyKey] = currentAdditional[propertyKey]
    }
  }

  return Object.keys(additionalDiff).length > 0 ? additionalDiff : null
}

/**
 * Computes diff for pwd disability classification flags.
 */
export function diffPersonWithDisability(originalRecord, currentRecord) {
  const isPwdYes = currentRecord.personal_addt?.pwd === 'YES'
  const isOriginalPwdYes = originalRecord.personal_addt?.pwd === 'YES'

  const safeOriginalPwd =
    originalRecord.pwd && typeof originalRecord.pwd === 'object'
      ? { ...DEFAULT_PWD_VALUES, ...originalRecord.pwd }
      : DEFAULT_PWD_VALUES

  const safeCurrentPwd =
    currentRecord.pwd && typeof currentRecord.pwd === 'object'
      ? { ...DEFAULT_PWD_VALUES, ...currentRecord.pwd }
      : DEFAULT_PWD_VALUES

  if (!isPwdYes) {
    const hadOriginalPwd =
      isOriginalPwdYes ||
      (originalRecord.pwd &&
        typeof originalRecord.pwd === 'object' &&
        Object.values(originalRecord.pwd).some((value) => String(value) === '1'))

    return hadOriginalPwd ? null : undefined
  }

  const pwdDiff = {}
  for (const disabilityKey of Object.keys(DEFAULT_PWD_VALUES)) {
    const originalValue = safeOriginalPwd[disabilityKey] ?? '0'
    const currentValue = safeCurrentPwd[disabilityKey] ?? '0'
    if (String(currentValue).trim() !== String(originalValue).trim()) {
      pwdDiff[disabilityKey] = safeCurrentPwd[disabilityKey]
    }
  }

  return Object.keys(pwdDiff).length > 0 ? pwdDiff : undefined
}

/**
 * Computes diff for top-level scalar fields.
 */
export function diffScalarFields(originalRecord, currentRecord) {
  const scalarDiff = {}

  for (const [fieldKey, currentValue] of Object.entries(currentRecord)) {
    if (IGNORED_SCALAR_DIFF_KEYS.has(fieldKey)) continue

    const originalValue = originalRecord[fieldKey]
    const isValueChanged =
      typeof currentValue === 'number' || typeof originalValue === 'number'
        ? Number(currentValue || 0) !== Number(originalValue || 0)
        : String(currentValue ?? '').trim() !== String(originalValue ?? '').trim()

    if (isValueChanged) {
      scalarDiff[fieldKey] = currentValue
    }
  }

  return scalarDiff
}

/**
 * Detects whether the profile picture was removed.
 */
export function diffProfilePicture(originalRecord, currentRecord) {
  const hadPhoto = Boolean(originalRecord.profile_pic && String(originalRecord.profile_pic).trim())
  const hasCurrentPhoto = Boolean(
    (currentRecord.profile_pic && String(currentRecord.profile_pic).trim()) ||
    currentRecord._photoFile,
  )

  return hadPhoto && !hasCurrentPhoto ? null : undefined
}

import regionsData from '@/lookups/regions.json'
import provincesData from '@/lookups/provinces.json'

export function normalizeRegionName(val) {
  if (!val && val !== 0) return ''
  if (typeof val === 'object') {
    return val.region_name || val.name || val.region_description || ''
  }
  const str = String(val).trim().toUpperCase()
  const found = regionsData.find(
    (r) =>
      String(r.region_name).trim().toUpperCase() === str ||
      String(r.region_description).trim().toUpperCase() === str ||
      String(r.region_id) === str,
  )
  return found ? found.region_name : val
}

export function inferRegionFromProvince(provinceVal) {
  if (!provinceVal) return ''
  const pStr = String(
    typeof provinceVal === 'object'
      ? provinceVal.province_name || provinceVal.name
      : provinceVal,
  )
    .trim()
    .toUpperCase()
  const foundProv = provincesData.find(
    (p) => String(p.province_name).trim().toUpperCase() === pStr,
  )
  if (!foundProv) return ''
  const foundReg = regionsData.find((r) => Number(r.region_id) === Number(foundProv.region_id))
  return foundReg ? foundReg.region_name : ''
}

/**
 * Normalizes and hydrates raw PDS data received from backend.
 */
export function normalizePdsRecord(backendData = {}) {
  const emptyModel = createPDS()
  const backendPersonalAddt = backendData.personal_addt || {}

  const mergedPersonalAddt = {
    ...emptyModel.personal_addt,
    ...backendPersonalAddt,
    ip: backendPersonalAddt.ip || 'NO',
    pwd: backendPersonalAddt.pwd || 'NO',
    solo_p: backendPersonalAddt.solo_p || 'NO',
  }

  // Normalize residential region
  if (!mergedPersonalAddt.rregion && mergedPersonalAddt.rprovince) {
    mergedPersonalAddt.rregion = inferRegionFromProvince(mergedPersonalAddt.rprovince) || ''
  } else if (mergedPersonalAddt.rregion) {
    mergedPersonalAddt.rregion =
      normalizeRegionName(mergedPersonalAddt.rregion) || mergedPersonalAddt.rregion
  }

  // Normalize permanent region
  if (!mergedPersonalAddt.pregion && mergedPersonalAddt.pprovince) {
    mergedPersonalAddt.pregion = inferRegionFromProvince(mergedPersonalAddt.pprovince) || ''
  } else if (mergedPersonalAddt.pregion) {
    mergedPersonalAddt.pregion =
      normalizeRegionName(mergedPersonalAddt.pregion) || mergedPersonalAddt.pregion
  }

  const normalizedDeclarations = {}
  for (const questionKey of DECLARATION_QUESTION_KEYS) {
    normalizedDeclarations[questionKey] = backendData[questionKey] || 'NO'
  }

  const backendPwd = backendData.pwd && typeof backendData.pwd === 'object' ? backendData.pwd : {}
  const mergedPwd = {
    ...emptyModel.pwd,
    ...backendPwd,
  }

  const occupationValue =
    backendData.occupation || backendData.spouse_occupation || emptyModel.spouse_occupation

  return {
    ...emptyModel,
    ...backendData,
    ...normalizedDeclarations,
    spouse_occupation: occupationValue,
    occupation: occupationValue,
    personal_addt: mergedPersonalAddt,
    pwd: mergedPwd,
  }
}

/**
 * Generates selective update diff payload for PDS.
 * Compares current form state against the original snapshot taken on fetch.
 */
export function generatePdsUpdateDiff(originalPdsData, currentPdsData) {
  const originalRecord = originalPdsData || {}
  const currentRecord = currentPdsData || {}

  const diffPayload = {
    ...diffArrayFields(originalRecord, currentRecord),
  }

  const personalAddtDiff = diffPersonalAdditional(originalRecord, currentRecord)
  if (personalAddtDiff) {
    diffPayload.personal_addt = personalAddtDiff
  }

  const pwdDiff = diffPersonWithDisability(originalRecord, currentRecord)
  if (pwdDiff !== undefined) {
    diffPayload.pwd = pwdDiff
  }

  Object.assign(diffPayload, diffScalarFields(originalRecord, currentRecord))

  if (diffPayload.spouse_occupation && !diffPayload.occupation) {
    diffPayload.occupation = diffPayload.spouse_occupation
  }

  const profilePicDiff = diffProfilePicture(originalRecord, currentRecord)
  if (profilePicDiff !== undefined) {
    diffPayload.profile_pic = profilePicDiff
  }

  return uppercasePayload(diffPayload)
}
