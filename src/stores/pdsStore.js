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
])

function uppercasePayload(data, key = '') {
  if (typeof data === 'string') {
    return EXCLUDED_UPPERCASE_KEYS.has(key) ? data.trim() : data.trim().toUpperCase()
  }
  if (Array.isArray(data)) {
    return data.map((item) => uppercasePayload(item, key))
  }
  if (data !== null && typeof data === 'object') {
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, uppercasePayload(v, k)]))
  }
  return data
}

export const usePdsStore = defineStore('pds', {
  state: () => ({
    currentPds: createPDS(),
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
      const p = state.currentPds
      if (!p) return ''
      const firstMiddle = [p.firstname, p.middlename].filter(Boolean).join(' ')
      return [p.surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
    },
  },

  actions: {
    resetCurrentPds() {
      this.currentPds = createPDS()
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

    async openViewDialog(id) {
      this.mode = 'view'
      this.selectedRecordId = id
      this.step = 1
      this.dialogOpen = true
      await this.fetchRecord(id)
    },

    async openEditDialog(id) {
      this.mode = 'edit'
      this.selectedRecordId = id
      this.step = 1
      this.dialogOpen = true
      await this.fetchRecord(id)
    },

    closeDialog() {
      this.dialogOpen = false
    },

    switchToEdit() {
      this.mode = 'edit'
    },

    syncName() {
      const formatted = this.formattedName
      if (formatted && this.currentPds) {
        this.currentPds.name = formatted
      }
    },

    async fetchRecord(id) {
      if (!id) {
        this.resetCurrentPds()
        return
      }

      this.loading = true
      try {
        const response = await pdsService.get(id)
        const backendData = response.data?.data || response.data
        const empty = createPDS()
        this.currentPds = {
          ...empty,
          ...backendData,
          spouse_occupation:
            backendData.occupation || backendData.spouse_occupation || empty.spouse_occupation,
          occupation:
            backendData.occupation || backendData.spouse_occupation || empty.occupation,
          personal_addt: {
            ...empty.personal_addt,
            ...(backendData.personal_addt || {}),
          },
          pwd: {
            ...empty.pwd,
            ...(backendData.pwd || {}),
          },
        }
        return this.currentPds
      } catch (error) {
        console.error('Failed to load PDS record:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async saveRecord(payload = null) {
      this.syncName()
      this.saving = true

      const rawData = payload || JSON.parse(JSON.stringify(this.currentPds))
      const dataToSave = uppercasePayload(rawData)

      if (dataToSave.spouse_occupation && !dataToSave.occupation) {
        dataToSave.occupation = dataToSave.spouse_occupation
      }

      try {
        let response

        if (this.isCreate || !this.selectedRecordId) {
          response = await pdsService.create(dataToSave)
        } else {
          response = await pdsService.update(this.selectedRecordId, dataToSave)
        }

        return response
      } catch (error) {
        console.error('Failed to save PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
    },

    async deleteRecord(id) {
      this.loading = true
      try {
        const response = await pdsService.delete(id)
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
