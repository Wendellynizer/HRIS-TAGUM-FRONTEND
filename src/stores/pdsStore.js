import { defineStore, acceptHMRUpdate } from 'pinia'
import pdsService from '@/services/pdsService'
import { createPDS } from '@/models/pds'
import { MAX_PDS_STEP } from '@/constants/constants'

const EXCLUDED_UPPERCASE_KEYS = new Set([
  'email',
  'email_add',
  'profile_pic',
  'path',
  'url',
  'password',
  'citizenship_status',
  'citizenshipStatus',
])

const ARRAY_FIELDS_CONFIG = {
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

/**
 * Recursively converts string values in payload to uppercase,
 * preserving excluded keys like email and file paths.
 */
function uppercasePayload(data, fieldKey = '') {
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
 * Checks if an item in an array has modified values compared to original snapshot.
 */
function isItemChanged(originalItem, currentItem) {
  if (!originalItem) return true
  const allPropertyKeys = new Set([
    ...Object.keys(originalItem || {}),
    ...Object.keys(currentItem || {}),
  ])
  for (const propertyKey of allPropertyKeys) {
    if (propertyKey === 'id' || propertyKey === 'pmid') continue
    const originalValue = originalItem?.[propertyKey] ?? ''
    const currentValue = currentItem?.[propertyKey] ?? ''
    if (String(originalValue).trim() !== String(currentValue).trim()) {
      return true
    }
  }
  return false
}

/**
 * Generates selective update diff payload for PDS.
 * Compares current form state against the original snapshot taken on fetch.
 */
export function generatePdsUpdateDiff(originalPdsData, currentPdsData) {
  const diffPayload = {}
  const originalRecord = originalPdsData || {}
  const currentRecord = currentPdsData || {}

  // 1. Array fields diffing (children, education, work experience, etc.)
  for (const [fieldName, fieldConfig] of Object.entries(ARRAY_FIELDS_CONFIG)) {
    const { idKey } = fieldConfig
    const originalList = Array.isArray(originalRecord[fieldName]) ? originalRecord[fieldName] : []
    const currentList = Array.isArray(currentRecord[fieldName]) ? currentRecord[fieldName] : []

    const createdItems = []
    const updatedItems = []
    const deletedItemIds = []

    // Detect deleted items (present in original snapshot with ID, but removed in current form)
    for (const originalItem of originalList) {
      const originalItemId = originalItem[idKey] ?? originalItem.id ?? originalItem.pmid
      if (originalItemId !== undefined && originalItemId !== null && originalItemId !== '') {
        const stillExists = currentList.some((currentItem) => {
          const currentItemId = currentItem[idKey] ?? currentItem.id ?? currentItem.pmid
          return currentItemId === originalItemId
        })
        if (!stillExists) {
          deletedItemIds.push(originalItemId)
        }
      }
    }

    // Detect created and updated items
    for (const currentItem of currentList) {
      const currentItemId = currentItem[idKey] ?? currentItem.id ?? currentItem.pmid
      if (currentItemId === undefined || currentItemId === null || currentItemId === '') {
        // No ID -> Newly created item
        createdItems.push(currentItem)
      } else {
        // Has ID -> Check if any properties were modified
        const matchingOriginalItem = originalList.find((originalItem) => {
          const originalItemId = originalItem[idKey] ?? originalItem.id ?? originalItem.pmid
          return originalItemId === currentItemId
        })

        if (!matchingOriginalItem || isItemChanged(matchingOriginalItem, currentItem)) {
          updatedItems.push({
            ...currentItem,
            [idKey]: currentItemId,
          })
        }
      }
    }

    const arrayFieldDiff = {}
    if (createdItems.length > 0) arrayFieldDiff.created = createdItems
    if (updatedItems.length > 0) arrayFieldDiff.updated = updatedItems
    if (deletedItemIds.length > 0) arrayFieldDiff.deleted = deletedItemIds

    if (Object.keys(arrayFieldDiff).length > 0) {
      diffPayload[fieldName] = arrayFieldDiff
    }
  }

  // 2. Nested object: personal_addt (additional personal information)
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
  if (Object.keys(additionalDiff).length > 0) {
    diffPayload.personal_addt = additionalDiff
  }

  // 3. Nested object: pwd (person with disability classification flags)
  const defaultPwd = {
    chronic: '0',
    psychosocial: '0',
    orthopedic: '0',
    communication: '0',
    learning: '0',
    mental: '0',
    visual: '0',
  }

  const isPwdYes = currentRecord.personal_addt?.pwd === 'YES'
  const isOriginalPwdYes = originalRecord.personal_addt?.pwd === 'YES'

  const safeOriginalPwd =
    originalRecord.pwd && typeof originalRecord.pwd === 'object'
      ? { ...defaultPwd, ...originalRecord.pwd }
      : defaultPwd

  const safeCurrentPwd =
    currentRecord.pwd && typeof currentRecord.pwd === 'object'
      ? { ...defaultPwd, ...currentRecord.pwd }
      : defaultPwd

  if (!isPwdYes) {
    const hadOriginalPwd =
      isOriginalPwdYes ||
      (originalRecord.pwd &&
        typeof originalRecord.pwd === 'object' &&
        Object.values(originalRecord.pwd).some((v) => String(v) === '1'))

    if (hadOriginalPwd) {
      diffPayload.pwd = null
    }
  } else {
    const pwdDiff = {}

    for (const disabilityKey of Object.keys(defaultPwd)) {
      const originalValue = safeOriginalPwd[disabilityKey] ?? '0'
      const currentValue = safeCurrentPwd[disabilityKey] ?? '0'
      if (String(currentValue).trim() !== String(originalValue).trim()) {
        pwdDiff[disabilityKey] = safeCurrentPwd[disabilityKey]
      }
    }
    if (Object.keys(pwdDiff).length > 0) {
      diffPayload.pwd = pwdDiff
    }
  }

  // 4. Top-level scalar fields
  const ignoredScalarKeys = new Set([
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

  for (const [fieldKey, currentValue] of Object.entries(currentRecord)) {
    if (ignoredScalarKeys.has(fieldKey)) continue

    const originalValue = originalRecord[fieldKey]
    const isValueChanged =
      typeof currentValue === 'number' || typeof originalValue === 'number'
        ? Number(currentValue || 0) !== Number(originalValue || 0)
        : String(currentValue ?? '').trim() !== String(originalValue ?? '').trim()

    if (isValueChanged) {
      diffPayload[fieldKey] = currentValue
    }
  }

  // Synchronize spouse_occupation and occupation alias
  if (diffPayload.spouse_occupation && !diffPayload.occupation) {
    diffPayload.occupation = diffPayload.spouse_occupation
  }

  // 5. Photo removal detection: send profile_pic: null if photo was deleted
  const hadPhoto = Boolean(originalRecord.profile_pic && String(originalRecord.profile_pic).trim())
  const hasCurrentPhoto = Boolean(
    (currentRecord.profile_pic && String(currentRecord.profile_pic).trim()) ||
      currentRecord._photoFile,
  )
  if (hadPhoto && !hasCurrentPhoto) {
    diffPayload.profile_pic = null
  }

  return uppercasePayload(diffPayload)
}

export const usePdsStore = defineStore('pds', {
  state: () => ({
    currentPds: createPDS(),
    originalPds: null,
    selectedRecordId: null,

    loading: false,
    saving: false,
    step: 1,
    mode: 'view', // 'view' | 'edit' | 'create'
    dialogOpen: false,
  }),

  getters: {
    isCreate: (state) => state.mode === 'create',
    isEdit: (state) => state.mode === 'edit',
    isView: (state) => state.mode === 'view',
    isEditable: (state) => state.mode === 'create' || state.mode === 'edit',

    currentPdsId: (state) => state.currentPds?.id || state.selectedRecordId,
    formattedName: (state) => {
      const personalData = state.currentPds
      if (!personalData) return ''
      const firstMiddleName = [personalData.firstname, personalData.middlename]
        .filter(Boolean)
        .join(' ')
      return [personalData.surname, firstMiddleName].filter(Boolean).join(', ').toUpperCase()
    },
  },

  actions: {
    resetCurrentPds() {
      this.currentPds = createPDS()
      this.originalPds = null
      this.step = 1
    },

    setStep(stepNumber) {
      this.step = Math.min(Math.max(stepNumber, 1), MAX_PDS_STEP)
    },

    nextStep() {
      if (this.step < 5) {
        this.step++
      }
    },

    prevStep() {
      if (this.step > 1) {
        this.step--
      }
    },

    openCreateDialog() {
      this.mode = 'create'
      this.selectedRecordId = null
      this.resetCurrentPds()
      this.dialogOpen = true
    },

    async openViewDialog(recordId) {
      this.mode = 'view'
      this.selectedRecordId = recordId
      this.step = 1
      this.dialogOpen = true
      const res = await this.fetchRecord(recordId)
      console.log(res)
    },

    async openEditDialog(recordId) {
      this.mode = 'edit'
      this.selectedRecordId = recordId
      this.step = 1
      this.dialogOpen = true
      await this.fetchRecord(recordId)
    },

    closeDialog() {
      this.dialogOpen = false
    },

    switchToEdit() {
      this.mode = 'edit'
    },

    switchToView() {
      this.mode = 'view'
    },

    syncName() {
      const formatted = this.formattedName
      if (formatted && this.currentPds) {
        this.currentPds.name = formatted
      }
    },

    async fetchRecord(recordId) {
      if (!recordId) {
        this.resetCurrentPds()
        return
      }

      this.loading = true
      try {
        const response = await pdsService.get(recordId)
        const backendData = response.data?.data || response.data
        const emptyModel = createPDS()

        const backendPersonalAddt = backendData.personal_addt || {}
        const mergedPersonalAddt = {
          ...emptyModel.personal_addt,
          ...backendPersonalAddt,
          ip: backendPersonalAddt.ip || 'NO',
          pwd: backendPersonalAddt.pwd || 'NO',
          solo_p: backendPersonalAddt.solo_p || 'NO',
        }

        const normalizedDeclarations = {}
        const declarationKeys = ['q1', 'q11', 'q2', 'q22', 'q3', 'q4', 'q5', 'q6', 'q7']
        for (const k of declarationKeys) {
          normalizedDeclarations[k] = backendData[k] || 'NO'
        }

        const backendPwd =
          backendData.pwd && typeof backendData.pwd === 'object' ? backendData.pwd : {}
        const mergedPwd = {
          ...emptyModel.pwd,
          ...backendPwd,
        }

        this.currentPds = {
          ...emptyModel,
          ...backendData,
          ...normalizedDeclarations,
          spouse_occupation:
            backendData.occupation || backendData.spouse_occupation || emptyModel.spouse_occupation,
          occupation:
            backendData.occupation || backendData.spouse_occupation || emptyModel.occupation,
          personal_addt: mergedPersonalAddt,
          pwd: mergedPwd,
        }
        // Take deep snapshot for selective update diffing
        this.originalPds = JSON.parse(JSON.stringify(this.currentPds))
        return this.currentPds
      } catch (error) {
        console.error('Failed to load PDS record:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async saveRecord(customPayload = null) {
      this.syncName()
      this.saving = true

      const pendingPhotoFile = this.currentPds?._photoFile

      try {
        let response

        if (this.isCreate || !this.selectedRecordId) {
          const rawData = customPayload || JSON.parse(JSON.stringify(this.currentPds))
          if (rawData.personal_addt?.pwd !== 'YES') {
            rawData.pwd = null
          }
          delete rawData.profile_pic
          delete rawData._photoFile

          const payloadToSave = uppercasePayload(rawData)

          if (payloadToSave.spouse_occupation && !payloadToSave.occupation) {
            payloadToSave.occupation = payloadToSave.spouse_occupation
          }

          response = await pdsService.create(payloadToSave)

          const newId = response?.data?.data?.id || response?.data?.id
          if (pendingPhotoFile && newId) {
            const photoRes = await this.uploadPhoto(newId, pendingPhotoFile)
            if (this.currentPds) {
              this.currentPds._photoFile = null
              if (photoRes?.data?.data?.profile_pic) {
                this.currentPds.profile_pic = photoRes.data.data.profile_pic
              }
            }
          }

          return response
        }

        // Edit Mode: Build selective diff payload
        const updateDiff =
          customPayload || generatePdsUpdateDiff(this.originalPds || createPDS(), this.currentPds)

        const hasTextDiff = Object.keys(updateDiff).length > 0

        if (!hasTextDiff && !pendingPhotoFile) {
          return { noChanges: true }
        }

        if (hasTextDiff) {
          response = await pdsService.update(this.selectedRecordId, updateDiff)
        }

        if (pendingPhotoFile && this.selectedRecordId) {
          const photoRes = await this.uploadPhoto(this.selectedRecordId, pendingPhotoFile)
          if (this.currentPds) {
            this.currentPds._photoFile = null
            if (photoRes?.data?.data?.profile_pic) {
              this.currentPds.profile_pic = photoRes.data.data.profile_pic
            }
          }
          if (!response) {
            response = photoRes
          }
        }

        this.originalPds = JSON.parse(JSON.stringify(this.currentPds))
        return response
      } catch (error) {
        console.error('Failed to save PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
    },

    async uploadPhoto(recordId, file) {
      if (!recordId || !file) return null
      const formData = new FormData()
      formData.append('profile_pic', file)
      const response = await pdsService.uploadPhoto(recordId, formData)
      return response
    },

    async deleteRecord(recordId) {
      this.loading = true
      try {
        const response = await pdsService.delete(recordId)
        return response
      } catch (error) {
        console.error('Failed to delete PDS record:', error)
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePdsStore, import.meta.hot))
}
