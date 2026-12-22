/**
 * Base URLs for API endpoints
 *
 */

const BASEURL = {
  PDS: '/pds',
  DASHBOARD: '/dashboard',
  ANNOUNCEMENTS: '/announcements',
  EMPLOYEE_PROFILE: '/employee-profile',
  SERVICE_RECORD: '/service-records',
  APPOINTMENTS: '/appointments',
  APPOINTMENT: (plantCodeId) => `/appointments/${plantCodeId}`,
  APPOINTMENT_DELETE: (plantCodeId) => `/appointments/${plantCodeId}/delete`,
  RENEWALS: '/renewals',
  RENEWALS_EXPIRING_COUNTS: '/renewals/expiring-counts',
  RENEWALS_EXPIRING_EMPLOYEES: '/renewals/expiring-employees',
  RENEWALS_RENEW: '/renewals/renew',
  DRAFTS: '/drafts',
  DRAFT: (id) => `/drafts/${id}`,
  DRAFT_DELETE: (id) => `/drafts/${id}/delete`,
  SERVICE: (serviceId) => `/service-records/services/${serviceId}`,
  LOOKUP: {
    REGION: '/lookups/regions',
    PROVINCE: '/lookups/provinces',
    MUNICIPALITY: '/lookups/municipalities',
    BARANGAY: '/lookups/barangays',

    EDUCATION: '/lookups/educations',
    CIVIL_SERVICE: '/lookups/civil-services',
    BRANCH: '/lookups/branches',
    OFFICE: '/lookups/offices',
    OFFICE_ASSIGNMENTS: '/lookups/office-assignments',
    FUND: '/lookups/funds',
    SALARY_GRADE: '/lookups/salaries',
    MODULES: '/lookups/modules',

    ACTIVE_EMPLOYEES: '/lookups/active-employees',
    EMPLOYEES: '/lookups/employees',
    DOCUMENT_CATEGORIES: '/lookups/document-categories',
  },
  DOCUMENTS: {
    EMPLOYEE_ROOT: (controlNo) => `/employee/${encodeURIComponent(controlNo)}/documents`,
    EMPLOYEE_CATEGORY: (controlNo, categoryId) =>
      `/employee/${encodeURIComponent(controlNo)}/documents/category/${categoryId}`,
    UPLOAD: (controlNo) => `/employee/${encodeURIComponent(controlNo)}/documents/upload`,
    BATCH_UPLOAD: (controlNo) =>
      `/employee/${encodeURIComponent(controlNo)}/documents/batch-upload`,
    CREATE_GROUP: (controlNo) => `/employee/${encodeURIComponent(controlNo)}/create-group`,
    BATCH_DELETE: '/documents/batch-delete',
    MOVE_TO_CATEGORY: '/documents/move-to-category',
    MOVE_TO_GROUP: '/documents/move-to-group',
    DETAIL: (documentId) => `/documents/${documentId}`,
    RENAME: (documentId) => `/documents/${documentId}/rename`,
    DELETE: (documentId) => `/documents/${documentId}/delete`,
    GROUP_SHOW: (groupId) => `/document-groups/${groupId}`,
    GROUP_ADD: (groupId) => `/document-groups/${groupId}/group-documents`,
    GROUP_REMOVE: (groupId) => `/document-groups/${groupId}/ungroup-documents`,
    GROUP_RENAME: (groupId) => `/document-groups/${groupId}/rename`,
    GROUP_DELETE: (groupId) => `/document-groups/${groupId}/delete`,
  },
  LOOKUPS_SECTIONS: '/lookups/sections',
  LOOKUPS_STATUS: '/lookups/status',
  LOOKUPS_SEPARATION_CAUSES: '/lookups/separation-causes',
  LOOKUPS_SALARY_SCHEDULES: '/lookups/salary-schedules',

  SERVICE_CHANGE_REQUESTS: '/service-change-requests',
  SERVICE_CHANGE_REQUESTS_OWNED: '/service-change-requests/owned',
  SERVICE_CHANGE_REQUEST: (id) => `/service-change-requests/${id}`,
  SERVICE_CHANGE_REQUEST_APPROVE: (id) => `/service-change-requests/${id}/approve`,
  SERVICE_CHANGE_REQUEST_REJECT: (id) => `/service-change-requests/${id}/reject`,
  SERVICE_CHANGE_REQUEST_REQUEST_ADD: (employeeId) =>
    `/service-change-requests/request-add/${employeeId}`,
  SERVICE_CHANGE_REQUEST_REQUEST_UPDATE: (serviceId) =>
    `/service-change-requests/request-update/${serviceId}`,
  SERVICE_CHANGE_REQUEST_REQUEST_DELETE: (serviceId) =>
    `/service-change-requests/request-delete/${serviceId}`,

  PDS_UPDATE_REQUESTS: (employee) => `/pds/request-updates/${encodeURIComponent(employee)}`,
  PDS_UPDATE_REQUESTS_EMPLOYEES: '/pds/request-updates/employees',
  PDS_UPDATE_REQUESTS_HISTORY: '/pds/request-updates/history',
  PDS_UPDATE_REQUESTS_HISTORY_EMPLOYEES: '/pds/request-updates/history/employees',
  PDS_UPDATE_REQUESTS_EMPLOYEE_HISTORY: (controlNo) =>
    `/pds/request-updates/history/employees/${encodeURIComponent(controlNo)}`,
  PDS_UPDATE_REQUEST_APPROVE: (section, id) =>
    `/pds/request-updates/${encodeURIComponent(section)}/${encodeURIComponent(id)}/approve`,
  PDS_UPDATE_REQUEST_REJECT: (section, id) =>
    `/pds/request-updates/${encodeURIComponent(section)}/${encodeURIComponent(id)}/reject`,

  NOTIFICATIONS: '/notifications',
  NOTIFICATIONS_PREVIEW: '/notifications/preview',
  NOTIFICATION_READ_ALL: '/notifications/read-all',
  NOTIFICATION_READ: (id) => `/notifications/${id}/read`,
  NOTIFICATION_DELETE: (id) => `/notifications/${id}/delete`,

  ACTIVITY_LOGS: '/activity-logs',
  ACTIVITY_LOG: (id) => `/activity-logs/${id}`,

  REPORTS: {
    SCHEMA: '/reports/schema',
    DATA: '/reports/data',
    TEMPLATES: '/reports/templates',
    TEMPLATE: (id) => `/reports/templates/${id}`,
  },
}

export default BASEURL
