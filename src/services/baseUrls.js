/**
 * Base URLs for API endpoints
 *
 */

const BASEURL = {
  PDS: '/pds',
  EMPLOYEE_PROFILE: '/employee-profile',
  SERVICE_RECORD: '/service-record',
  SERVICE: (serviceId) => `/service-record/services/${serviceId}`,
  LOOKUP: {
    REGION: '/lookups/regions',
    PROVINCE: '/lookups/provinces',
    MUNICIPALITY: '/lookups/municipalities',
    BARANGAY: '/lookups/barangays',

    EDUCATION: '/lookups/educations',
    CIVIL_SERVICE: '/lookups/civil-services',
    BRANCH: '/lookups/branches',
    OFFICE: '/lookups/offices',
    SALARY_GRADE: '/lookups/salaries',
  },
}

export default BASEURL
