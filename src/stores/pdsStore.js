import { defineStore, acceptHMRUpdate } from 'pinia'
import pdsService from '@/services/pdsService'
import { createPDS } from '@/models/pds'
import { MAX_PDS_STEP } from '@/constants/constants'
import {
  cloneRecord,
  normalizePdsRecord,
  generatePdsUpdateDiff,
  uppercasePayload,
} from '@/utils/pdsHelpers'

export { generatePdsUpdateDiff }

const MIN_PDS_STEP = 1

export const usePdsStore = defineStore('pds', {
  state: () => ({
    currentPds: createPDS(),
    originalPds: null,
    selectedRecordId: null,

    loading: false,
    saving: false,
    step: MIN_PDS_STEP,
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
      this.step = MIN_PDS_STEP
    },

    setStep(stepNumber) {
      this.step = Math.min(Math.max(stepNumber, MIN_PDS_STEP), MAX_PDS_STEP)
    },

    nextStep() {
      if (this.step < MAX_PDS_STEP) {
        this.step++
      }
    },

    prevStep() {
      if (this.step > MIN_PDS_STEP) {
        this.step--
      }
    },

    openCreateDialog() {
      this.mode = 'create'
      this.selectedRecordId = null
      this.resetCurrentPds()
      this.dialogOpen = true
    },

    async openRecordDialog(mode, recordId) {
      this.mode = mode
      this.selectedRecordId = recordId
      this.step = MIN_PDS_STEP
      this.dialogOpen = true
      return await this.fetchRecord(recordId)
    },

    async openViewDialog(recordId) {
      return await this.openRecordDialog('view', recordId)
    },

    async openEditDialog(recordId) {
      return await this.openRecordDialog('edit', recordId)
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
        return null
      }

      this.loading = true
      try {
        const response = await pdsService.get(recordId)
        const backendData = response.data?.data || response.data
        this.currentPds = normalizePdsRecord(backendData)
        this.originalPds = cloneRecord(this.currentPds)
        return this.currentPds
      } catch (error) {
        console.error('Failed to load PDS record:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    async uploadPendingPhoto(recordId) {
      const pendingPhotoFile = this.currentPds?._photoFile
      if (!pendingPhotoFile || !recordId) return null

      const photoResponse = await this.uploadPhoto(recordId, pendingPhotoFile)
      if (this.currentPds) {
        this.currentPds._photoFile = null
        const photoUrl = photoResponse?.data?.data?.profile_pic
        if (photoUrl) {
          this.currentPds.profile_pic = photoUrl
        }
      }
      return photoResponse
    },

    async saveRecord(customPayload = null) {
      this.syncName()
      this.saving = true

      try {
        if (this.isCreate || !this.selectedRecordId) {
          return await this.createRecord(customPayload)
        }
        return await this.updateRecord(customPayload)
      } catch (error) {
        console.error('Failed to save PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
    },

    async createRecord(customPayload = null) {
      const rawData = customPayload || cloneRecord(this.currentPds)
      if (rawData.personal_addt?.pwd !== 'YES') {
        rawData.pwd = null
      }
      delete rawData.profile_pic
      delete rawData._photoFile

      const payloadToSave = uppercasePayload(rawData)
      if (payloadToSave.spouse_occupation && !payloadToSave.occupation) {
        payloadToSave.occupation = payloadToSave.spouse_occupation
      }

      const response = await pdsService.create(payloadToSave)
      const createdId = response?.data?.data?.id || response?.data?.id

      if (createdId) {
        await this.uploadPendingPhoto(createdId)
      }

      return response
    },

    async updateRecord(customPayload = null) {
      const updateDiff =
        customPayload || generatePdsUpdateDiff(this.originalPds || createPDS(), this.currentPds)

      const hasTextDiff = Object.keys(updateDiff).length > 0
      const hasPendingPhoto = Boolean(this.currentPds?._photoFile)

      if (!hasTextDiff && !hasPendingPhoto) {
        return { noChanges: true }
      }

      let response = null
      if (hasTextDiff) {
        response = await pdsService.update(this.selectedRecordId, updateDiff)
      }

      const photoResponse = await this.uploadPendingPhoto(this.selectedRecordId)
      if (!response && photoResponse) {
        response = photoResponse
      }

      this.originalPds = cloneRecord(this.currentPds)
      return response
    },

    async uploadPhoto(recordId, file) {
      if (!recordId || !file) return null
      const formData = new FormData()
      formData.append('profile_pic', file)
      return await pdsService.uploadPhoto(recordId, formData)
    },

    async deleteRecord(recordId) {
      this.loading = true
      try {
        return await pdsService.delete(recordId)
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
