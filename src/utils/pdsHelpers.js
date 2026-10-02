import { createBasePDS } from '@/models/pds'
import { date } from 'quasar'

const { extractDate, formatDate } = date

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
export function toUpperCasePayload(data, fieldKey = '') {
  if (typeof data === 'string') {
    return EXCLUDED_UPPERCASE_KEYS.has(fieldKey) ? data.trim() : data.trim().toUpperCase()
  }

  if (Array.isArray(data)) {
    return data.map((element) => toUpperCasePayload(element, fieldKey))
  }

  if (data !== null && typeof data === 'object') {
    return Object.fromEntries(
      Object.entries(data).map(([propertyKey, propertyValue]) => {
        let val = propertyValue
        if (propertyKey === 'salary' && typeof val === 'string') {
          val = Number(val.replace(/,/g, ''))
        }
        return [propertyKey, toUpperCasePayload(val, propertyKey)]
      }),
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
    currentRecord.profile_pic && String(currentRecord.profile_pic).trim(),
  )

  return hadPhoto && !hasCurrentPhoto ? null : undefined
}

/**
 * Normalizes and hydrates raw PDS data received from backend.
 */
export function normalizePdsRecord(backendData = {}) {
  const emptyModel = createBasePDS()
  const backendPersonalAddt = backendData.personal_addt || {}

  const mergedPersonalAddt = {
    ...emptyModel.personal_addt,
    ...backendPersonalAddt,
    ip: backendPersonalAddt.ip || 'NO',
    pwd: backendPersonalAddt.pwd || 'NO',
    solo_p: backendPersonalAddt.solo_p || 'NO',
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

  return toUpperCasePayload(diffPayload)
}

const monthNames = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
]

export function createDate(date) {
  const isDate = date instanceof Date
  let format
  let isValid
  const dateFormats = {
    'MM/DD/YYYY': /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/(19|20)\d{2}$/, // mm/dd/yyyy
    'YYYY-MM-DD': /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/, // yyyy-mm-dd
    'DD/MM/YYYY': /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/, // dd/mm/yyyy
  }

  Object.entries(dateFormats).forEach(([key, value]) => {
    if (value.test(date)) {
      format = key
      isValid = isValid || true
    }
  })

  isValid = isValid || isDate
  const _date = isDate ? date : extractDate(date, format)

  return {
    date: !isValid ? date : _date,
    get values() {
      return !isValid
        ? { date, error: 'Invalid date' }
        : {
            day: _date.getDate(),
            month: _date.getMonth() + 1, // Get month as 1-indexed
            year: _date.getFullYear(),
          }
    },
    get str() {
      return !isValid ? date : formatDate(date, 'DD/MM/YYYY')
    },
    get shortStr() {
      return !isValid ? date : formatDate(date, 'DD/MM/YYYY')
    },
    get longStr() {
      return !isValid ? date : formatDate(date, 'DD/MM/YYYY')
    },
    get monthDayYearStr() {
      return !isValid
        ? date
        : `${monthNames[_date.getMonth()]} ${_date.getDate()}, ${_date.getFullYear()}`
    },
  }
}

export function splitArray(arr, firstHalfLength) {
  // Check for invalid input
  if (firstHalfLength < 0 || firstHalfLength >= arr.length) {
    return [arr, []]
  }
  const firstHalf = [...arr].slice(0, firstHalfLength)
  const secondHalf = [...arr].slice(firstHalfLength)
  return [firstHalf, secondHalf]
}
