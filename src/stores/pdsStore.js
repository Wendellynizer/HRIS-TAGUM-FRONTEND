import { defineStore, acceptHMRUpdate } from 'pinia'
import pdsService from '@/services/pdsService'
import { createBasePDS } from '@/models/pds'
import {
  cloneRecord,
  normalizePdsRecord,
  generatePdsUpdateDiff,
  toUpperCasePayload,
} from '@/utils/pdsHelpers'

export { generatePdsUpdateDiff }

export const usePdsStore = defineStore('pds', {
  state: () => ({
    currentPds: createBasePDS(),
    baselinePds: null, // stores the PDS fetched to track changes for updates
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
      this.currentPds = createBasePDS()
      this.baselinePds = null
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
        this.baselinePds = cloneRecord(this.currentPds)

        return this.currentPds
      } catch (error) {
        console.error('Failed to load PDS record:', error)

        throw error
      } finally {
        this.loading = false
      }
    },

    async createRecord() {
      this.saving = true

      try {
        const payload = toUpperCasePayload(this.currentPds)

        delete payload.profile_pic
        delete payload._photoFile

        const response = await pdsService.create(payload)

        // upload photo after successfult save
        const newPdsID = response.data?.data?.id

        if (newPdsID) {
          await this.uploadPhoto(newPdsID)
        }

        return response
      } catch (error) {
        console.error('Failed to create PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
    },

    async updateRecord(id, customPayload = null) {
      const targetId = id || this.currentPds?.id
      if (!targetId) {
        throw new Error('Record ID is required for update.')
      }

      this.saving = true

      try {
        const updateDiff =
          customPayload ||
          generatePdsUpdateDiff(this.baselinePds || createBasePDS(), this.currentPds)

        delete updateDiff.profile_pic
        delete updateDiff._photoFile

        const hasTextDiff = Object.keys(updateDiff).length > 0
        const hasPendingPhoto = Boolean(this.currentPds?._photoFile)

        if (!hasTextDiff && !hasPendingPhoto) {
          return { noChanges: true }
        }

        let response = null
        if (hasTextDiff) {
          response = await pdsService.update(targetId, updateDiff)
        }

        if (hasPendingPhoto) {
          const photoRes = await this.uploadPhoto(targetId)

          if (!response && photoRes) {
            response = photoRes
          }
        }

        this.baselinePds = cloneRecord(this.currentPds)
        return response
      } catch (error) {
        console.error('Failed to update PDS record:', error)
        throw error
      } finally {
        this.saving = false
      }
    },

    async uploadPhoto(id) {
      const file = this.currentPds?._photoFile
      if (!id || !file) return null

      const formData = new FormData()
      formData.append('profile_pic', file)

      const photoRes = await pdsService.uploadPhoto(id, formData)

      if (this.currentPds) {
        this.currentPds._photoFile = null
        if (photoRes?.data?.data?.profile_pic) {
          this.currentPds.profile_pic = photoRes.data.data.profile_pic
        }
      }

      return photoRes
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
