import { defineStore, acceptHMRUpdate } from 'pinia'
import pdsService from '@/services/pdsService'
import { createPDS } from '@/models/pds'
import {
  cloneRecord,
  normalizePdsRecord,
  generatePdsUpdateDiff,
  uppercasePayload,
} from '@/utils/pdsHelpers'

export { generatePdsUpdateDiff }

export const usePdsStore = defineStore('pds', {
  state: () => ({
    currentPds: createPDS(),
    originalPds: null,
    loading: false,
    saving: false,
  }),

  getters: {
    currentPdsId: (state) => state.currentPds?.id,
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

    async createRecord(customPayload = null) {
      this.syncName()
      this.saving = true

      try {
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
      } catch (error) {
        console.error('Failed to create PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
    },

    async updateRecord(recordId, customPayload = null) {
      const targetId = recordId || this.currentPds?.id
      if (!targetId) {
        throw new Error('Record ID is required for update.')
      }

      this.syncName()
      this.saving = true

      try {
        const updateDiff =
          customPayload || generatePdsUpdateDiff(this.originalPds || createPDS(), this.currentPds)

        const hasTextDiff = Object.keys(updateDiff).length > 0
        const hasPendingPhoto = Boolean(this.currentPds?._photoFile)

        if (!hasTextDiff && !hasPendingPhoto) {
          return { noChanges: true }
        }

        let response = null
        if (hasTextDiff) {
          response = await pdsService.update(targetId, updateDiff)
        }

        const photoResponse = await this.uploadPendingPhoto(targetId)
        if (!response && photoResponse) {
          response = photoResponse
        }

        this.originalPds = cloneRecord(this.currentPds)
        return response
      } catch (error) {
        console.error('Failed to update PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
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
