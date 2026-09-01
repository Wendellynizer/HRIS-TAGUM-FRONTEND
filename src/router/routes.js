const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/dashboard/DashboardPage.vue') },
      { path: 'pds', component: () => import('@/pages/pds/PersonalDataSheetPage.vue') },
      {
        path: 'pds/:id',
        component: () => import('@/pages/pds/PDSForm.vue'),
        props: { mode: 'view' },
      },
      {
        path: 'employee-profiles',
        component: () => import('@/pages/employee/EmployeeProfilePage.vue'),
      },
      {
        path: 'test-page',
        component: () => import('@/pages/TestPage.vue'),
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
