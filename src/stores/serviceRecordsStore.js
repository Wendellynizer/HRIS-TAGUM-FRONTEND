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
  return row?.pmid ?? row?.PMID ?? row?.control_no ?? row?.ControlNo ?? JSON.stringify(row)
}

function getServiceRowId(row) {
  return row?.service_id ?? row?.ServiceID ?? row?.id ?? row?.pmid ?? row?.PMID
}

function getServiceRequestKey(serviceId) {
  if (serviceId === null || serviceId === undefined || serviceId === '') return null
  return String(serviceId)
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

function normalizeChangeRequestType(rawType) {
  const type = String(rawType || '').toLowerCase()
  if (type === 'add' || type === 'create') return 'create'
  if (type === 'update' || type === 'edit') return 'edit'
  if (type === 'delete' || type === 'destroy') return 'delete'
  return type
}

function normalizeChangeRequestStatus(rawStatus) {
  const status = String(rawStatus || 'pending')
    .trim()
    .toLowerCase()
  if (status === 'accepted' || status === 'approve' || status === 'approved') return 'approved'
  if (status === 'reject' || status === 'rejected') return 'rejected'
  return status
}

function parseChangeRequestValues(value) {
  if (!value) return {}
  if (typeof value === 'object') return value
  if (typeof value !== 'string') return {}

  try {
    const parsed = JSON.parse(value)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function getServiceRowId(row) {
  return row?.service_id ?? row?.ServiceID ?? row?.id ?? row?.pmid ?? row?.PMID
}

function normalizeChangeRequest(raw) {
  const record = raw?.data ?? raw ?? {}
  const original = parseChangeRequestValues(
    record.old_values ?? record.original_data ?? record.original ?? record.before,
  )
  const requested = parseChangeRequestValues(
    record.new_values ??
      record.requested_data ??
      record.requested ??
      record.payload ??
      record.after,
  )
  const employee =
    record.employee_profile ??
    record.employeeProfile ??
    record.employee ??
    record.profile ??
    requested.employee_profile ??
    requested.employeeProfile ??
    requested.employee ??
    null

  return {
    id: record.id,
    type: normalizeChangeRequestType(record.type ?? record.action ?? record.request_type),
    status: normalizeChangeRequestStatus(record.status),
    employeeProfileId:
      record.employee_profile_id ??
      record.employeeProfileId ??
      record.employee_id ??
      record.employee_profile?.id ??
      record.employeeProfile?.id ??
      record.employee?.id ??
      requested.employee_profile_id ??
      requested.employeeProfileId ??
      requested.employee_id ??
      employee?.id ??
      null,
    controlNo:
      record.control_no ??
      record.controlNo ??
      record.ControlNo ??
      requested.control_no ??
      requested.controlNo ??
      requested.ControlNo ??
      null,
    employee,
    serviceId: record.service_id ?? record.serviceId ?? null,
    service: record.service_record ?? record.serviceRecord ?? record.service ?? null,
    original,
    requested,
    remarks: record.remarks ?? record.reason ?? null,
    requestedAt: record.created_at ?? record.requested_at ?? new Date().toISOString(),
    modifiedAt:
      record.reviewed_at ?? record.reviewedAt ?? record.updated_at ?? record.updatedAt ?? null,
    requestedBy: record.requested_by ?? record.user ?? record.created_by ?? null,
    raw: record,
  }
}

function normalizeChangeRequestList(responseData) {
  const rows = Array.isArray(responseData)
    ? responseData
    : (responseData?.data ?? responseData?.records ?? responseData?.service_change_requests ?? [])
  return rows.map(normalizeChangeRequest)
}

async function enrichChangeRequests(requests, fetchService) {
  return Promise.all(
    requests.map(async (request) => {
      if (!request.serviceId) return request

      try {
        const response = await fetchService(request.serviceId)
        const service = response?.data ?? response?.service ?? response ?? {}
        const employee =
          service.employee_profile ?? service.employeeProfile ?? service.employee ?? null

        return {
          ...request,
          service: request.service || service,
          employee: request.employee || employee,
          employeeProfileId:
            request.employeeProfileId ??
            service.employee_profile_id ??
            service.employeeProfileId ??
            employee?.id ??
            null,
          controlNo:
            request.controlNo ??
            service.control_no ??
            service.controlNo ??
            service.ControlNo ??
            employee?.control_no ??
            employee?.controlNo ??
            employee?.ControlNo ??
            null,
        }
      } catch (error) {
        console.warn(`Unable to load service ${request.serviceId} for change request`, error)
        return request
      }
    }),
  )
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

    lookups: {
      branches: [],
      offices: [],
      statuses: [],
      salarySchedules: [],
      sections: [],
    },
    lookupsLoaded: false,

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

    // pendingEditsByService: {}, // { [serviceId]: { original, requested, requestedAt, status } }
    // pendingCreates: [], // { tempId, employeeProfileId, requested, requestedAt, status }
    editRequests: [],

    ownedChangeRequests: [], // current user's own submitted change requests
    ownedChangeRequestsLoading: false,
    changeRequests: [], // superadmin: all change requests (approval queue)
    changeRequestsLoading: false,
    changeRequestsError: null,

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

    async fetchLookups() {
      if (this.lookupsLoaded) return
      const results = await Promise.allSettled([
        api.get(BASEURL.LOOKUP.BRANCH),
        api.get(BASEURL.LOOKUP.OFFICE),
        api.get(BASEURL.LOOKUPS_STATUS),
        api.get(BASEURL.LOOKUPS_SALARY_SCHEDULES),
      ])

      const [branches, offices, statuses, salarySchedules] = results
      if (branches.status === 'fulfilled') this.lookups.branches = branches.value.data
      if (offices.status === 'fulfilled') this.lookups.offices = offices.value.data
      if (statuses.status === 'fulfilled') this.lookups.statuses = statuses.value.data
      if (salarySchedules.status === 'fulfilled')
        this.lookups.salarySchedules = salarySchedules.value.data

      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          console.error(
            `Lookup [${['branches', 'offices', 'statuses', 'salarySchedules'][i]}] failed:`,
            r.reason,
          )
        }
      })

      this.lookupsLoaded = true
    },

    // async fetchBranches() {
    //   const response = await api.get(BASEURL.LOOKUP.BRANCH)
    //   this.lookups.branches = riesponse.data
    // },

    async fetchSections(officeCode, divisionCode) {
      if (!officeCode) {
        this.lookups.sections = []
        return
      }
      try {
        const response = await api.get(BASEURL.LOOKUPS_SECTIONS, {
          params: { office_code: officeCode, division_code: divisionCode || '' },
        })
        this.lookups.sections = response.data
      } catch (error) {
        console.error('Failed to load sections:', error)
      }
    },

    // submitCreateRequest(employeeProfileId, requested) {
    //   const tempId = makeTempId()
    //   this.pendingCreates.push({
    //     type: 'create',
    //     tempId,
    //     employeeProfileId,
    //     requested: { ...requested },
    //     requestedAt: new Date().toISOString(),
    //     status: 'pending',
    //   })
    //   return tempId
    //   // return api.post(`${BASEURL.SERVICE_RECORD}/${employeeProfileId}/create-requests`, requested)
    // },

    // submitEditRequest(serviceId, original, requested) {
    //   this.pendingEditsByService[serviceId] = {
    //     type: 'edit',
    //     original: { ...original },
    //     requested: { ...requested },
    //     requestedAt: new Date().toISOString(),
    //     status: 'pending',
    //   }
    //   // return api.post(`${BASEURL.SERVICE(serviceId)}/edit-requests`, requested)
    // },

    // submitDeleteRequest(serviceId, original) {
    //   this.pendingEditsByService[serviceId] = {
    //     type: 'delete',
    //     original: { ...original },
    //     requested: null,
    //     requestedAt: new Date().toISOString(),
    //     status: 'pending',
    //   }
    //   // return api.post(`${BASEURL.SERVICE(serviceId)}/delete-requests`)
    // },

    async fetchOwnedChangeRequests() {
      this.ownedChangeRequestsLoading = true
      try {
        const response = await api.get(BASEURL.SERVICE_CHANGE_REQUESTS_OWNED)
        const requests = normalizeChangeRequestList(response.data)
        this.ownedChangeRequests = await enrichChangeRequests(requests, (serviceId) =>
          this.fetchServiceById(serviceId),
        )
      } catch (error) {
        console.error('Failed to fetch owned change requests:', error)
      } finally {
        this.ownedChangeRequestsLoading = false
      }
    },

    // superadmin approval queue
    async fetchChangeRequests() {
      this.changeRequestsLoading = true
      this.changeRequestsError = null
      try {
        const response = await api.get(BASEURL.SERVICE_CHANGE_REQUESTS)
        const requests = normalizeChangeRequestList(response.data)
        this.changeRequests = await enrichChangeRequests(requests, (serviceId) =>
          this.fetchServiceById(serviceId),
        )
      } catch (error) {
        this.changeRequestsError =
          error.response?.data?.message || error.message || 'Unable to load change requests.'
        console.error('Failed to fetch change requests:', error)
      } finally {
        this.changeRequestsLoading = false
      }
    },

    async fetchChangeRequestById(changeRequestId) {
      const response = await api.get(BASEURL.SERVICE_CHANGE_REQUEST(changeRequestId))
      return normalizeChangeRequest(response.data)
    },

    async submitCreateRequest(employeeProfileId, requested) {
      const response = await api.post(
        BASEURL.SERVICE_CHANGE_REQUEST_REQUEST_ADD(employeeProfileId),
        requested,
      )
      const created = normalizeChangeRequest(response.data)
      this.ownedChangeRequests = [created, ...this.ownedChangeRequests]
      return created
    },

    async submitEditRequest(serviceId, original, requested) {
      const response = await api.post(
        BASEURL.SERVICE_CHANGE_REQUEST_REQUEST_UPDATE(serviceId),
        requested,
      )
      const created = normalizeChangeRequest(response.data)
      created.type = 'edit'
      created.serviceId = serviceId
      created.status = 'pending'
      created.original = created.original || original
      this.ownedChangeRequests = [
        created,
        ...this.ownedChangeRequests.filter(
          (r) =>
            !(
              getServiceRequestKey(r.serviceId) === getServiceRequestKey(serviceId) &&
              r.status === 'pending'
            ),
        ),
      ]
      return created
    },

    async submitDeleteRequest(serviceId, original) {
      const response = await api.post(BASEURL.SERVICE_CHANGE_REQUEST_REQUEST_DELETE(serviceId))
      const created = normalizeChangeRequest(response.data)
      created.type = 'delete'
      created.serviceId = serviceId
      created.status = 'pending'
      created.original = created.original || original
      this.ownedChangeRequests = [
        created,
        ...this.ownedChangeRequests.filter(
          (r) =>
            !(
              getServiceRequestKey(r.serviceId) === getServiceRequestKey(serviceId) &&
              r.status === 'pending'
            ),
        ),
      ]
      return created
    },

    // superadmin actions — approving/rejecting mutates the real service record server-side,
    // so callers should refetch the affected employee's services afterward
    async approveChangeRequest(changeRequestId) {
      const response = await api.post(BASEURL.SERVICE_CHANGE_REQUEST_APPROVE(changeRequestId))
      this.markChangeRequestResolved(changeRequestId, 'approved', '', response.data)
      return response.data
    },

    async rejectChangeRequest(changeRequestId, remarks = '') {
      const response = await api.post(BASEURL.SERVICE_CHANGE_REQUEST_REJECT(changeRequestId), {
        remarks,
      })
      this.markChangeRequestResolved(changeRequestId, 'rejected', remarks, response.data)
      return response.data
    },

    markChangeRequestResolved(changeRequestId, status, remarks = '', responseData = null) {
      const resolved = responseData?.data ?? responseData ?? {}
      const modifiedAt =
        resolved.reviewed_at ??
        resolved.reviewedAt ??
        resolved.updated_at ??
        resolved.updatedAt ??
        new Date().toISOString()
      const patch = (list) =>
        list.map((r) =>
          String(r.id) === String(changeRequestId)
            ? {
                ...r,
                status,
                remarks: remarks || r.remarks,
                modifiedAt: r.modifiedAt || modifiedAt,
              }
            : r,
        )
      this.changeRequests = patch(this.changeRequests)
      this.ownedChangeRequests = patch(this.ownedChangeRequests)
    },

    hasPendingEdit(serviceId) {
      const key = getServiceRequestKey(serviceId)
      return key !== null && Boolean(this.pendingEditsByService[key])
    },

    isPendingDelete(serviceId) {
      const key = getServiceRequestKey(serviceId)
      return key !== null && this.pendingEditsByService[key]?.type === 'delete'
    },

    getPendingEdit(serviceId) {
      const key = getServiceRequestKey(serviceId)
      return key === null ? null : this.pendingEditsByService[key] || null
    },

    approvePendingEditLocally(serviceId) {
      const pending = this.pendingEditsByService[serviceId]
      if (!pending) return

      if (pending.type === 'delete') {
        this.allServiceRows = this.allServiceRows.filter((r) => getServiceRowId(r) !== serviceId)
      } else {
        const row = this.allServiceRows.find((r) => getServiceRowId(r) === serviceId)
        if (row) Object.assign(row, pending.requested)
      }

      delete this.pendingEditsByService[serviceId]
      this.paginateLocally()
    },

    rejectPendingEditLocally(serviceId) {
      delete this.pendingEditsByService[serviceId]
    },

    //ONLY TEMPORARY, for local testing of create requests. In production, the server will handle approval/rejection.
    approvePendingCreateLocally(tempId) {
      this.pendingCreates = this.pendingCreates.filter((p) => p.tempId !== tempId)
    },

    rejectPendingCreateLocally(tempId) {
      this.pendingCreates = this.pendingCreates.filter((p) => p.tempId !== tempId)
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

  getters: {
    pendingCreates: (state) =>
      state.ownedChangeRequests
        .filter((r) => r.status === 'pending' && r.type === 'create')
        .map((r) => ({
          type: 'create',
          tempId: `scr-${r.id}`,
          changeRequestId: r.id,
          employeeProfileId: r.employeeProfileId,
          employee: r.employee,
          service: r.service,
          requested: r.requested,
          requestedAt: r.requestedAt,
          status: r.status,
        })),

    pendingEditsByService: (state) => {
      const map = {}
      state.ownedChangeRequests
        .filter((r) => r.status === 'pending' && r.type !== 'create' && r.serviceId)
        .forEach((r) => {
          const key = getServiceRequestKey(r.serviceId)
          map[key] = {
            type: r.type, // 'edit' | 'delete'
            changeRequestId: r.id,
            employee: r.employee,
            service: r.service,
            original: r.original,
            requested: r.requested,
            requestedAt: r.requestedAt,
            status: r.status,
          }
        })
      return map
    },
    allPendingChangeRequests: (state) => state.changeRequests.filter((r) => r.status === 'pending'),
    allCompletedChangeRequests: (state) =>
      state.changeRequests.filter((r) => r.status !== 'pending'),
  },
})
