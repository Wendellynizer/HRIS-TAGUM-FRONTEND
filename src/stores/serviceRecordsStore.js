// src/stores/serviceRecordsStore.js
import { defineStore } from 'pinia'
import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'

function normalizeIndexResponse(responseData) {
  if (Array.isArray(responseData)) {
    return {
      rows: responseData,
      meta: {},
    }
  }

  const arrayKeys = ['data', 'records', 'service_records', 'serviceRecords', 'employees']
  const rows = arrayKeys.reduce((foundRows, key) => {
    if (foundRows.length > 0) return foundRows
    return Array.isArray(responseData?.[key]) ? responseData[key] : []
  }, [])

  return {
    rows,
    meta: responseData || {},
  }
}


function getIndexSearchValue(row) {
  const firstMiddle = [row?.firstname ?? row?.Firstname, row?.middlename ?? row?.Middlename]
    .filter(Boolean)
    .join(' ')
  const surname = row?.surname ?? row?.Surname
  const fullName = [surname, firstMiddle].filter(Boolean).join(', ')

  return [
    row?.control_no ?? row?.ControlNo,
    row?.pmid ?? row?.PMID,
    row?.firstname ?? row?.Firstname,
    row?.middlename ?? row?.Middlename,
    surname,
    fullName,
  ]
    .filter((value) => value !== null && value !== undefined)
    .join(' ')
    .toLowerCase()
}

function getIndexSortValue(row, sortBy) {
  if (sortBy === 'name') {
    return [
      row?.surname ?? row?.Surname,
      row?.firstname ?? row?.Firstname,
      row?.middlename ?? row?.Middlename,
    ]
      .filter(Boolean)
      .join(' ')
  }

  if (sortBy === 'ControlNo') {
    return row?.control_no ?? row?.ControlNo
  }

  return row?.[sortBy]
}

function sortRows(rows, sortBy, descending) {
  if (!sortBy) return rows

  return [...rows].sort((left, right) => {
    const leftValue = getIndexSortValue(left, sortBy)
    const rightValue = getIndexSortValue(right, sortBy)

    if (leftValue === rightValue) return 0
    if (leftValue === null || leftValue === undefined) return descending ? 1 : -1
    if (rightValue === null || rightValue === undefined) return descending ? -1 : 1

    const result = String(leftValue).localeCompare(String(rightValue), undefined, {
      numeric: true,
      sensitivity: 'base',
    })

    return descending ? -result : result
  })
}

function getIndexRowKey(row) {
  return (
    row?.pmid ??
    row?.PMID ??
    row?.control_no ??
    row?.ControlNo ??
    JSON.stringify(row)
  )
}

function uniqueRows(rows) {
  const seen = new Set()

  return rows.filter((row) => {
    const key = getIndexRowKey(row)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export const useServiceRecordsStore = defineStore('serviceRecords', {
  state: () => ({
    // employee list (Service Record index page)
    records: {
      data: [],
      from: 0,
      to: 0,
      total: 0,
      last_page: 1,
    },
 
    columns: [
      {
        name: 'ControlNo',
        required: true,
        label: 'Control No.',
        field: (row) => row?.control_no ?? row?.ControlNo,
        align: 'center',
        sortable: true,
        style: 'width: 160px',
        headerStyle: 'width: 160px',
      },
      {
        name: 'name',
        required: true,
        label: 'Name',
        field: (row) => {
          const firstMiddle = [row?.firstname ?? row?.Firstname, row?.middlename ?? row?.Middlename]
            .filter(Boolean)
            .join(' ')
          return [row?.surname ?? row?.Surname, firstMiddle].filter(Boolean).join(', ')
        },
        align: 'left',
        sortable: true,
      },
      {
        name: 'actions',
        required: true,
        label: 'Actions',
        field: 'actions',
        align: 'center',
        sortable: false,
        style: 'width: 120px',
        headerStyle: 'width: 120px',
      },
    ],

    // single employee's service list (Service Record List page)
    employee: null,
    allServiceRows: [],
    recordColumns: [
      {
        name: 'charges',
        required: true,
        label: 'Charges',
        field: 'charges',
        align: 'left',
        sortable: true,
      },
      {
        name: 'dateFrom',
        required: true,
        label: 'Date From',
        field: 'from_date',
        align: 'center',
        sortable: true,
        format: (val) => (val ? new Date(val).toLocaleDateString() : ''),
      },
      {
        name: 'dateTo',
        required: true,
        label: 'Date To',
        field: 'to_date',
        align: 'center',
        sortable: true,
        format: (val) => (val ? new Date(val).toLocaleDateString() : ''),
      },
      {
        name: 'designation',
        required: true,
        label: 'Designation',
        field: 'designation',
        align: 'left',
        sortable: true,
      },
      {
        name: 'status',
        required: true,
        label: 'Status',
        field: 'status',
        align: 'center',
        sortable: true,
      },
      {
        name: 'office',
        required: true,
        label: 'Office',
        field: 'office',
        align: 'left',
        sortable: true,
      },
      {
        name: 'branch',
        required: true,
        label: 'Branch',
        field: 'branch',
        align: 'left',
        sortable: true,
      },
      {
        name: 'actions',
        required: true,
        label: 'Actions',
        field: 'actions',
        align: 'center',
        sortable: false,
      },
    ],

    // shared
    loading: false,
    error: null,
    searchQuery: '',
    serviceSearchQuery: '',
    allIndexRows: [],
    pagination: {
      page: 1,
      rowsPerPage: 10,
      rowsNumber: 0,
      sortBy: 'ControlNo',
      descending: false,
    },
  }),

  actions: {
    // GET /service-record/  -> paginated list of employees (index page)
    async fetchRecords() {
      this.loading = true
      this.error = null
      this.employee = null
      this.allServiceRows = []

      try {
        this.allIndexRows = await this.fetchAllIndexRows()
        this.paginateIndexLocally()
      } catch (error) {
        this.error =
          error.response?.data?.message || error.message || 'Unable to load service records.'
        console.error('Failed to fetch service records:', error)
      } finally {
        this.loading = false
      }
    },

    async fetchAllIndexRows() {
      const perPage = 100
      const firstResponse = await api.get(BASEURL.SERVICE_RECORD, {
        params: { page: 1, per_page: perPage },
      })
      const firstPage = normalizeIndexResponse(firstResponse.data)
      const lastPage = Number(firstPage.meta.last_page) || 1
      let allRows = [...firstPage.rows]

      for (let page = 2; page <= lastPage; page++) {
        const response = await api.get(BASEURL.SERVICE_RECORD, {
          params: { page, per_page: perPage },
        })
        const { rows } = normalizeIndexResponse(response.data)
        const beforeCount = uniqueRows(allRows).length

        allRows = uniqueRows([...allRows, ...rows])

        if (rows.length === 0 || allRows.length === beforeCount) break
      }

      return uniqueRows(allRows)
    },

    paginateIndexLocally() {
      const query = this.searchQuery.toLowerCase().trim()
      const filteredRows = query
        ? this.allIndexRows.filter((row) => getIndexSearchValue(row).includes(query))
        : this.allIndexRows

      const sortedRows = sortRows(filteredRows, this.pagination.sortBy, this.pagination.descending)
      const total = sortedRows.length
      const perPage = Number(this.pagination.rowsPerPage) || 10
      const lastPage = Math.max(1, Math.ceil(total / perPage))
      const page = Math.min(this.pagination.page, lastPage)
      const start = (page - 1) * perPage
      const pageRows = sortedRows.slice(start, start + perPage)

      this.records = {
        data: pageRows,
        from: total === 0 ? 0 : start + 1,
        to: Math.min(start + perPage, total),
        total,
        last_page: lastPage,
      }
      this.pagination.page = page
      this.pagination.rowsNumber = total
    },

    // GET /service-record/{employeeProfile} -> employee details + full (non-paginated) service list
    async fetchServices(employeeProfileId) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get(`${BASEURL.SERVICE_RECORD}/${employeeProfileId}`)
        const responseData = response.data || {}
        const allRows = Array.isArray(responseData.services) ? responseData.services : []

        this.employee = responseData.employee || null
        this.paginateLocally(allRows)
      } catch (error) {
        this.error =
          error.response?.data?.message || error.message || 'Unable to load service records.'
        console.error('Failed to fetch service records:', error)
      } finally {
        this.loading = false
      }
    },

    // client-side pagination since ServiceRecordController::show() returns the full list, unpaginated
    paginateLocally(allRows = this.allServiceRows) {
      if (allRows !== this.allServiceRows) {
        this.allServiceRows = allRows
      }

      const query = this.serviceSearchQuery.toLowerCase().trim()
      const filteredRows = query
        ? this.allServiceRows.filter((row) => {
            const serviceRow = row || {}
            return [
              serviceRow.charges,
              serviceRow.from_date,
              serviceRow.to_date,
              serviceRow.designation,
              serviceRow.desig_code,
              serviceRow.status,
              serviceRow.stat_code,
              serviceRow.office,
              serviceRow.off_code,
              serviceRow.branch,
              serviceRow.bran_code,
              serviceRow.division,
              serviceRow.divisions,
              serviceRow.section,
              serviceRow.sections,
            ]
              .filter((value) => value !== null && value !== undefined)
              .some((value) => String(value).toLowerCase().includes(query))
          })
        : this.allServiceRows

      const total = filteredRows.length
      const perPage = this.pagination.rowsPerPage
      const lastPage = Math.max(1, Math.ceil(total / perPage))
      const page = Math.min(this.pagination.page, lastPage)
      const start = (page - 1) * perPage
      const pageRows = filteredRows.slice(start, start + perPage)

      this.records = {
        data: pageRows,
        from: total === 0 ? 0 : start + 1,
        to: Math.min(start + perPage, total),
        total,
        last_page: lastPage,
      }
      this.pagination.page = page
      this.pagination.rowsNumber = total
    },

    // Used by both pages' @request handler. Detects which mode we're in
    // by checking whether we've loaded a local (non-paginated) service list.
    onRequest(props) {
      const { page, rowsPerPage, sortBy, descending } = props.pagination
      this.pagination.page = page
      this.pagination.rowsPerPage = rowsPerPage
      this.pagination.sortBy = sortBy
      this.pagination.descending = descending

      if (this.allServiceRows.length > 0) {
        this.paginateLocally(this.allServiceRows)
        return
      }

      if (this.allIndexRows.length === 0) {
        this.fetchRecords()
        return
      }

      this.paginateIndexLocally()
    },

    // GET /service-record/services/{service} -> single service record (for edit dialogs)
    async fetchServiceById(serviceId) {
      const response = await api.get(`${BASEURL.SERVICE_RECORD}/services/${serviceId}`)
      return response.data
    },

    // POST /service-record/{employeeProfile}/services -> add a service record for an employee
    async createService(employeeProfileId, payload) {
      const response = await api.post(
        `${BASEURL.SERVICE_RECORD}/${employeeProfileId}/services`,
        payload,
      )
      return response.data
    },

    // POST /service-record/services/{service} -> update a single service record
    async updateService(serviceId, payload) {
      const response = await api.post(BASEURL.SERVICE(serviceId), payload)
      return response.data
    },

    // POST /service-record/services/{service}/delete -> delete a single service record
    async deleteService(serviceId) {
      const response = await api.post(`${BASEURL.SERVICE(serviceId)}/delete`)
      return response.data
    },

    getInitials(name) {
      if (!name) return ''
      const parts = name.split(',')[0].trim().split(' ')
      if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase()
      return (parts[0][0] + parts[1][0]).toUpperCase()
    },
  },
})
