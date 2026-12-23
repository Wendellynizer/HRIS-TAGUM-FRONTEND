export const PERMISSION_ACTIONS = Object.freeze({
  VIEW: 'view',
  ADD: 'add',
  EDIT: 'edit',
  DELETE: 'delete',
  PRINT: 'print',
})

export const PERMISSIONS = Object.freeze({
  // Core modules
  EMPLOYEE_PDS: 'employeesPDS',
  EMPLOYEES_PROFILE: 'employeesprofile',
  SERVICE_RECORDS: 'servicerecords',
  USER_ACCESS: 'useraccess',
  LOGS: 'logs',

  // Dashboard
  DASH_TOTAL_ACTIVE: 'dashTotalActive',
  DASH_ELECTIVE_ACTIVE: 'dashElectiveActive',
  DASH_APPOINTED_ACTIVE: 'dashAppointedActive',
  DASH_COTERMINOUS_ACTIVE: 'dashCoterminousActive',
  DASH_PERMANENT_ACTIVE: 'dashPermanentActive',
  DASH_CASUAL_ACTIVE: 'dashCasualActive',
  DASH_CONTRACTUAL_ACTIVE: 'dashContractualActive',
  DASH_JOB_ORDER_ACTIVE: 'dashJobOrderActive',
  DASH_HONORARIUM_ACTIVE: 'dashHonorariumActive',
  DASH_DEMOGRAPHIC: 'dashDemographic',
  DASH_GENDER: 'dashGender',
  DASH_RETIRING: 'dashRetiring',
  DASH_SENIOR: 'dashSenior',
  DASH_CONTRACT_MONITORING: 'dashContractMonitoring',
  DASH_CONTRACT_EXPIRING: 'dashContractExpiring',
  DASH_ANNOUNCEMENT: 'dashAnnouncement',

  // Libraries
  LIBRARY_BRANCH: 'librarybranch',
  LIBRARY_DESIGNATION: 'librarydesignation',
  LIBRARY_DIVISION: 'librarydivision',
  LIBRARY_ELIGIBILITY: 'libraryeligibility',
  LIBRARY_STATUS: 'librarystatus',
  LIBRARY_OFFICE: 'libraryoffice',
  LIBRARY_SALARY: 'librarysalary',
  SALARY_SCHEDULE: 'salaryschedule',
  LIBRARY_SECTION: 'librarysection',
  LIBRARY_UNIT: 'libraryunit',

  // Signatories
  SIGNATORY_MAYOR: 'signatorymayor',
  SIGNATORY_BUDGET: 'signatorybudget',
  SIGNATORY_REGULAR_APPOINTMENT: 'signatoryregularappointment',
  SIGNATORY_ACCTG: 'signatoryacctg',
})
