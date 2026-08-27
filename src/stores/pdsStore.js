import { defineStore, acceptHMRUpdate } from 'pinia'
import pdsService from '@/services/pdsService'
import { createPDS } from '@/models/pds'

export const usePdsStore = defineStore('pds', {
  state: () => ({
    records: {
      current_page: 1,
      data: [],
      first_page_url: null,
      from: 0,
      last_page_url: null,
      last_page: 1,
      links: [],
      next_page_url: null,
      path: null,
      per_page: 10,
      prev_page_url: null,
      to: 0,
      total: 0,
    },
    currentPds: createPDS(),
    loading: false,
    saving: false,
    step: 1,
    mode: 'view', // 'view' | 'edit' | 'create'
    dialogOpen: false,
    selectedRecordId: null,
    searchQuery: '',
    pagination: {
      sortBy: 'ControlNo',
      descending: false,
      page: 1,
      rowsPerPage: 10,
      rowsNumber: 0,
    },
  }),

  getters: {
    isCreate: (state) => state.mode === 'create',
    isEdit: (state) => state.mode === 'edit',
    isView: (state) => state.mode === 'view',
    isEditable: (state) => state.mode === 'create' || state.mode === 'edit',
    formattedName: (state) => {
      const p = state.currentPds
      if (!p) return ''
      const firstMiddle = [p.firstname, p.middlename].filter(Boolean).join(' ')
      return [p.surname, firstMiddle].filter(Boolean).join(', ').toUpperCase()
    },
    currentPdsId: (state) => state.currentPds?.id || state.selectedRecordId,
  },

  actions: {
    resetCurrentPds() {
      this.currentPds = createPDS()
      this.step = 1
    },

    setStep(stepNumber) {
      this.step = Math.min(Math.max(stepNumber, 1), 5)
    },

    nextStep() {
      console.log(this.currentPds)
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

    async fetchRecords(params = {}) {
      this.loading = true
      try {
        const queryParams = {
          page: this.pagination.page,
          per_page: this.pagination.rowsPerPage,
          search: this.searchQuery || undefined,
          ...params,
        }
        const response = await pdsService.list(queryParams)
        const resData = response.data

        this.records = {
          current_page: resData.current_page || 1,
          data: resData.data || [],
          first_page_url: resData.first_page_url || null,
          from: resData.from || 0,
          last_page_url: resData.last_page_url || null,
          last_page: resData.last_page || 1,
          links: resData.links || [],
          next_page_url: resData.next_page_url || null,
          path: resData.path || null,
          per_page: resData.per_page || this.pagination.rowsPerPage,
          prev_page_url: resData.prev_page_url || null,
          to: resData.to || 0,
          total: resData.total || 0,
        }
        this.pagination.page = resData.current_page || 1
        this.pagination.rowsPerPage = resData.per_page || 10
        this.pagination.rowsNumber = resData.total || 0

        return response
      } catch (error) {
        console.error('Failed to fetch PDS records:', error)
        throw error
      } finally {
        this.loading = false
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
          personal_addt: {
            ...empty.personal_addt,
            ...(backendData.personal_addt || {}),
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
      const dataToSave = payload || JSON.parse(JSON.stringify(this.currentPds))

      try {
        let response
        if (this.isCreate || !this.selectedRecordId) {
          response = await pdsService.create(dataToSave)
        } else {
          response = await pdsService.update(this.selectedRecordId, dataToSave)
        }
        await this.fetchRecords()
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
        await this.fetchRecords()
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
