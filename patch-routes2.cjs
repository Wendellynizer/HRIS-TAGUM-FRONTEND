const fs = require('fs');
const file = 'src/router/routes.js';
let content = fs.readFileSync(file, 'utf8');

// Add import
if (!content.includes('useAuthStore')) {
  content = content.replace('const routes = [', "import { useAuthStore } from '@/stores/authStore'\n\nconst routes = [");
}

// Patch PDSPage.vue route
content = content.replace(
  /path:\s*'pds',[\s\S]*?meta:\s*\{\s*module:\s*'employeesPDS',\s*action:\s*'view'\s*\},?/,
  `path: 'pds',
        component: () => import('@/pages/pds/PDSPage.vue'),
        meta: { module: 'employeesPDS', action: 'view' },
        beforeEnter: (to, from, next) => {
          const authStore = useAuthStore()
          if (!authStore.can('employeesPDS', 'view')) next('/')
          else next()
        },`
);

// Patch PDSCreate.vue route
content = content.replace(
  /path:\s*'pds\/create',[\s\S]*?meta:\s*\{\s*module:\s*'employeesPDS',\s*action:\s*'add'\s*\},?/,
  `path: 'pds/create',
        component: () => import('@/pages/pds/PDSCreate.vue'),
        meta: { module: 'employeesPDS', action: 'add' },
        beforeEnter: (to, from, next) => {
          const authStore = useAuthStore()
          if (!authStore.can('employeesPDS', 'add') && !authStore.can('employeesPDS', 'create')) next('/pds')
          else next()
        },`
);

fs.writeFileSync(file, content, 'utf8');
