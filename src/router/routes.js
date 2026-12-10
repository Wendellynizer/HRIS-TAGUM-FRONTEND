const routes = [
  {
    path: '/login',
    component: () => import('@/pages/LoginPage.vue'),
    meta: { public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: 'dashboard', component: () => import('@/pages/dashboard/DashboardPage.vue') },
      {
        path: 'pds',
        component: () => import('@/pages/employee/EmployeeProfileWorkspace.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      {
        path: 'pds/create',
        component: () => import('@/pages/pds/PDSCreate.vue'),
        meta: { module: 'employeesPDS', action: 'add' },
      },
      {
        path: 'pds/view',
        component: () => import('@/pages/pds/PDSView.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      {
        path: 'pds/:id',
        component: () => import('@/pages/pds/PDSView.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      {
        path: 'employee-profiles',
        component: () => import('@/pages/employee/EmployeeProfileWorkspace.vue'),
        meta: { module: 'employeesprofile', action: 'view' },
      },
      {
        path: 'announcements',
        component: () => import('@/pages/AnnouncementPage.vue'),
      },
      {
        path: 'reports',
        component: () => import('@/pages/reports/ReportsPage.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'notices-of-salary-adjustment',
        component: () => import('@/pages/NoticesOfSalaryAdjustmentPage.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      {
        path: 'notices-of-salary-increment',
        component: () => import('@/pages/NoticesOfSalaryIncrementPage.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      {
        path: 'appointments',
        component: () => import('@/pages/AppointmentsPage.vue'),
        meta: { module: 'servicerecords', action: 'view' },
      },
      {
        path: 'renewals',
        component: () => import('@/pages/RenewalPage.vue'),
        meta: { module: 'servicerecords', action: 'view' },
      },
      // {
      //   path: 'test-page',
      //   component: () => import('@/pages/TestPage.vue'),
      // },
      {
        path: 'service-records',
        component: () => import('@/pages/employee/EmployeeProfileWorkspace.vue'),
        meta: { module: 'servicerecords', action: 'view' },
      },
      {
        path: 'service-records/:id',
        component: () => import('@/pages/serviceRecords/serviceRecordList.vue'),
        props: { mode: 'view' },
        meta: { module: 'servicerecords', action: 'view' },
      },
      {
        path: 'activity-logs',
        component: () => import('@/pages/activityLogsPage.vue'),
        meta: { module: 'logs', action: 'view' },
      },
      {
        path: 'user-access',
        component: () => import('@/pages/userAccessPage.vue'),
        meta: { module: 'useraccess', action: 'view', superadminOnly: true },
      },
      {
        path: 'profile',
        component: () => import('@/pages/userProfilePage.vue'),
      },
      {
        path: 'notifications',
        component: () => import('@/pages/NotificationsPage.vue'),
      },
      {
        path: 'request-status',
        component: () => import('@/pages/RequestStatusPage.vue'),
        meta: { module: 'servicerecords', action: 'view' },
      },
      {
        path: 'request-status/pds-requests',
        component: () => import('@/pages/PdsUpdateRequestPage.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      {
        path: 'request-status/pds-requests/:employee',
        component: () => import('@/pages/PdsUpdateRequestDetailPage.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
      },
      // Libraries (grouped)
      {
        path: 'libraries/branch',
        component: () => import('@/pages/libraries/BranchLibPage.vue'),
        meta: { module: 'librarybranch', action: 'view' },
      },
      {
        path: 'libraries/designation',
        component: () => import('@/pages/libraries/DesignationLibPage.vue'),
        meta: { module: 'librarydesignation', action: 'view' },
      },
      {
        path: 'libraries/division',
        component: () => import('@/pages/libraries/DivisionLibPage.vue'),
        meta: { module: 'librarydivision', action: 'view' },
      },
      {
        path: 'libraries/eligibility',
        component: () => import('@/pages/libraries/EligibilityLibPage.vue'),
        meta: { module: 'libraryeligibility', action: 'view' },
      },
      {
        path: 'libraries/employee-status',
        component: () => import('@/pages/libraries/EmployeeStatusLibPage.vue'),
        meta: { module: 'librarystatus', action: 'view' },
      },
      {
        path: 'libraries/office',
        component: () => import('@/pages/libraries/OfficeLibPage.vue'),
        meta: { module: 'libraryoffice', action: 'view' },
      },
      {
        path: 'libraries/salaries',
        component: () => import('@/pages/libraries/SalariesLibPage.vue'),
        meta: { module: 'librarysalary', action: 'view' },
      },
      {
        path: 'libraries/salary-schedule',
        component: () => import('@/pages/libraries/SalaryScheduleLibPage.vue'),
        meta: { module: 'salaryschedule', action: 'view' },
      },
      {
        path: 'libraries/section',
        component: () => import('@/pages/libraries/SectionLibPage.vue'),
        meta: { module: 'librarysection', action: 'view' },
      },
      {
        path: 'libraries/signatories',
        component: () => import('@/pages/libraries/SignatoriesLibPage.vue'),
        meta: {
          modules: [
            'signatorymayor',
            'signatorybudget',
            'signatoryregularappointment',
            'signatoryacctg',
          ],
          action: 'view',
        },
      },
      {
        path: 'libraries/unit',
        component: () => import('@/pages/libraries/UnitLibPage.vue'),
        meta: { module: 'libraryunit', action: 'view' },
      },
    ],
  },

  {
    path: '/printpds',
    component: () => import('@/pages/pds/PersonalDataSheetPDF.vue'),
  },

  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
