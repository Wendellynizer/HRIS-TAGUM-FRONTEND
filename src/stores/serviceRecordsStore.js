import { defineStore } from 'pinia'
import { api } from '@/boot/api'
import BASEURL from '@/services/baseUrls'
import { extractLookupArray, normalizeSalarySchedules } from '@/utils/serviceRecordLookups'

function normalizeIndexResponse(responseData) {
  if (Array.isArray(responseData)) {
    return {
      rows: responseData,
      meta: {},
    }
  }

  const nestedData =
    responseData?.data && !Array.isArray(responseData.data) ? responseData.data : null
  const response = nestedData ? { ...responseData, ...nestedData } : responseData
  const arrayKeys = ['data', 'records', 'service_records', 'serviceRecords', 'employees']
  const rows = arrayKeys.reduce((foundRows, key) => {
    if (foundRows.length > 0) return foundRows
    return Array.isArray(response?.[key]) ? response[key] : []
  }, [])

  return {
    rows,
    meta: response || {},
  }
}

function employeeServiceStatus(row) {
  const services =
    row?.services ?? row?.current_service ?? row?.latest_service ?? row?.service ?? row?.Services
  const serviceRows = Array.isArray(services) ? [...services].reverse() : [services]
  const serviceStatus = serviceRows
    .map((service) =>
      firstStatus(
        service?.status,
        service?.status_name,
        service?.status_description,
        service?.status_desc,
        service?.employment_status,
        service?.appointment_status,
        service?.employee_status,
        service?.Status,
        service?.stat_code,
        service?.StatCode,
      ),
    )
    .find(Boolean)
  const status = firstStatus(
    row?.employee_status,
    row?.employment_status,
    row?.employmentStatus,
    row?.employeeStatus,
    row?.status_description,
    row?.status_desc,
    row?.status_name,
    row?.stat_code,
    row?.StatCode,
    row?.status,
  )
  return serviceStatus || status
}

function statusLabel(status) {
  if (status && typeof status === 'object') {
    return firstStatus(status.description, status.name, status.status_name, status.code)
  }
  return String(status ?? '').trim()
}

function firstStatus(...values) {
  return values.map(statusLabel).find(Boolean) || ''
}

function getServiceRequestKey(serviceId) {
  if (serviceId === null || serviceId === undefined || serviceId === '') return null
  return String(serviceId)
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

function changeRequestRows(responseData) {
  if (Array.isArray(responseData)) return responseData
  if (!responseData || typeof responseData !== 'object') return []

  for (const key of ['data', 'records', 'service_change_requests', 'requests']) {
    const value = responseData[key]
    if (Array.isArray(value)) return value
    if (value && typeof value === 'object') {
      const rows = changeRequestRows(value)
      if (rows.length) return rows
    }
  }
  return []
}

function changeRequestLastPage(responseData) {
  if (!responseData || typeof responseData !== 'object') return 1

  const page =
    responseData.last_page ?? responseData.meta?.last_page ?? responseData.pagination?.last_page
  if (Number(page) > 0) return Number(page)

  for (const key of ['data', 'records', 'service_change_requests', 'requests']) {
    const nestedPage = changeRequestLastPage(responseData[key])
    if (nestedPage > 1) return nestedPage
  }
  return 1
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
  return changeRequestRows(responseData).map(normalizeChangeRequest)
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
      separationCauses: [],
      salarySchedules: [],
      sections: [],
    },
    lookupsLoaded: false,
    sectionsRequestId: 0,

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
        name: 'Office',
        required: true,
        label: 'Office',
        field: (row) => row?.office ?? '-',
        align: 'left',
        sortable: true,
        style: 'width: 180px',
        headerStyle: 'width: 180px',
      },
      // {
      //   name: 'Division',
      //   required: true,
      //   label: 'Division',
      //   field: (row) => row?.division ?? '-',
      //   align: 'left',
      //   sortable: true,
      //   style: 'width: 160px',
      //   headerStyle: 'width: 160px',
      // },
      {
        name: 'status',
        required: true,
        label: 'Employee Status',
        field: employeeServiceStatus,
        align: 'center',
        sortable: true,
        style: 'width: 160px',
        headerStyle: 'width: 160px',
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
        name: 'plantcode',
        required: true,
        label: 'Plant Code',
        field: (row) =>
          String(
            row?.plantcode ?? row?.plant_code ?? row?.PlantCode ?? row?.plantCode ?? '',
          ).trim(),
        align: 'left',
        sortable: true,
      },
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
        label: 'Employee Status',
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
    indexFilters: {
      office: null,
      division: null,
      status: null,
    },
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
    async fetchIndexPage(params = {}) {
      const sortByMap = {
        ControlNo: 'control_no',
        Office: 'office',
        Designation: 'designation',
        Division: 'division',
        name: 'surname',
      }

      return api.get(BASEURL.SERVICE_RECORD, {
        params: {
          page: params.page,
          perPage: params.perPage ?? params.per_page,
          search: params.search,
          office_code: params.officeCode,
          division_code: params.divisionCode,
          status: params.status,
          sortBy: sortByMap[params.sort_by ?? params.sortBy] ?? params.sort_by ?? params.sortBy,
          sortDirection: params.sort_direction ?? params.sortDirection ?? params.sortByDirection,
        },
      })
    },

    // Used by the index-page PDF exporter.  Unlike the table request this
    // deliberately walks every page, so the export reflects the complete
    // search/filter result rather than only the page currently on screen.
    async fetchAllIndexRows(params = {}) {
      const perPage = 100
      const firstResponse = await this.fetchIndexPage({ ...params, page: 1, per_page: perPage })
      const { rows: firstRows, meta } = normalizeIndexResponse(firstResponse.data)
      const lastPage = Number(meta.last_page ?? meta.meta?.last_page ?? 1) || 1
      let rows = [...firstRows]

      for (let page = 2; page <= lastPage; page++) {
        const response = await this.fetchIndexPage({ ...params, page, per_page: perPage })
        const { rows: pageRows } = normalizeIndexResponse(response.data)
        if (!pageRows.length) break
        rows = [...rows, ...pageRows]
      }

      return rows
    },

    // GET /service-record/  -> paginated list of employees (index page)
    async fetchRecords() {
      this.loading = true
      this.error = null
      this.employee = null
      this.allServiceRows = []

      try {
        const response = await this.fetchIndexPage({
          page: this.pagination.page,
          per_page: this.pagination.rowsPerPage,
          search: this.searchQuery,
          officeCode: this.indexFilters.office,
          divisionCode: this.indexFilters.division,
          status: this.indexFilters.status,
          sort_by: this.pagination.sortBy,
          sort_direction: this.pagination.descending ? 'desc' : 'asc',
        })
        const { rows, meta } = normalizeIndexResponse(response.data)
        const page = Number(meta.current_page ?? meta.meta?.current_page) || this.pagination.page
        const perPage = Number(meta.per_page ?? meta.meta?.per_page) || this.pagination.rowsPerPage
        const reportedTotal = Number(meta.total ?? meta.meta?.total)
        const reportedLastPage = Number(meta.last_page ?? meta.meta?.last_page)
        const total =
          Number.isFinite(reportedTotal) && reportedTotal >= 0
            ? reportedTotal
            : reportedLastPage > 0
              ? reportedLastPage * perPage
              : rows.length
        const lastPage = reportedLastPage || (total > 0 ? Math.ceil(total / perPage) : 1)

        this.records = {
          data: rows,
          from: Number(meta.from ?? meta.meta?.from) || (total ? (page - 1) * perPage + 1 : 0),
          to: Number(meta.to ?? meta.meta?.to) || Math.min(page * perPage, total),
          total,
          last_page: lastPage,
        }
        this.pagination.page = page
        this.pagination.rowsPerPage = perPage
        this.pagination.rowsNumber = total
      } catch (error) {
        this.error =
          error.response?.data?.message || error.message || 'Unable to load service records.'
        console.error('Failed to fetch service records:', error)
      } finally {
        this.loading = false
      }
    },

    async fetchLookups() {
      if (this.lookupsLoaded) return
      const results = await Promise.allSettled([
        api.get(BASEURL.LOOKUP.BRANCH),
        api.get(BASEURL.LOOKUP.OFFICE),
        api.get(BASEURL.LOOKUPS_STATUS),
        api.get(BASEURL.LOOKUPS_SALARY_SCHEDULES),
        api.get(BASEURL.LOOKUPS_SEPARATION_CAUSES),
      ])

      const [branches, offices, statuses, salarySchedules, separationCauses] = results
      if (branches.status === 'fulfilled')
        this.lookups.branches = extractLookupArray(branches.value.data)
      if (offices.status === 'fulfilled')
        this.lookups.offices = extractLookupArray(offices.value.data)
      if (statuses.status === 'fulfilled')
        this.lookups.statuses = extractLookupArray(statuses.value.data)
      if (salarySchedules.status === 'fulfilled')
        this.lookups.salarySchedules = normalizeSalarySchedules(salarySchedules.value.data)
      if (separationCauses.status === 'fulfilled')
        this.lookups.separationCauses = extractLookupArray(separationCauses.value.data)

      // Fall back to the library salary schedules if the lookup endpoint returned empty or failed.
      if (!this.lookups.salarySchedules.length) {
        try {
          const fallbackResponse = await api.get('/libraries/salary-schedules', {
            params: { page: 1, per_page: 100 },
          })
          this.lookups.salarySchedules = normalizeSalarySchedules(fallbackResponse.data)
        } catch (fallbackError) {
          console.error('Fallback salary schedules lookup failed:', fallbackError)
        }
      }

      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          console.error(
            `Lookup [${['branches', 'offices', 'statuses', 'salarySchedules', 'separationCauses'][i]}] failed:`,
            r.reason,
          )
        }
      })

      this.lookupsLoaded = results.every((result) => result.status === 'fulfilled')
    },

    // async fetchBranches() {
    //   const response = await api.get(BASEURL.LOOKUP.BRANCH)
    //   this.lookups.branches = riesponse.data
    // },

    async fetchSections(officeCode, divisionCode) {
      const requestId = ++this.sectionsRequestId
      const normalizedOfficeCode = String(officeCode ?? '').trim()
      const normalizedDivisionCode = String(divisionCode ?? '').trim()

      if (!normalizedOfficeCode || normalizedOfficeCode.toUpperCase() === 'N/A') {
        this.lookups.sections = []
        return
      }
      try {
        const params = { office_code: normalizedOfficeCode }
        if (normalizedDivisionCode && normalizedDivisionCode.toUpperCase() !== 'N/A') {
          params.division_code = normalizedDivisionCode
        }
        const response = await api.get(BASEURL.LOOKUPS_SECTIONS, { params })
        if (requestId !== this.sectionsRequestId) return
        this.lookups.sections = extractLookupArray(response.data)
      } catch (error) {
        if (requestId === this.sectionsRequestId) {
          this.lookups.sections = []
        }
        console.error('Failed to load sections:', error)
      }
    },

    // superadmin approval queue
    async fetchChangeRequests() {
      this.changeRequestsLoading = true
      this.changeRequestsError = null
      try {
        const allRows = await this.fetchAllChangeRequestPages(BASEURL.SERVICE_CHANGE_REQUESTS)
        this.changeRequests = normalizeChangeRequestList(allRows)
      } catch (error) {
        this.changeRequestsError =
          error.response?.data?.message || error.message || 'Unable to load change requests.'
        console.error('Failed to fetch change requests:', error)
      } finally {
        this.changeRequestsLoading = false
      }
    },

    async fetchOwnedChangeRequests() {
      this.ownedChangeRequestsLoading = true
      try {
        const allRows = await this.fetchAllChangeRequestPages(BASEURL.SERVICE_CHANGE_REQUESTS_OWNED)
        this.ownedChangeRequests = normalizeChangeRequestList(allRows)
      } catch (error) {
        console.error('Failed to fetch owned change requests:', error)
      } finally {
        this.ownedChangeRequestsLoading = false
      }
    },

    // One lightweight fetch of all employees (control_no -> name lookup) so the
    // request-status page can resolve employee names without per-request calls.
    async fetchEmployeeNamesOnce() {
      if (this.allIndexRows.length) return

      const params = { page: 1, per_page: 100 }
      try {
        const firstResponse = await api.get(BASEURL.EMPLOYEE_PROFILE, { params })
        const firstRows = Array.isArray(firstResponse.data)
          ? firstResponse.data
          : (firstResponse.data?.data ?? [])
        const lastPage =
          Number(firstResponse.data?.meta?.last_page ?? firstResponse.data?.last_page ?? 1) || 1

        let rows = [...firstRows]

        for (let page = 2; page <= lastPage; page++) {
          const response = await api.get(BASEURL.EMPLOYEE_PROFILE, { params: { ...params, page } })
          const pageRows = Array.isArray(response.data)
            ? response.data
            : (response.data?.data ?? [])
          if (pageRows.length === 0) break
          rows = [...rows, ...pageRows]
        }

        this.allIndexRows = rows
      } catch (error) {
        console.error('Failed to load employees for request names:', error)
      }
    },

    async fetchAllChangeRequestPages(url) {
      const perPage = 100 // ask for a bigger page size to minimize round trips
      const firstResponse = await api.get(url, { params: { page: 1, perPage } })
      const firstData = firstResponse.data
      const firstRows = changeRequestRows(firstData)
      const lastPage = changeRequestLastPage(firstData)

      let allRows = [...firstRows]
      for (let page = 2; page <= lastPage; page++) {
        const response = await api.get(url, { params: { page, perPage } })
        const rows = changeRequestRows(response.data)
        if (rows.length === 0) break
        allRows = [...allRows, ...rows]
      }

      return allRows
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
      created.type = 'create'
      created.status = 'pending'
      created.employeeProfileId = employeeProfileId
      created.requested = requested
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
              serviceRow.plantcode,
              serviceRow.plant_code,
              serviceRow.PlantCode,
              serviceRow.plantCode,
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

      return this.fetchRecords()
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
          controlNo: r.controlNo,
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
