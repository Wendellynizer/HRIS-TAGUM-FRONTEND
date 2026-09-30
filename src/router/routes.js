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
      { path: '', component: () => import('@/pages/dashboard/DashboardPage.vue') },
      {
        path: 'pds',
        component: () => import('@/pages/pds/PersonalDataSheetPage.vue'),
      },
      {
        path: 'pds/create',
        component: () => import('@/pages/pds/PDSCreate.vue'),
      },
      {
        path: 'pds/view',
        component: () => import('@/pages/pds/PDSView.vue'),
      },
      {
        path: 'pds/:id',
        component: () => import('@/pages/pds/PDSView.vue'),
      },
      {
        path: 'employee-profiles',
        component: () => import('@/pages/employee/EmployeeProfilePage.vue'),
      },
      {
        path: 'test-page',
        component: () => import('@/pages/TestPage.vue'),
      },
      {
        path: 'service-records',
        component: () => import('@/pages/serviceRecords/serviceRecordsPage.vue'),
      },
      {
        path: 'service-records/:id',
        component: () => import('@/pages/serviceRecords/serviceRecordList.vue'),
        props: { mode: 'view' },
      },
      {
        path: 'activity-logs',
        component: () => import('@/pages/activityLogsPage.vue'),
      },
      {
        path: 'user-access',
        component: () => import('@/pages/userAccessPage.vue'),
      },
      {
        path: 'profile',
        component: () => import('@/pages/userProfilePage.vue'),
      },
      {
        path: 'request-status',
        component: () => import('@/pages/RequestStatusPage.vue'),
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
]

export default routes
